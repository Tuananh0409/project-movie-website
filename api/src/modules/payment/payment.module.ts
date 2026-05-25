import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '../../entities/order.entity';
import { User } from '../../entities/user.entity';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { PaymentAdminController } from './payment-admin.controller';
import { UserModule } from '../user/user.module';
import { RolesGuard } from '../auth/roles.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Order, User]), UserModule],
  controllers: [PaymentController, PaymentAdminController],
  providers: [PaymentService, RolesGuard],
  exports: [PaymentService],
})
export class PaymentModule {}
