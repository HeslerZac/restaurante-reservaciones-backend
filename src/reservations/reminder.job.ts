import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Reservation, ReservationStatus } from './reservation.entity';
import { EmailService } from '../notifications/email.service';

@Injectable()
export class ReservationReminderJob {
  private readonly logger = new Logger(ReservationReminderJob.name);

  constructor(
    @InjectRepository(Reservation) private readonly repo: Repository<Reservation>,
    private readonly emailService: EmailService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async sendReminders() {
    const tomorrowStart = new Date();
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);
    tomorrowStart.setHours(0, 0, 0, 0);

    const tomorrowEnd = new Date(tomorrowStart);
    tomorrowEnd.setHours(23, 59, 59, 999);

    const reservations = await this.repo.find({
      where: {
        estado: ReservationStatus.CONFIRMED,
        fechaHoraInicio: Between(tomorrowStart, tomorrowEnd),
      },
      relations: ['client', 'table'],
    });

    if (!reservations.length) return;
    for (const reservation of reservations) {
      await this.emailService.sendReservationReminder(reservation);
    }
    this.logger.log(`Se enviaron ${reservations.length} recordatorios para reservas de mañana.`);
  }
}
