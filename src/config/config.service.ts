import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Setting } from './setting.entity';

@Injectable()
export class ConfigService {
  constructor(@InjectRepository(Setting) private repo: Repository<Setting>) {}

  async get(): Promise<Setting> {
    const existing = await this.repo.find();
    if (existing.length > 0) return existing[0];
    const s = this.repo.create({
      workingStart: process.env.WORKING_START || '07:00',
      workingEnd: process.env.WORKING_END || '22:00',
      defaultDurationMinutes: parseInt(process.env.DEFAULT_DURATION_MINUTES || '90', 10),
    });
    return this.repo.save(s);
  }

  async update(patch: Partial<Setting>): Promise<Setting> {
    const current = await this.get();
    Object.assign(current, patch);
    return this.repo.save(current);
  }
}

