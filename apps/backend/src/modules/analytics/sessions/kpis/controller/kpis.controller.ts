// Copyright (c) 2026, MediAlert

import { Controller, Get } from '@nestjs/common';
import { KpisService } from '../service/kpis.service';
import { KpiResponseDto } from '../dtos/responses';

@Controller({ path: 'kpis', version: '1' })
export class KPisController {
  // MARK: - Constructor

  constructor(private readonly kpisService: KpisService) {}

  // MARK: - Instance methods

  @Get('kpis')
  async retrieve(): Promise<KpiResponseDto> {
    return await this.kpisService.retrieve();
  }
}
