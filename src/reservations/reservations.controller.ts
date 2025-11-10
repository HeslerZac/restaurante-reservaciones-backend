import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { QueryReservationsDto } from './dto/query-reservations.dto';
import { AvailabilityDto } from './dto/availability.dto';
import { AssignTableDto } from './dto/assign-table.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { Public } from '../common/public.decorator';
import { PublicCreateReservationDto } from './dto/public-create-reservation.dto';

@Controller('reservations')
export class ReservationsController {
  constructor(private service: ReservationsService) {}

  @Post('public')
  @Public()
  createPublic(@Body() dto: PublicCreateReservationDto) {
    return this.service.createPublic(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() dto: CreateReservationDto) {
    return this.service.create(dto);
  }

  @Get()
  @Public()
  list(@Query() query: QueryReservationsDto) {
    return this.service.list(query);
  }

  @Get('availability')
  @Public()
  availability(@Query() q: AvailabilityDto) {
    return this.service.availability(new Date(q.fechaHoraInicio), q.duracionMinutos, q.numeroPersonas);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/assign-table')
  assignTable(@Param('id') id: string, @Body() dto: AssignTableDto) {
    return this.service.assignTable(id, dto.tableId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.service.updateStatus(id, dto.estado);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateReservationDto) {
    return this.service.update(id, dto);
  }
}
