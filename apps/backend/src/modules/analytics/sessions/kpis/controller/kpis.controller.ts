// Copyright (c) 2026, MediAlert

import { RoleType } from '@integrations/database';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { Roles } from '@modules/users/decorators';
import { AuthenticatorGuard } from '@modules/users/guards/authenticator.guard';
import { RolesGuard } from '@modules/users/guards/roles.guard';
import { KpisService } from '../service/kpis.service';
import { KpiResponseDto } from '../dtos/responses';

@Controller({ path: 'kpis', version: '1' })
@UseGuards(AuthenticatorGuard, RolesGuard)
export class KPisController {
  // MARK: - Constructor

  constructor(private readonly kpisService: KpisService) {}

  // MARK: - Instance methods

  @Get('kpis')
  @Roles(RoleType.ADMIN)
  async retrieve(): Promise<KpiResponseDto> {
    return await this.kpisService.retrieve();
  }
}
