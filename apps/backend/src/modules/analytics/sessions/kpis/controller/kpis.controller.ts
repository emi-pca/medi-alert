// Copyright (c) 2026, MediAlert

import { RoleType } from '@integrations/database';
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '@modules/users/decorators';
import { AuthenticatorGuard } from '@modules/users/guards/authenticator.guard';
import { RolesGuard } from '@modules/users/guards/roles.guard';
import { KpisService } from '../service/kpis.service';
import { KpiResponseDto } from '../dtos/responses';
import { ApiErrorResponses } from '../../../../../openapi/openapi';

@Controller({ path: 'kpis', version: '1' })
@UseGuards(AuthenticatorGuard, RolesGuard)
@ApiTags('Analytics')
@ApiBearerAuth('access-token')
export class KPisController {
  // MARK: - Constructor

  constructor(private readonly kpisService: KpisService) {}

  // MARK: - Instance methods

  @Get('kpis')
  @Roles(RoleType.ADMIN)
  @ApiOperation({
    summary: 'Get session KPIs',
    description: 'ADMIN role only. Requires a valid access token; ID tokens are not accepted.',
  })
  @ApiResponse({ status: 200, type: KpiResponseDto })
  @ApiErrorResponses(401, 403, 500)
  async retrieve(): Promise<KpiResponseDto> {
    return await this.kpisService.retrieve();
  }
}
