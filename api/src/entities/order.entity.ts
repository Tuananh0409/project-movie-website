import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';

export enum OrderStatus {
  PENDING = 'pending',
  AWAITING_CONFIRMATION = 'awaiting_confirmation',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

@Entity('orders')
@Index('idx_orders_user_created', ['user_id', 'created_at'])
@Index('idx_orders_status_amount_created', ['status', 'amount', 'created_at'])
@Index('idx_orders_order_code', ['order_code'], { unique: true })
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  order_code: string; // Unique order code (e.g., ORD-20260518-123456)

  @Column({ type: 'int', nullable: true })
  vip_package_id: number | null; // FK trỏ tới vip_packages.id (nullable phòng khi gói bị xoá)

  @Column({ type: 'varchar', length: 100, nullable: true })
  package_name_snapshot: string | null; // Tên gói tại thời điểm mua

  @Column()
  vip_package_days: number; // Snapshot số ngày VIP tại thời điểm mua

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number; // Snapshot giá tiền tại thời điểm mua

  @Column({ type: 'varchar', length: 50, default: OrderStatus.PENDING })
  status: OrderStatus; // pending, completed, failed, cancelled

  @Column({ nullable: true })
  payment_method: string; // 'bank_transfer'

  @Column({ nullable: true, default: 'upgrade' })
  vip_action: string; // 'upgrade' | 'renew'

  @Column({ nullable: true })
  transaction_id: string; // ID giao dịch từ gateway

  /** ID giao dịch SePay — chống xử lý trùng webhook */
  @Column({ type: 'int', nullable: true, unique: true })
  sepay_transaction_id: number | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ nullable: true })
  paid_at: Date; // Thời gian thanh toán

  /** Hết hạn thanh toán (pending) — mặc định tạo đơn + 24h */
  @Column({ nullable: true })
  expires_at: Date;

  @Column({ nullable: true, type: 'text' })
  notes: string; // Ghi chú
}
