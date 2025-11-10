import { BadRequestException, Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { ReportsService } from './reports.service';
import { ReportQueryDto } from './dto/report-query.dto';

@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private service: ReportsService) {}

  @Get('occupation')
  getOccupancyReport(@Query() query: ReportQueryDto) {
    const start = query.startDate || query.from;
    const end = query.endDate || query.to;
    if (!start || !end) {
      throw new BadRequestException('startDate y endDate son requeridos');
    }
    return this.service.getOccupancyReport(new Date(start), new Date(end));
  }
}
