import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();
import AppDataSource from './ormconfig';
import { User } from './users/user.entity';
import { Table } from './tables/table.entity';
import { Client } from './clients/client.entity';
import * as bcrypt from 'bcrypt';
import { Reservation, ReservationStatus } from './reservations/reservation.entity';

async function run() {
  await AppDataSource.initialize();
  const userRepo = AppDataSource.getRepository(User);
  const tableRepo = AppDataSource.getRepository(Table);
  const clientRepo = AppDataSource.getRepository(Client);
  const reservationRepo = AppDataSource.getRepository(Reservation);

  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  // Elimina el admin existente para asegurar que se cree uno nuevo
  const existingAdmin = await userRepo.findOne({ where: { username: adminUsername } });
  if (existingAdmin) {
    await userRepo.remove(existingAdmin);
    console.log('Admin existente eliminado');
  }

  const hashed = await bcrypt.hash(adminPassword, 10);
  const admin = userRepo.create({ username: adminUsername, password: hashed, rol: 'admin' });
  await userRepo.save(admin);
  console.log(`Admin creado -> username: ${adminUsername} | password: ${adminPassword}`);

  const tablesCount = await tableRepo.count();
  if (tablesCount === 0) {
    const tables = [
      { numero: 1, capacidad: 2, ubicacion: 'Ventana' },
      { numero: 2, capacidad: 4, ubicacion: 'Centro' },
      { numero: 3, capacidad: 4, ubicacion: 'Terraza' },
      { numero: 4, capacidad: 6, ubicacion: 'Privado' },
      { numero: 5, capacidad: 2, ubicacion: 'Barra' },
      { numero: 6, capacidad: 2, ubicacion: 'Terraza' },
      { numero: 7, capacidad: 4, ubicacion: 'Ventana' },
      { numero: 8, capacidad: 6, ubicacion: 'Salón' },
    ];
    await tableRepo.save(tables.map((t) => tableRepo.create(t)));
    console.log('Mesas de ejemplo creadas');
  } else {
    console.log('Mesas ya existen, omitido');
  }

  const clientsCount = await clientRepo.count();
  if (clientsCount === 0) {
    const clients = [
      { nombre: 'Juan Pérez', email: 'juan@example.com', telefono: '555-0001', puntos: 10 },
      { nombre: 'Ana Gómez', email: 'ana@example.com', telefono: '555-0002', puntos: 25 },
      { nombre: 'Luis Ruiz', email: 'luis@example.com', telefono: '555-0003', puntos: 5 },
      { nombre: 'María León', email: 'maria@example.com', telefono: '555-0004', puntos: 12 },
      { nombre: 'Carlos Díaz', email: 'carlos@example.com', telefono: '555-0005', puntos: 30 },
    ];
    await clientRepo.save(clients.map((c) => clientRepo.create(c)));
    console.log('Clientes de ejemplo creados');
  } else {
    console.log('Clientes ya existen, omitido');
  }

  // Seeds de reservas de ejemplo
  const existingRes = await reservationRepo.count();
  if (existingRes === 0) {
    const allClients = await clientRepo.find();
    const allTables = await tableRepo.find();
    const now = new Date();
    const plusMinutes = (base: Date, m: number) => new Date(base.getTime() + m * 60000);

    const c1 = allClients[0];
    const c2 = allClients[1];
    const c3 = allClients[2];
    const c4 = allClients[3] ?? allClients[0];
    const t1 = allTables[0]; // cap 2
    const t2 = allTables[1]; // cap 4
    const t3 = allTables[2];
    const t4 = allTables[3];

    const seeds: Partial<Reservation>[] = [
      {
        client: c1,
        table: t1,
        numeroPersonas: 2,
        fechaHoraInicio: plusMinutes(now, 60),
        duracionMinutos: 90,
        estado: ReservationStatus.CONFIRMED,
      },
      {
        client: c2,
        table: t2,
        numeroPersonas: 4,
        fechaHoraInicio: plusMinutes(now, 180),
        duracionMinutos: 120,
        estado: ReservationStatus.PENDING,
      },
      {
        client: c3,
        table: t3,
        numeroPersonas: 4,
        fechaHoraInicio: plusMinutes(now, 15),
        duracionMinutos: 60,
        estado: ReservationStatus.CONFIRMED,
      },
      {
        client: c4,
        table: null,
        numeroPersonas: 3,
        fechaHoraInicio: plusMinutes(now, 240),
        duracionMinutos: 60,
        estado: ReservationStatus.PENDING,
      },
    ];
    await reservationRepo.save(seeds.map((s) => reservationRepo.create(s)));
    console.log('Reservas de ejemplo creadas');
  } else {
    console.log('Reservas ya existen, omitido');
  }

  await AppDataSource.destroy();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
