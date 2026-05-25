import { Injectable } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { In, Repository } from 'typeorm';

import { Order, OrderStatus } from '../../entities/order.entity';

import { User } from '../../entities/user.entity';

import { CreatePaymentDto } from './dto/create-payment.dto';

import { VIP_PACKAGE_INFO } from '../user/vip.constants';

import { UserService } from '../user/user.service';
import { PENDING_ORDER_EXPIRY_MS } from './payment.config';



@Injectable()

export class PaymentService {

  constructor(

    @InjectRepository(Order)

    private readonly orderRepository: Repository<Order>,

    @InjectRepository(User)

    private readonly userRepository: Repository<User>,

    private readonly userService: UserService,

  ) {}



  async createPayment(dto: CreatePaymentDto) {

    const user = await this.userRepository.findOne({

      where: { id: dto.user_id },

    });



    if (!user) {

      throw new Error('User không tồn tại');

    }



    const orderCode = `ORD-${new Date().toISOString().split('T')[0].replace(/-/g, '')}-${Math.floor(Math.random() * 1000000)

      .toString()

      .padStart(6, '0')}`;



    const packageInfo = VIP_PACKAGE_INFO[dto.vip_package_days];

    const amount = this.calculatePrice(dto.vip_package_days);

    const paymentMethod = dto.payment_method === 'bank_transfer' ? 'bank_transfer' : 'mock';

    const vipAction = dto.vip_action === 'renew' ? 'renew' : 'upgrade';



    const expiresAt = new Date(Date.now() + PENDING_ORDER_EXPIRY_MS);

    const order = this.orderRepository.create({
      user_id: dto.user_id,
      order_code: orderCode,
      vip_package_days: dto.vip_package_days,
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
      package_days: dto.vip_package_days,
      package_name: packageInfo.name,
      payment_url: `/payment/verify?order_code=${orderCode}`,
      payment_method: paymentMethod,
      transfer_content: orderCode,
      vip_action: vipAction,
      expires_at: expiresAt,
      qr_code: `MOCK-QR-${orderCode}`,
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
      throw new Error('Đơn hàng đã hết hạn thanh toán (24 giờ). Vui lòng tạo đơn mới.');
    }

    if (activeOrder.status !== OrderStatus.PENDING) {
      throw new Error('Đơn hàng không ở trạng thái chờ thanh toán');
    }

    const isBankTransfer = activeOrder.payment_method === 'bank_transfer';



    if (isBankTransfer) {
      activeOrder.status = OrderStatus.AWAITING_CONFIRMATION;
      activeOrder.transaction_id = transactionId;
      activeOrder.notes = `User xác nhận đã CK: ${transactionId}`;
      await this.orderRepository.save(activeOrder);

      return {
        success: true,
        awaiting_admin: true,
        message: 'Đã gửi yêu cầu. Admin sẽ xác nhận sau khi kiểm tra chuyển khoản.',
        order_id: activeOrder.id,
        order_code: activeOrder.order_code,
        status: activeOrder.status,
      };
    }

    const isSuccess = Math.random() < 0.9;

    if (isSuccess) {
      await this.completeOrderAndActivateVip(activeOrder, transactionId);

      return {

        success: true,

        message: 'Thanh toán thành công',

        order_id: order.id,

        order_code: order.order_code,

        status: order.status,

      };

    }



    order.status = OrderStatus.FAILED;

    order.transaction_id = transactionId;

    await this.orderRepository.save(order);

    throw new Error('Thanh toán thất bại (MOCK)');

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
    } else if (
      statusFilter === 'expired' ||
      statusFilter === 'rejected'
    ) {
      where = { status: OrderStatus.CANCELLED };
    } else if (!statusFilter) {
      where = {
        status: In([
          OrderStatus.AWAITING_CONFIRMATION,
          OrderStatus.PENDING,
        ]),
      };
    }

    const orders = await this.orderRepository.find({
      where,
      relations: ['user'],
      order: { created_at: 'DESC' },
    });
    const processed: Order[] = [];
    for (const o of orders) {
      processed.push(await this.expirePendingIfNeeded(o));
    }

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

      throw new Error('Chỉ duyệt đơn đang chờ xác nhận (đã báo chuyển khoản)');

    }



    await this.completeOrderAndActivateVip(order, order.transaction_id || 'admin-approved');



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
      vip_package_days: activeOrder.vip_package_days,
      payment_method: activeOrder.payment_method,
      vip_action: activeOrder.vip_action || 'upgrade',
      transfer_content: activeOrder.order_code,
      paid_at: activeOrder.paid_at,
      expires_at: this.getExpiresAt(activeOrder),
      is_expired:
        activeOrder.status === OrderStatus.CANCELLED &&
        (activeOrder.notes?.includes('Hết hạn') ?? false),
    };
  }

  async getOrdersByUser(userId: number) {
    const orders = await this.orderRepository.find({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
    });
    const result: ReturnType<PaymentService['mapOrderForUser']>[] = [];
    for (const o of orders) {
      const updated = await this.expirePendingIfNeeded(o);
      result.push(this.mapOrderForUser(updated));
    }
    return result;
  }

  private mapOrderForUser(order: Order) {
    const packageInfo =
      VIP_PACKAGE_INFO[order.vip_package_days as keyof typeof VIP_PACKAGE_INFO];
    const isExpired = this.isExpiredOrder(order);
    const isRejected = this.isRejectedOrder(order);
    return {
      id: order.id,
      order_code: order.order_code,
      amount: Number(order.amount),
      vip_package_days: order.vip_package_days,
      package_name: packageInfo?.name ?? `${order.vip_package_days} ngày`,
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



  private async completeOrderAndActivateVip(order: Order, transactionId: string) {

    if (order.vip_action === 'renew') {

      await this.userService.renewVip(order.user_id, order.vip_package_days);

    } else {

      await this.userService.upgradeToVip(order.user_id, order.vip_package_days);

    }



    order.status = OrderStatus.COMPLETED;

    order.transaction_id = transactionId;

    order.paid_at = new Date();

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
      vip_package_days: order.vip_package_days,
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



  private calculatePrice(packageDays: number): number {

    const priceMap: Record<number, number> = {

      30: 29000,

      90: 79000,

      365: 199000,

    };



    return priceMap[packageDays] || 0;

  }

}


