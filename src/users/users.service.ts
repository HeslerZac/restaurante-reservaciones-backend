import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  async create(dto: CreateUserDto) {
    const saltRounds = 10;
    const hashed = await bcrypt.hash(dto.password, saltRounds);
    const user = this.repo.create({ username: dto.username, password: hashed, rol: 'admin' });
    return this.repo.save(user);
  }

  findByUsername(username: string) {
    return this.repo.findOne({ where: { username } });
  }
}

