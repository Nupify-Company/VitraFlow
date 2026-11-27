import { Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';

import { sql } from 'drizzle-orm';
import { Pool } from 'pg';

import * as schema from './schema/index.js';

@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  private readonly pool: Pool;

  readonly db: NodePgDatabase<typeof schema>;

  constructor(configService: ConfigService) {
    this.pool = new Pool({
      connectionString: configService.getOrThrow<string>('DATABASE_URL'),

      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      statement_timeout: 5_000,
      query_timeout: 6_000,
    });

    const logger = new Logger(DatabaseService.name);
    this.pool.on('error', () =>
      logger.warn('An idle PostgreSQL connection failed'),
    );

    this.db = drizzle({
      client: this.pool,
      schema,
    });
  }

  async checkConnection(): Promise<void> {
    await this.db.execute(sql`SELECT 1`);
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
