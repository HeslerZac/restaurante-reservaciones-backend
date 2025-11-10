import { Module } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';
import { EmailService } from './email.service';

@Module({
  providers: [NotificationsGateway, EmailService],
  exports: [NotificationsGateway, EmailService],
})
export class NotificationsModule {}
