// Copyright (c) 2026, Emily Machuca

export class KpiResponseDto {
  // Properties

  readonly avgSessionDurationSeconds: number;
  readonly errorSessions: number;
  readonly invalidSessions: InvalidSessionDto;
  readonly totalSessions: number;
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

export class InvalidSessionDto {
  // Properties

  readonly count: number;
  readonly maxLength: number;
  readonly minLength: number;

  // Constructor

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
