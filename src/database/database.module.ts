import {
Inject,
Injectable,
Module,
OnApplicationShutdown,
} from '@nestjs/common';
import { Pool } from 'pg';
import {
DATABASE_CONNECTION,
DATABASE_POOL,
databaseProviders,
} from './database.provider';
import { DatabaseConnectionTest } from './database-connection.test';

@Injectable()
class DatabaseShutdownService implements OnApplicationShutdown {
  constructor(
    @Inject(DATABASE_POOL)
    private readonly pool: Pool,
  ) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}

@Module({
  providers: [...databaseProviders, DatabaseShutdownService, DatabaseConnectionTest],
  exports: [DATABASE_POOL, DATABASE_CONNECTION],
})

export class DatabaseModule {}