import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { Public } from '../common/public.decorator';
import { ConfigService } from './config.service';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('config')
export class ConfigController {
  constructor(private config: ConfigService) {}

  @Public()
  @Get()
  getConfig() {
    return this.config.get();
  }

  @UseGuards(JwtAuthGuard)
  @Patch()
  update(@Body() body: { workingStart?: string; workingEnd?: string; defaultDurationMinutes?: number }) {
    return this.config.update(body);
  }
}
