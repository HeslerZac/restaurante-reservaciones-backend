import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, Repository } from 'typeorm';
import { Reservation, ReservationStatus } from '../reservations/reservation.entity';
import { ConfigService } from '../config/config.service';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Reservation) private repo: Repository<Reservation>,
    private readonly configService: ConfigService,
  ) {}

  async getOccupancyReport(from: Date, to: Date) {
    const start = new Date(from);
    start.setHours(0, 0, 0, 0);
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);

    const reservations = await this.repo.find({
      where: {
        estado: In([ReservationStatus.CONFIRMED, ReservationStatus.FINALIZED]),
        fechaHoraInicio: Between(start, end),
      },
      relations: ['client', 'table'],
    });

    const totalConfirmed = reservations.length;
    const reservedHours = Number(
      (
        reservations.reduce(
          (acc, reservation) => acc + reservation.duracionMinutos / 60,
          0,
        )
      ).toFixed(2),
    );

    const config = await this.configService.get();
    const hoursPerDay = this.hoursBetween(config.workingStart, config.workingEnd);
    const dayMs = 24 * 60 * 60 * 1000;
    const dayCount = Math.max(
      1,
      Math.round((end.getTime() - start.getTime()) / dayMs) + 1,
    );
    const availableHours = Number((dayCount * hoursPerDay).toFixed(2));
    const occupancyPercent =
      availableHours === 0
        ? 0
        : Number(((reservedHours / availableHours) * 100).toFixed(2));

    const dailyTotalsMap = new Map<string, number>();
    const hourMap = new Map<string, number>();

    for (const reservation of reservations) {
      const dateKey = reservation.fechaHoraInicio.toISOString().split('T')[0];
      dailyTotalsMap.set(dateKey, (dailyTotalsMap.get(dateKey) || 0) + 1);

      const hour = reservation.fechaHoraInicio.getHours();
      const label = `${hour.toString().padStart(2, '0')}:00`;
      hourMap.set(label, (hourMap.get(label) || 0) + 1);
    }

    const dailyTotals = Array.from(dailyTotalsMap.entries()).map(
      ([date, total]) => ({ date, total }),
    );

    const topHours = Array.from(hourMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([hour, total]) => ({ hour, total }));

    return {
      range: {
        start: start.toISOString(),
        end: end.toISOString(),
        days: dayCount,
      },
      metrics: {
        totalConfirmed,
        reservedHours,
        availableHours,
        occupancyPercent,
      },
      topHours,
      dailyTotals,
    };
  }

  private hoursBetween(start: string, end: string) {
    const [sh, sm] = start.split(':').map((value) => parseInt(value, 10));
    const [eh, em] = end.split(':').map((value) => parseInt(value, 10));
    const startHours = sh + (sm ?? 0) / 60;
    const endHours = eh + (em ?? 0) / 60;
    return Math.max(0, endHours - startHours);
  }
}
