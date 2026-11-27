import {
  Controller,
  Get,
  ServiceUnavailableException,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';

import { DatabaseService } from '../../database/database.service.js';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly databaseService: DatabaseService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Check API health status',
  })
  check() {
    return {
      status: 'ok',
      service: 'vitraflow-api',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ready')
  @ApiOperation({
    summary: 'Check API and database readiness',
  })
  async readiness() {
    try {
      await this.databaseService.checkConnection();

      return {
        status: 'ok',
        database: 'connected',
      };
    } catch {
      throw new ServiceUnavailableException({
        status: 'error',
        database: 'disconnected',
      });
    }
  }
}
