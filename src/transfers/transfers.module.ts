import { Module } from '@nestjs/common';
import { TransfersService } from './transfers.service.js';
import { TransfersController } from './transfers.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transfer } from './entities/transfer.entity.js';
import { BullModule } from '@nestjs/bullmq';
import { NotificationProcessor } from './notification.processor.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transfer]),
    BullModule.registerQueue({ name: 'notifications' }),
  ],
  controllers: [TransfersController],
  providers: [TransfersService, NotificationProcessor],
})
export class TransfersModule {}
