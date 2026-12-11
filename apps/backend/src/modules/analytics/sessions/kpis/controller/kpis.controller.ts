// Copyright (c) 2026, Emily Machuca

import { Controller, Get, UseFilters } from '@nestjs/common';
import { SessionExceptionFilter } from '@modules/analytics/sessions/filter/exception.filter';
import { KpisService } from '../service/kpis.service';
import { KpiResponseDto } from '../dtos/responses';

@Controller('kpis')
@UseFilters(SessionExceptionFilter)
export class KPisController {
  // MARK: - Constructor

  constructor(private readonly kpisService: KpisService) {}

  // MARK: - Instance methods

  @Get('kpis')
  async retrieve(): Promise<KpiResponseDto> {
    return await this.kpisService.retrieve();
  }
}
