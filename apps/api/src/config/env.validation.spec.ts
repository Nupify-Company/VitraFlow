import { validateEnv } from './env.validation.js';

const databaseUrl = 'postgresql://fixture:fixture@localhost/vitraflow';

it('provides typed defaults for local development', () => {
  expect(validateEnv({ DATABASE_URL: databaseUrl })).toEqual({
    NODE_ENV: 'development',
    HOST: '127.0.0.1',
    PORT: 3002,
    API_PREFIX: 'api',
    API_VERSION: '1',
    CORS_ORIGINS: ['http://localhost:3000', 'http://localhost:3001'],
    DATABASE_URL: databaseUrl,
  });
});

it('parses the port and normalizes whitespace in the origin list', () => {
  expect(
    validateEnv({
      DATABASE_URL: databaseUrl,
      PORT: '8080',
      CORS_ORIGINS: ' https://admin.example.test, ,http://localhost:3001 ',
    }),
  ).toMatchObject({
    PORT: 8080,
    CORS_ORIGINS: ['https://admin.example.test', 'http://localhost:3001'],
  });
});

it('accepts an empty origin list to disable cross-origin access', () => {
  expect(
    validateEnv({ DATABASE_URL: databaseUrl, CORS_ORIGINS: '' }).CORS_ORIGINS,
  ).toEqual([]);
});

it.each([
  { DATABASE_URL: 'https://user:private-value@example.test' },
  { PORT: '65536' },
  { CORS_ORIGINS: '*' },
  { CORS_ORIGINS: 'https://example.test/path' },
  { API_PREFIX: 'api/v1' },
])('reports invalid field names without exposing values', (override) => {
  expect(() => validateEnv({ DATABASE_URL: databaseUrl, ...override })).toThrow(
    `Invalid environment configuration: ${Object.keys(override)[0]}`,
  );
});
