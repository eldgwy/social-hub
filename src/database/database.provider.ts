import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

export const DATABASE_POOL = Symbol('DATABASE_POOL');
export const DATABASE_CONNECTION = Symbol('DATABASE_CONNECTION');

export const databaseProviders = [
  {
    provide: DATABASE_POOL,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
      return new Pool({
        connectionString: configService.getOrThrow<string>('DATABASE_URL'),
      });
    },
  },
  {
    provide: DATABASE_CONNECTION,
    inject: [DATABASE_POOL],
    useFactory: (pool: Pool) => {
      return drizzle({ client: pool });
    },
  },
  {
    provide: 'DATABASE_HEALTH_CHECK',
    inject: [DATABASE_POOL],
    useFactory: async (pool: Pool) => {
      await pool.query('SELECT 1');
      return true;
    },
  },
];