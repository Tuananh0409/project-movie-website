import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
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

  @Column()
  vip_package_days: number; // 30, 90, 365

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number; // Giá tiền

  @Column({ type: 'varchar', length: 50, default: OrderStatus.PENDING })
  status: OrderStatus; // pending, completed, failed, cancelled

  @Column({ nullable: true })
  payment_method: string; // 'mock', 'bank_transfer'

  @Column({ nullable: true, default: 'upgrade' })
  vip_action: string; // 'upgrade' | 'renew'

  @Column({ nullable: true })
  transaction_id: string; // ID giao dịch từ gateway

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
