import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Table } from './table.entity';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';

@Injectable()
export class TablesService {
  constructor(@InjectRepository(Table) private repo: Repository<Table>) {}

  async create(dto: CreateTableDto) {
    try {
      const entity = this.repo.create(dto);
      return await this.repo.save(entity);
    } catch (error) {
      if (error.code === '23505') {
        throw new BadRequestException('El número de mesa ya existe.');
      }
      throw error;
    }
  }

  findAll(page = 1, limit = 20) {
    const take = Math.max(1, Math.min(100, limit));
    const skip = Math.max(0, (page - 1) * take);
    return this.repo.find({ skip, take, order: { numero: 'ASC' } });
  }

  async findOne(id: string) {
    const table = await this.repo.findOne({ where: { id } });
    if (!table) throw new NotFoundException('Table not found');
    return table;
  }

  async update(id: string, dto: UpdateTableDto) {
    const table = await this.findOne(id);
    Object.assign(table, dto);
    return this.repo.save(table);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.repo.softDelete(id);
    return { deleted: true };
  }
}
