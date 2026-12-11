// Copyright (c) 2026, Emily Machuca

import { Database } from '@integrations/database';
import { Injectable } from '@nestjs/common';
import { KpiResponseDto } from '../dtos/responses';
import { InvalidSessionDto } from '../dtos/responses/kpi/kpi-response.dto';

type KpiQueryResult = {
  avgSessionDurationSeconds: number;
  errorSessions: number;
  invalidSessions: number;
  totalSessions: number;
  validSessionsCount: number;
};

@Injectable()
export class KpisService {
  // MARK: - Constructor

  /**
   * Creates a new {@link KpisService}.
   *
   * @param database - The database used to perform operations.
   * This dependency is injected to support inversion of control and enable
   * testability via mocking or alternative persistence implementations.
   */
  constructor(private readonly database: Database) {}

  // MARK: - Instance methods

  async retrieve(): Promise<KpiResponseDto> {
    const maxLength = 3600;
    const minLength = 5;
    const [result] = await this.database.$queryRaw<KpiQueryResult[]>`
      SELECT
        COUNT(*)::int AS "totalSessions",
        COUNT(*) FILTER (
          WHERE s."durationSeconds" BETWEEN ${minLength} AND ${maxLength}
        )::int AS "validSessionsCount",
        COUNT(*) FILTER (
          WHERE NOT (s."durationSeconds" BETWEEN ${minLength} AND ${maxLength})
        )::int AS "invalidSessions",
        AVG(s."durationSeconds") FILTER (
          WHERE s."durationSeconds" IS NOT NULL
        ) AS "avgSessionDurationSeconds",
        COUNT(*) FILTER (
          WHERE s."hasError" = true
        )::int AS "errorSessions"
      FROM "sessions" s
    `;

    return new KpiResponseDto({
      avgSessionDurationSeconds: result.avgSessionDurationSeconds ?? 0,
      errorSessions: result.errorSessions ?? 0,
      invalidSessions: new InvalidSessionDto({
        count: result.invalidSessions ?? 0,
        maxLength: maxLength,
        minLength: minLength,
      }),
      totalSessions: result.totalSessions ?? 0,
      validSessions: result.validSessionsCount ?? 0,
    });
  }
}
