import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from './client.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(@InjectRepository(Client) private repo: Repository<Client>) {}

  create(dto: CreateClientDto) {
    const entity = this.repo.create(dto);
    return this.repo.save(entity);
  }

  findAll(page = 1, limit = 20, q?: string) {
    const take = Math.max(1, Math.min(100, limit));
    const skip = Math.max(0, (page - 1) * take);
    if (!q) {
      return this.repo.find({ skip, take, order: { nombre: 'ASC' } });
    }
    const like = `%${q.toLowerCase()}%`;
    const qb = this.repo
      .createQueryBuilder('c')
      .where(`LOWER(c.nombre) LIKE :like OR LOWER(c.email) LIKE :like OR regexp_replace(c.telefono, '[^0-9]', '', 'g') LIKE :digits`, {
        like,
        digits: `%${q.replace(/[^0-9]/g, '')}%`,
      })
      .orderBy('c.nombre', 'ASC')
      .skip(skip)
      .take(take);
    return qb.getMany();
  }

  async findOne(id: string) {
    const client = await this.repo.findOne({ where: { id } });
    if (!client) throw new NotFoundException('Client not found');
    return client;
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  async update(id: string, dto: UpdateClientDto) {
    const client = await this.findOne(id);
    Object.assign(client, dto);
    return this.repo.save(client);
  }

  async addPoints(id: string, points: number) {
    if (!points) return;
    await this.repo.increment({ id }, 'puntos', points);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.repo.softDelete(id);
    return { deleted: true };
  }

  async reservationHistory(id: string) {
    await this.findOne(id);
    return this.repo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.reservas', 'r')
      .leftJoinAndSelect('r.table', 't')
      .where('c.id = :id', { id })
      .orderBy('r.fechaHoraInicio', 'DESC')
      .getOne();
  }
}
