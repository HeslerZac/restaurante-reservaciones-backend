import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation, ReservationStatus } from './reservation.entity';
import { ClientsService } from '../clients/clients.service';
import { POINTS_PER_RESERVATION } from './reservations.constants';

@Injectable()
export class FinalizeReservationsJob {
  private readonly logger = new Logger(FinalizeReservationsJob.name);
  constructor(
    @InjectRepository(Reservation) private readonly repo: Repository<Reservation>,
    private readonly clientsService: ClientsService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async run() {
    const now = new Date().getTime();
    const list = await this.repo.find({
      where: { estado: ReservationStatus.CONFIRMED },
      relations: ['client'],
    });
    const toFinalize = list.filter((r) => {
      const end = new Date(r.fechaHoraInicio).getTime() + r.duracionMinutos * 60000;
      return now >= end;
    });
    if (toFinalize.length === 0) return;
    for (const r of toFinalize) {
      r.estado = ReservationStatus.FINALIZED as any;
    }
    await this.repo.save(toFinalize);
    for (const reservation of toFinalize) {
      if (reservation.client?.id) {
        await this.clientsService.addPoints(
          reservation.client.id,
          POINTS_PER_RESERVATION,
        );
      }
    }
    this.logger.log(`Finalizadas ${toFinalize.length} reservas por tiempo.`);
  }
}
