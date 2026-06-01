import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Order, OrderStatus } from '../../entities/order.entity';
import { User } from '../../entities/user.entity';

import { CreatePaymentDto } from './dto/create-payment.dto';
import { UserService } from '../user/user.service';
import { VipPackageService } from '../vip-package/vip-package.service';
import { PENDING_ORDER_EXPIRY_MS } from './payment.config';
import { SepayWebhookPayload } from './dto/sepay-webhook.dto';
import {
  getSepayExpectedAccountNumber,
  isSepayEnabled,
  normalizeBankAccountNumber,
  ORDER_CODE_IN_TRANSFER_REGEX,
} from './sepay.config';

export type SepayWebhookHandleResult =
  | { processed: true; order_code: string; order_id: number }
  | { processed: false; reason: string };

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly userService: UserService,
    private readonly vipPackageService: VipPackageService,
  ) {}

  async createPayment(dto: CreatePaymentDto) {
    const user = await this.userRepository.findOne({
      where: { id: dto.user_id },
    });

    if (!user) {
      throw new Error('User không tồn tại');
    }

    const vipPackage = await this.vipPackageService.findOneActive(
      dto.vip_package_id,
    );

    const orderCode = `ORD-${new Date().toISOString().split('T')[0].replace(/-/g, '')}-${Math.floor(
      Math.random() * 1000000,
    )
      .toString()
      .padStart(6, '0')}`;

    const paymentMethod = 'bank_transfer';
    const vipAction = dto.vip_action === 'renew' ? 'renew' : 'upgrade';
    const expiresAt = new Date(Date.now() + PENDING_ORDER_EXPIRY_MS);

    const amount = Number(vipPackage.price);
    const days = vipPackage.days;

    const order = this.orderRepository.create({
      user_id: dto.user_id,
      order_code: orderCode,
      vip_package_id: vipPackage.id,
      package_name_snapshot: vipPackage.name,
      vip_package_days: days,
      amount,
      status: OrderStatus.PENDING,
      payment_method: paymentMethod,
      vip_action: vipAction,
      expires_at: expiresAt,
    });

    await this.orderRepository.save(order);

    return {
      success: true,
      order_id: order.id,
      order_code: orderCode,
      amount,
      package_id: vipPackage.id,
      package_days: days,
      package_name: vipPackage.name,
      payment_url: `/payment/verify?order_code=${orderCode}`,
      payment_method: paymentMethod,
      transfer_content: orderCode,
      vip_action: vipAction,
      expires_at: expiresAt,
      sepay_auto_confirm: isSepayEnabled(),
    };
  }

  getPaymentPublicConfig() {
    return {
      sepay_auto_confirm: isSepayEnabled(),
    };
  }

  async verifyPayment(orderCode: string, transactionId: string) {
    const order = await this.orderRepository.findOne({
      where: { order_code: orderCode },
    });

    if (!order) {
      throw new Error('Đơn hàng không tồn tại');
    }

    const activeOrder = await this.expirePendingIfNeeded(order);

    if (activeOrder.status === OrderStatus.CANCELLED) {
      throw new Error(
        'Đơn hàng đã hết hạn thanh toán (24 giờ). Vui lòng tạo đơn mới.',
      );
    }

    if (
      activeOrder.status !== OrderStatus.PENDING &&
      activeOrder.status !== OrderStatus.AWAITING_CONFIRMATION
    ) {
      throw new Error('Đơn hàng không ở trạng thái chờ thanh toán');
    }

    if (activeOrder.status === OrderStatus.PENDING) {
      activeOrder.status = OrderStatus.AWAITING_CONFIRMATION;
    }
    activeOrder.transaction_id = transactionId;
    activeOrder.notes = `User xác nhận đã CK: ${transactionId}`;
    await this.orderRepository.save(activeOrder);

    const sepayOn = isSepayEnabled();
    return {
      success: true,
      awaiting_admin: !sepayOn,
      sepay_auto_confirm: sepayOn,
      message: sepayOn
        ? 'Đã ghi nhận. Hệ thống tự kích hoạt VIP khi tiền vào tài khoản (thường 1–2 phút).'
        : 'Đã gửi yêu cầu. Admin sẽ xác nhận sau khi kiểm tra chuyển khoản.',
      order_id: activeOrder.id,
      order_code: activeOrder.order_code,
      status: activeOrder.status,
    };
  }

  /**
   * Xử lý webhook SePay — khớp mã đơn (ORD-...) + số tiền → kích hoạt VIP.
   * Luôn idempotent theo sepay_transaction_id.
   */
  async handleSepayWebhook(
    payload: SepayWebhookPayload,
  ): Promise<SepayWebhookHandleResult> {
    if (payload.transferType !== 'in') {
      return { processed: false, reason: 'transfer_not_in' };
    }

    const sepayId = Number(payload.id);
    if (!Number.isFinite(sepayId) || sepayId <= 0) {
      return { processed: false, reason: 'invalid_sepay_id' };
    }

    const alreadyDone = await this.orderRepository.findOne({
      where: { sepay_transaction_id: sepayId },
    });
    if (alreadyDone?.status === OrderStatus.COMPLETED) {
      return {
        processed: false,
        reason: `already_completed:${alreadyDone.order_code}`,
      };
    }

    const expectedAccount = getSepayExpectedAccountNumber();
    if (expectedAccount) {
      const incoming = normalizeBankAccountNumber(payload.accountNumber ?? '');
      const expected = normalizeBankAccountNumber(expectedAccount);
      if (incoming !== expected) {
        return {
          processed: false,
          reason: `account_mismatch:${incoming}!=${expected}`,
        };
      }
    }

    const receivedAmount = Math.round(Number(payload.transferAmount));

    let orderCode = this.extractOrderCodeFromSepayPayload(payload);
    let order: Order | null = null;

    if (orderCode) {
      order = await this.orderRepository.findOne({
        where: { order_code: orderCode },
      });
      if (!order) {
        return { processed: false, reason: `order_not_found:${orderCode}` };
      }
    } else {
      const fallback = await this.findOrderForSepayAmountFallback(receivedAmount);
      if (!fallback) {
        return {
          processed: false,
          reason: `no_order_code_in_content:${payload.content?.slice(0, 80) ?? ''}`,
        };
      }
      order = fallback.order;
      orderCode = fallback.order.order_code;
      this.logger.warn(
        `SePay #${sepayId}: không thấy ORD trong nội dung CK — dùng đơn gần nhất khớp ${receivedAmount}đ: ${orderCode}`,
      );
    }

    const activeOrder = await this.expirePendingIfNeeded(order);

    if (activeOrder.status === OrderStatus.COMPLETED) {
      return { processed: false, reason: `order_already_completed:${orderCode}` };
    }

    if (
      activeOrder.status !== OrderStatus.PENDING &&
      activeOrder.status !== OrderStatus.AWAITING_CONFIRMATION
    ) {
      return {
        processed: false,
        reason: `invalid_order_status:${orderCode}:${activeOrder.status}`,
      };
    }

    const expectedAmount = Math.round(Number(activeOrder.amount));
    if (receivedAmount !== expectedAmount) {
      activeOrder.notes = [
        activeOrder.notes,
        `SePay #${sepayId}: số tiền không khớp (nhận ${receivedAmount}, cần ${expectedAmount})`,
      ]
        .filter(Boolean)
        .join(' | ');
      await this.orderRepository.save(activeOrder);
      return {
        processed: false,
        reason: `amount_mismatch:${orderCode}:${receivedAmount}!=${expectedAmount}`,
      };
    }

    const txId =
      payload.referenceCode?.trim() ||
      `SEPay-${sepayId}`;

    await this.completeOrderAndActivateVip(activeOrder, txId, sepayId);
    this.logger.log(
      `SePay #${sepayId} → hoàn tất đơn ${orderCode}, VIP user ${activeOrder.user_id}`,
    );
    return {
      processed: true,
      order_code: orderCode,
      order_id: activeOrder.id,
    };
  }

  private extractOrderCodeFromSepayPayload(
    payload: SepayWebhookPayload,
  ): string | null {
    const fields = [
      payload.content,
      payload.description,
      payload.code,
      payload.referenceCode,
      payload.subAccount,
    ].filter((v): v is string => typeof v === 'string' && v.length > 0);

    for (const field of fields) {
      const match = field.match(ORDER_CODE_IN_TRANSFER_REGEX);
      if (match) {
        return match[0].toUpperCase();
      }
    }
    return null;
  }

  /**
   * Ngân hàng đôi khi không gửi ORD trong content — chọn đơn awaiting/pending
   * cùng số tiền, ưu tiên awaiting_confirmation mới nhất.
   */
  private async findOrderForSepayAmountFallback(
    receivedAmount: number,
  ): Promise<{ order: Order } | null> {
    if (!Number.isFinite(receivedAmount) || receivedAmount <= 0) {
      return null;
    }

    const order = await this.orderRepository
      .createQueryBuilder('o')
      .where('o.status IN (:...statuses)', {
        statuses: [OrderStatus.PENDING, OrderStatus.AWAITING_CONFIRMATION],
      })
      .andWhere('ROUND(o.amount) = :amount', { amount: receivedAmount })
      .orderBy(
        `CASE WHEN o.status = '${OrderStatus.AWAITING_CONFIRMATION}' THEN 0 ELSE 1 END`,
        'ASC',
      )
      .addOrderBy('o.created_at', 'DESC')
      .limit(1)
      .getOne();

    return order ? { order } : null;
  }

  async listOrdersForAdmin(statusFilter?: string) {
    const virtualFilters = ['expired', 'rejected'];
    type WhereClause = { status?: OrderStatus | ReturnType<typeof In> };

    let where: WhereClause | undefined;

    if (
      statusFilter &&
      statusFilter !== 'all' &&
      !virtualFilters.includes(statusFilter)
    ) {
      where = { status: statusFilter as OrderStatus };
    } else if (statusFilter === 'expired' || statusFilter === 'rejected') {
      where = { status: OrderStatus.CANCELLED };
    } else if (!statusFilter) {
      where = {
        status: In([OrderStatus.AWAITING_CONFIRMATION, OrderStatus.PENDING]),
      };
    }

    const orders = await this.orderRepository.find({
      where,
      relations: ['user'],
      order: { created_at: 'DESC' },
    });
    const processed = await this.expirePendingOrdersInBatch(orders);

    let filtered = processed;
    if (statusFilter === 'expired') {
      filtered = processed.filter((o) => this.isExpiredOrder(o));
    } else if (statusFilter === 'rejected') {
      filtered = processed.filter((o) => this.isRejectedOrder(o));
    }

    return filtered.map((o) => this.mapOrderForAdmin(o));
  }

  async adminApproveOrder(orderId: number) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['user'],
    });

    if (!order) {
      throw new Error('Đơn hàng không tồn tại');
    }

    if (order.status !== OrderStatus.AWAITING_CONFIRMATION) {
      throw new Error(
        'Chỉ duyệt đơn đang chờ xác nhận (đã báo chuyển khoản)',
      );
    }

    await this.completeOrderAndActivateVip(
      order,
      order.transaction_id || 'admin-approved',
    );

    return {
      message: 'Đã duyệt thanh toán và kích hoạt VIP',
      order: this.mapOrderForAdmin(order),
    };
  }

  async adminRejectOrder(orderId: number, reason?: string) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['user'],
    });

    if (!order) {
      throw new Error('Đơn hàng không tồn tại');
    }

    if (order.status !== OrderStatus.AWAITING_CONFIRMATION) {
      throw new Error('Chỉ từ chối đơn đang chờ xác nhận');
    }

    order.status = OrderStatus.CANCELLED;
    order.notes = reason
      ? `Admin từ chối: ${reason}`
      : 'Admin từ chối — không khớp chuyển khoản';
    await this.orderRepository.save(order);

    return {
      message: 'Đã từ chối đơn hàng',
      order: this.mapOrderForAdmin(order),
    };
  }

  async checkOrderStatus(orderCode: string) {
    const order = await this.orderRepository.findOne({
      where: { order_code: orderCode },
    });

    if (!order) {
      throw new Error('Đơn hàng không tồn tại');
    }

    const activeOrder = await this.expirePendingIfNeeded(order);

    return {
      order_id: activeOrder.id,
      order_code: activeOrder.order_code,
      status: activeOrder.status,
      amount: Number(activeOrder.amount),
      vip_package_id: activeOrder.vip_package_id,
      vip_package_days: activeOrder.vip_package_days,
      package_name:
        activeOrder.package_name_snapshot ??
        `${activeOrder.vip_package_days} ngày`,
      payment_method: activeOrder.payment_method,
      vip_action: activeOrder.vip_action || 'upgrade',
      transfer_content: activeOrder.order_code,
      paid_at: activeOrder.paid_at,
      expires_at: this.getExpiresAt(activeOrder),
      is_expired:
        activeOrder.status === OrderStatus.CANCELLED &&
        (activeOrder.notes?.includes('Hết hạn') ?? false),
      sepay_auto_confirm: isSepayEnabled(),
    };
  }

  async getOrdersByUser(userId: number) {
    const orders = await this.orderRepository.find({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
    });
    const processed = await this.expirePendingOrdersInBatch(orders);
    return processed.map((o) => this.mapOrderForUser(o));
  }

  private mapOrderForUser(order: Order) {
    const isExpired = this.isExpiredOrder(order);
    const isRejected = this.isRejectedOrder(order);
    return {
      id: order.id,
      order_code: order.order_code,
      amount: Number(order.amount),
      vip_package_id: order.vip_package_id,
      vip_package_days: order.vip_package_days,
      package_name:
        order.package_name_snapshot ?? `${order.vip_package_days} ngày`,
      vip_action: order.vip_action || 'upgrade',
      payment_method: order.payment_method,
      status: order.status,
      display_status: this.getDisplayStatus(order),
      transfer_content: order.order_code,
      transaction_id: order.transaction_id,
      notes: order.notes,
      created_at: order.created_at,
      paid_at: order.paid_at,
      expires_at: this.getExpiresAt(order),
      is_expired: isExpired,
      is_admin_rejected: isRejected,
    };
  }

  private isExpiredOrder(order: Order): boolean {
    return (
      order.status === OrderStatus.CANCELLED &&
      (order.notes?.includes('Hết hạn') ?? false)
    );
  }

  private isRejectedOrder(order: Order): boolean {
    return (
      order.status === OrderStatus.CANCELLED &&
      (order.notes?.includes('Admin từ chối') ?? false)
    );
  }

  private getDisplayStatus(order: Order): string {
    if (this.isExpiredOrder(order)) return 'expired';
    if (this.isRejectedOrder(order)) return 'rejected';
    return order.status;
  }

  private getExpiresAt(order: Order): Date {
    if (order.expires_at) {
      return new Date(order.expires_at);
    }
    return new Date(
      new Date(order.created_at).getTime() + PENDING_ORDER_EXPIRY_MS,
    );
  }

  private async expirePendingIfNeeded(order: Order): Promise<Order> {
    if (order.status !== OrderStatus.PENDING) {
      return order;
    }
    if (new Date() <= this.getExpiresAt(order)) {
      return order;
    }
    order.status = OrderStatus.CANCELLED;
    order.notes = 'Hết hạn thanh toán (quá 24 giờ)';
    return this.orderRepository.save(order);
  }

  /** Hết hạn pending quá 24h — 1 UPDATE thay vì N lần save trong vòng lặp */
  private async expirePendingOrdersInBatch(orders: Order[]): Promise<Order[]> {
    const now = new Date();
    const expiredIds: number[] = [];

    for (const order of orders) {
      if (
        order.status === OrderStatus.PENDING &&
        now > this.getExpiresAt(order)
      ) {
        expiredIds.push(order.id);
        order.status = OrderStatus.CANCELLED;
        order.notes = 'Hết hạn thanh toán (quá 24 giờ)';
      }
    }

    if (expiredIds.length > 0) {
      await this.orderRepository.update(
        { id: In(expiredIds) },
        {
          status: OrderStatus.CANCELLED,
          notes: 'Hết hạn thanh toán (quá 24 giờ)',
        },
      );
    }

    return orders;
  }

  private async completeOrderAndActivateVip(
    order: Order,
    transactionId: string,
    sepayTransactionId?: number,
  ) {
    if (order.vip_action === 'renew') {
      await this.userService.renewVip(order.user_id, order.vip_package_days);
    } else {
      await this.userService.upgradeToVip(
        order.user_id,
        order.vip_package_days,
      );
    }

    order.status = OrderStatus.COMPLETED;
    order.transaction_id = transactionId;
    if (sepayTransactionId != null) {
      order.sepay_transaction_id = sepayTransactionId;
    }
    order.paid_at = new Date();
    const sepayNote = sepayTransactionId
      ? `Tự động qua SePay #${sepayTransactionId}`
      : null;
    order.notes = [order.notes, sepayNote].filter(Boolean).join(' | ');
    await this.orderRepository.save(order);
  }

  private mapOrderForAdmin(order: Order) {
    return {
      id: order.id,
      order_code: order.order_code,
      user_id: order.user_id,
      username: order.user?.username ?? null,
      email: order.user?.email ?? null,
      amount: Number(order.amount),
      vip_package_id: order.vip_package_id,
      vip_package_days: order.vip_package_days,
      package_name:
        order.package_name_snapshot ?? `${order.vip_package_days} ngày`,
      vip_action: order.vip_action || 'upgrade',
      payment_method: order.payment_method,
      status: order.status,
      display_status: this.getDisplayStatus(order),
      is_expired: this.isExpiredOrder(order),
      is_admin_rejected: this.isRejectedOrder(order),
      transaction_id: order.transaction_id,
      transfer_content: order.order_code,
      notes: order.notes,
      created_at: order.created_at,
      paid_at: order.paid_at,
      expires_at: this.getExpiresAt(order),
    };
  }
}
