import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { DATABASE_CONNECTION } from './database.provider';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';

@Injectable()
export class DatabaseConnectionTest implements OnModuleInit {
  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: NodePgDatabase,
  ) {}

  async onModuleInit(): Promise<void> {
    const result = await this.db.execute('SELECT 1 AS result');
    console.log('[Database Drizzle Test]', result.rows);
  }
}
