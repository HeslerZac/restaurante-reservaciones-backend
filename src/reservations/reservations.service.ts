import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { Reservation, ReservationStatus } from './reservation.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { Client } from '../clients/client.entity';
import { Table } from '../tables/table.entity';
import { QueryReservationsDto } from './dto/query-reservations.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { PublicCreateReservationDto } from './dto/public-create-reservation.dto';
import { ClientsService } from '../clients/clients.service';
import { EmailService } from '../notifications/email.service';
import { POINTS_PER_RESERVATION } from './reservations.constants';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation) private repo: Repository<Reservation>,
    @InjectRepository(Table) private tableRepo: Repository<Table>,
    private clientsService: ClientsService,
    private notificationsGateway: NotificationsGateway,
    private emailService: EmailService,
  ) {}

  private overlaps(
    startA: Date,
    minutesA: number,
    startB: Date,
    minutesB: number,
  ) {
    const endA = new Date(startA.getTime() + minutesA * 60000);
    const endB = new Date(startB.getTime() + minutesB * 60000);
    return startA < endB && startB < endA;
  }

  async createPublic(dto: PublicCreateReservationDto) {
    let client = await this.clientsService.findByEmail(dto.email);
    if (!client) {
      client = await this.clientsService.create({
        nombre: dto.nombre,
        email: dto.email,
        telefono: dto.telefono,
      });
    }

    return this.create({
      clientId: client.id,
      tableId: dto.tableId,
      fechaHoraInicio: dto.fechaHoraInicio,
      duracionMinutos: dto.duracionMinutos,
      numeroPersonas: dto.numeroPersonas,
      estado: ReservationStatus.CONFIRMED, // Public reservations are auto-confirmed
    });
  }

  async create(dto: CreateReservationDto) {
    this.ensureWithinWorkingHours(
      new Date(dto.fechaHoraInicio),
      dto.duracionMinutos,
    );
    
    // This check is now done in createPublic, but we keep it for internal creation
    const client = await this.clientsService.findOne(dto.clientId);
    if (!client) throw new BadRequestException('Client does not exist');

    let table: Table | null = null;
    if (dto.tableId) {
      table = await this.tableRepo.findOne({ where: { id: dto.tableId } });
      if (!table) throw new BadRequestException('Table does not exist');
      if (table.capacidad < dto.numeroPersonas)
        throw new BadRequestException('Table capacity exceeded');
      await this.ensureTableAvailability(
        table.id,
        new Date(dto.fechaHoraInicio),
        dto.duracionMinutos,
      );
    }

    const entity = this.repo.create({
      client,
      table: table ?? null,
      numeroPersonas: dto.numeroPersonas,
      fechaHoraInicio: new Date(dto.fechaHoraInicio),
      duracionMinutos: dto.duracionMinutos,
      estado: dto.estado ?? ReservationStatus.PENDING,
    });
    const saved = await this.repo.save(entity);
    await this.emailService.sendReservationConfirmation(saved);
    this.notificationsGateway.sendNotification('reservation_updated', {
      message: `Nueva reserva para ${client.nombre}`,
      ...saved,
    });
    return saved;
  }

  async list(query: QueryReservationsDto) {
    const where: any = {};
    if (query.from && query.to) {
      where.fechaHoraInicio = Between(new Date(query.from), new Date(query.to));
    }
    if (query.estado) where.estado = query.estado;
    return this.repo.find({
      where,
      order: { fechaHoraInicio: 'ASC' },
      relations: ['client', 'table'],
    });
  }

  async availability(
    fechaHoraInicio: Date,
    duracionMinutos: number,
    numeroPersonas: number,
  ) {
    const tables = await this.tableRepo.find();
    const reservations = await this.repo.find({
      where: { estado: ReservationStatus.CONFIRMED },
      relations: ['table'],
    });
    const free = tables.filter((t) => {
      if (t.capacidad < numeroPersonas) return false;
      const conflict = reservations.some(
        (r) =>
          r.table &&
          r.table.id === t.id &&
          this.overlaps(
            r.fechaHoraInicio,
            r.duracionMinutos,
            fechaHoraInicio,
            duracionMinutos,
          ),
      );
      return !conflict;
    });
    return free;
  }

  async assignTable(id: string, tableId: string) {
    const res = await this.repo.findOne({ where: { id }, relations: ['client'] });
    if (!res) throw new NotFoundException('Reservation not found');
    this.ensureWithinWorkingHours(res.fechaHoraInicio, res.duracionMinutos);
    const table = await this.tableRepo.findOne({ where: { id: tableId } });
    if (!table) throw new BadRequestException('Table does not exist');
    if (table.capacidad < res.numeroPersonas)
      throw new BadRequestException('Table capacity exceeded');
    await this.ensureTableAvailability(
      table.id,
      res.fechaHoraInicio,
      res.duracionMinutos,
      id,
    );
    res.table = table;
    const saved = await this.repo.save(res);
    this.notificationsGateway.sendNotification('reservation_updated', {
      message: `Mesa asignada a la reserva de ${res.client.nombre}`,
      ...saved,
    });
    return saved;
  }

  async updateStatus(id: string, estado: ReservationStatus) {
    const res = await this.repo.findOne({
      where: { id },
      relations: ['client'],
    });
    if (!res) throw new NotFoundException('Reservation not found');
    const previousStatus = res.estado;
    res.estado = estado;
    const saved = await this.repo.save(res);
    if (
      saved.client?.id &&
      estado === ReservationStatus.FINALIZED &&
      previousStatus !== ReservationStatus.FINALIZED
    ) {
      await this.clientsService.addPoints(
        saved.client.id,
        POINTS_PER_RESERVATION,
      );
    }
    this.notificationsGateway.sendNotification('reservation_updated', {
      message: `Reserva de ${res.client.nombre} actualizada a ${estado}`,
      ...saved,
    });
    return saved;
  }

  private async ensureTableAvailability(
    tableId: string,
    start: Date,
    minutes: number,
    reservationIdToIgnore?: string,
  ) {
    const dayStart = new Date(start);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(start);
    dayEnd.setHours(23, 59, 59, 999);

    const reservationsThisDay = await this.repo.find({
      where: {
        table: { id: tableId },
        estado: ReservationStatus.CONFIRMED,
        fechaHoraInicio: Between(dayStart, dayEnd),
      },
    });

    const conflict = reservationsThisDay.some(
      (r) =>
        r.id !== reservationIdToIgnore &&
        this.overlaps(r.fechaHoraInicio, r.duracionMinutos, start, minutes),
    );

    if (conflict) {
      throw new BadRequestException('Table already reserved in that time range');
    }
  }

  private ensureWithinWorkingHours(start: Date, durationMin: number) {
    const startStr = process.env.WORKING_START || '10:00'; // HH:MM (24h)
    const endStr = process.env.WORKING_END || '23:00';
    const [sh, sm] = startStr.split(':').map((n) => parseInt(n, 10));
    const [eh, em] = endStr.split(':').map((n) => parseInt(n, 10));
    const open = new Date(start);
    open.setHours(sh, sm ?? 0, 0, 0);
    const close = new Date(start);
    close.setHours(eh, em ?? 0, 0, 0);
    const end = new Date(start.getTime() + durationMin * 60000);
    if (!(start >= open && end <= close)) {
      throw new BadRequestException('Reservation outside working hours');
    }
  }

  async update(id: string, dto: UpdateReservationDto) {
    const res = await this.repo.findOne({ where: { id }, relations: ['table', 'client'] });
    if (!res) throw new NotFoundException('Reservation not found');

    const nextStart = dto.fechaHoraInicio ? new Date(dto.fechaHoraInicio) : res.fechaHoraInicio;
    const nextDuration = dto.duracionMinutos ?? res.duracionMinutos;
    const nextPersons = dto.numeroPersonas ?? res.numeroPersonas;

    this.ensureWithinWorkingHours(nextStart, nextDuration);

    let table = res.table || null;
    if (dto.tableId !== undefined) {
      if (dto.tableId === null) table = null as any;
      else {
        table = await this.tableRepo.findOne({ where: { id: dto.tableId } });
        if (!table) throw new BadRequestException('Table does not exist');
      }
    }
    if (table && table.capacidad < nextPersons)
      throw new BadRequestException('Table capacity exceeded');

    if (table) {
      await this.ensureTableAvailability(table.id, nextStart, nextDuration, res.id);
    }

    res.fechaHoraInicio = nextStart;
    res.duracionMinutos = nextDuration;
    res.numeroPersonas = nextPersons;
    if (dto.tableId !== undefined) res.table = table;
    const saved = await this.repo.save(res);
    this.notificationsGateway.sendNotification('reservation_updated', {
      message: `Reserva de ${res.client.nombre} actualizada`,
      ...saved,
    });
    return saved;
  }
}
