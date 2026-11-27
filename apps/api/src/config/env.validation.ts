import { z } from 'zod';

const routeSegment = /^[a-z0-9][a-z0-9-]*$/i;

function isHttpOrigin(value: string): boolean {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && url.origin === value;
  } catch {
    return false;
  }
}

const databaseUrlSchema = z.url({
  protocol: /^(postgres|postgresql)$/,
  hostname: /.+/,
});

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3002),
  HOST: z.string().trim().min(1).default('127.0.0.1'),
  API_PREFIX: z.string().regex(routeSegment).default('api'),
  API_VERSION: z.string().regex(routeSegment).default('1'),
  CORS_ORIGINS: z
    .string()
    .prefault('http://localhost:3000,http://localhost:3001')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    )
    .pipe(
      z.array(z.string().refine(isHttpOrigin, 'Expected an HTTP(S) origin')),
    ),
  DATABASE_URL: databaseUrlSchema,
});

export type Environment = z.output<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Environment {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const fields = [...new Set(result.error.issues.map(({ path }) => path[0]))];
    throw new Error(`Invalid environment configuration: ${fields.join(', ')}`);
  }
  return result.data;
}
