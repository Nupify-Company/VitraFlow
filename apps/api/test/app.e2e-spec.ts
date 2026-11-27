import { randomUUID } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { configureApp } from '../src/configure-app.js';
import { DatabaseService } from '../src/database/database.service.js';
import { getTestDatabaseUrl, openTestDatabase } from './test-database.js';

const allowedOrigin = 'http://localhost:3001';
let app: NestFastifyApplication;
let createApp: (
  databaseOverride?: DatabaseService,
) => Promise<NestFastifyApplication>;
let testDatabaseUrl: string;

beforeAll(async () => {
  testDatabaseUrl = getTestDatabaseUrl();
  const verifiedPool = await openTestDatabase();
  await verifiedPool.end();

  vi.stubEnv('DATABASE_URL', testDatabaseUrl);
  vi.stubEnv('NODE_ENV', 'test');
  vi.stubEnv('API_PREFIX', 'api');
  vi.stubEnv('API_VERSION', '1');
  vi.stubEnv('CORS_ORIGINS', allowedOrigin);
  const { AppModule } = await import('../src/app.module.js');
  createApp = async (databaseOverride) => {
    const module = Test.createTestingModule({ imports: [AppModule] });
    if (databaseOverride) {
      module.overrideProvider(DatabaseService).useValue(databaseOverride);
    }
    const fixture = await module.compile();
    const instance = fixture.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter(),
      {
        logger: false,
      },
    );
    try {
      configureApp(instance);
      await instance.init();
      await instance.getHttpAdapter().getInstance().ready();
      return instance;
    } catch (error) {
      await instance.close();
      throw error;
    }
  };
  app = await createApp();
});

afterAll(async () => {
  try {
    await app?.close();
  } finally {
    vi.unstubAllEnvs();
  }
});

it('initializes Fastify and exposes the versioned API root', async () => {
  const response = await app.inject({ method: 'GET', url: '/api/v1' });
  expect(response.statusCode).toBe(200);
  expect(response.body).toBe('Hello World!');
});

it.each(['/', '/api', '/api/v2', '/api/v1/missing', '/docs'])(
  'returns 404 for %s',
  async (url) => {
    expect((await app.inject({ method: 'GET', url })).statusCode).toBe(404);
  },
);

it('reports liveness and readiness when PostgreSQL is available', async () => {
  const health = await app.inject({ method: 'GET', url: '/api/v1/health' });
  expect(health.statusCode).toBe(200);
  expect(health.json()).toMatchObject({
    status: 'ok',
    service: 'vitraflow-api',
  });
  const readiness = await app.inject({
    method: 'GET',
    url: '/api/v1/health/ready',
  });
  expect(readiness.statusCode).toBe(200);
  expect(readiness.json()).toEqual({ status: 'ok', database: 'connected' });
});

it('returns 503 for readiness when PostgreSQL refuses the connection', async () => {
  const missingDatabase = new URL(testDatabaseUrl);
  missingDatabase.pathname = `/missing_${randomUUID()}`;
  const isolated = await createApp(
    new DatabaseService(
      new ConfigService({ DATABASE_URL: missingDatabase.href }),
    ),
  );
  try {
    const response = await isolated.inject({
      method: 'GET',
      url: '/api/v1/health/ready',
    });
    expect(response.statusCode).toBe(503);
    expect(response.json()).toMatchObject({
      status: 'error',
      database: 'disconnected',
    });
    expect(
      (await isolated.inject({ method: 'GET', url: '/api/v1/health' }))
        .statusCode,
    ).toBe(200);
    expect(
      (await app.inject({ method: 'GET', url: '/api/v1/health/ready' }))
        .statusCode,
    ).toBe(200);
  } finally {
    await isolated.close();
  }
});

it.each([
  [allowedOrigin, allowedOrigin],
  ['https://untrusted.example', undefined],
])('uses the configured CORS allowlist for %s', async (origin, header) => {
  const response = await app.inject({
    method: 'GET',
    url: '/api/v1',
    headers: { origin },
  });
  expect(response.statusCode).toBe(200);
  expect(response.headers['access-control-allow-origin']).toBe(header);
});

it('closes the HTTP server and PostgreSQL pool on shutdown', async () => {
  const isolated = await createApp();
  const database = isolated.get(DatabaseService);
  const server = isolated.getHttpAdapter().getInstance().server;
  try {
    await isolated.listen(0, '127.0.0.1');
    expect(server.listening).toBe(true);
    await database.checkConnection();
  } finally {
    await isolated.close();
  }
  expect(server.listening).toBe(false);
  await expect(database.checkConnection()).rejects.toThrow();
});
