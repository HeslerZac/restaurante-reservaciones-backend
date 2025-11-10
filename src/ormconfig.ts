import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
dotenv.config();
import { Table } from './tables/table.entity';
import { Client } from './clients/client.entity';
import { Reservation } from './reservations/reservation.entity';
import { User } from './users/user.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: +(process.env.DB_PORT || 5432),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'restaurant',
  entities: [Table, Client, Reservation, User],
  synchronize: true,
  logging: false,
});

export default AppDataSource;
