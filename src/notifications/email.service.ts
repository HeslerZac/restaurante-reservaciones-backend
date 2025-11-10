import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { Reservation } from '../reservations/reservation.entity';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: nodemailer.Transporter;
  private readonly from = process.env.EMAIL_FROM || 'reservas@restaurant.local';

  constructor() {
    if (process.env.SMTP_HOST) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: +(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER
          ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASSWORD,
            }
          : undefined,
      });
    } else {
      this.logger.warn(
        'SMTP_HOST no está configurado. Se usará jsonTransport (solo logging).',
      );
      this.transporter = nodemailer.createTransport({
        jsonTransport: true,
      });
    }
  }

  async sendReservationConfirmation(reservation: Reservation) {
    const email = reservation.client?.email;
    if (!email) return;
    const subject = 'Confirmación de reserva';
    const text = `Hola ${reservation.client?.nombre},

Tu reserva ha sido confirmada para el ${reservation.fechaHoraInicio.toLocaleString()}.
Mesa: ${reservation.table ? `#${reservation.table.numero}` : 'Por asignar'}.

¡Gracias por reservar con nosotros!`;

    await this.sendMail({ to: email, subject, text });
  }

  async sendReservationReminder(reservation: Reservation) {
    const email = reservation.client?.email;
    if (!email) return;
    const subject = 'Recordatorio de tu reserva';
    const text = `Hola ${reservation.client?.nombre},

Te recordamos tu reserva programada para el ${reservation.fechaHoraInicio.toLocaleString()}.

Si necesitas reprogramar o cancelar, contáctanos a la brevedad.`;

    await this.sendMail({ to: email, subject, text });
  }

  private async sendMail(options: nodemailer.SendMailOptions) {
    try {
      await this.transporter.sendMail({
        from: this.from,
        ...options,
      });
    } catch (error) {
      this.logger.error('Error enviando email', error as Error);
    }
  }
}
