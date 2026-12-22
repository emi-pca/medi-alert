// Copyright (c) 2026, MediAlert

import { ApiProperty } from '@nestjs/swagger';

export class InvalidSessionDto {
  // Properties

  @ApiProperty({ example: 2 })
  readonly count: number;
  @ApiProperty({ example: 120 })
  readonly maxLength: number;
  @ApiProperty({ example: 1 })
  readonly minLength: number;

  constructor(
    readonly invalidSession: {
      count: number;
      maxLength: number;
      minLength: number;
    },
  ) {
    this.count = invalidSession.count;
    this.maxLength = invalidSession.maxLength;
    this.minLength = invalidSession.minLength;
  }
}

export class KpiResponseDto {
  // Properties

  @ApiProperty({ example: 42.5 })
  readonly avgSessionDurationSeconds: number;
  @ApiProperty({ example: 2 })
  readonly errorSessions: number;
  @ApiProperty({ type: () => InvalidSessionDto })
  readonly invalidSessions: InvalidSessionDto;
  @ApiProperty({ example: 100 })
  readonly totalSessions: number;
  @ApiProperty({ example: 98 })
  readonly validSessions: number;

  // Constructor

  constructor(
    readonly kpi: {
      avgSessionDurationSeconds: number;
      errorSessions: number;
      invalidSessions: InvalidSessionDto;
      totalSessions: number;
      validSessions: number;
    },
  ) {
    this.avgSessionDurationSeconds = kpi.avgSessionDurationSeconds;
    this.errorSessions = kpi.errorSessions;
    this.invalidSessions = kpi.invalidSessions;
    this.totalSessions = kpi.totalSessions;
    this.validSessions = kpi.validSessions;
  }
}
