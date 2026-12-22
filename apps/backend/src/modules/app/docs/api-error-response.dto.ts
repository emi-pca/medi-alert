// Copyright (c) 2026, MediAlert

import { ApiProperty } from '@nestjs/swagger';
import { ApiErrorCode } from '../filter/api-error-code';

/** Stable error envelope returned by the Backend HTTP boundary. */
export class ApiErrorResponseDto {
  @ApiProperty({ example: 401 })
  statusCode: number;

  @ApiProperty({ enum: Object.values(ApiErrorCode), example: ApiErrorCode.Unauthenticated })
  code: ApiErrorCode;

  @ApiProperty({ example: 'Unauthorized', required: false })
  error?: string;

  @ApiProperty({ type: [String], example: ['Authentication is required.'] })
  messages: string[];
}
