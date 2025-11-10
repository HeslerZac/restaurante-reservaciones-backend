import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TablesModule } from '../tables/tables.module';
import { ClientsModule } from '../clients/clients.module';
import { ReservationsModule } from '../reservations/reservations.module';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { Table } from '../tables/table.entity';
import { Client } from '../clients/client.entity';
import { Reservation } from '../reservations/reservation.entity';
import { User } from '../users/user.entity';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { NotificationsModule } from '../notifications/notifications.module';
import { ScheduleModule } from '@nestjs/schedule';
import { FinalizeReservationsJob } from '../reservations/finalize.job';
import { ReservationReminderJob } from '../reservations/reminder.job';
import { ReportsModule } from '../reports/reports.module';
import { ConfigModule } from '../config/config.module';
import { Setting } from '../config/setting.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: +(process.env.DB_PORT || 5432),
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'restaurant',
      synchronize: true,
      entities: [Table, Client, Reservation, User, Setting],
    }),
    // Expose Reservation repository to app-level providers (FinalizeReservationsJob)
    TypeOrmModule.forFeature([Reservation]),
    ScheduleModule.forRoot(),
    AuthModule,
    UsersModule,
    TablesModule,
    ClientsModule,
    ReservationsModule,
    NotificationsModule,
    ReportsModule,
    ConfigModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    FinalizeReservationsJob,
    ReservationReminderJob,
  ],
})
export class AppModule {}
