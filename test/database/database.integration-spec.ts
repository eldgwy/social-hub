
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import { Pool } from 'pg';

describe('PostgreSQL Integration', () => {
  let pool: Pool;
  let db: NodePgDatabase;

  beforeAll(async () => {
    const databaseUrl = process.env.DATABASE_TEST_URL;

    if (!databaseUrl) {
      throw new Error(
        'DATABASE_TEST_URL must be defined before running integration tests',
      );
    }

    pool = new Pool({
      connectionString: databaseUrl,
      connectionTimeoutMillis: 5_000,
      max: 2,
    });

    db = drizzle({ client: pool });

    await pool.query('SELECT 1');
  });

  afterAll(async () => {
    await pool?.end();
  });

  it('should connect to PostgreSQL and execute a query through Drizzle', async () => {
    const result = await db.execute(sql`SELECT 1 AS result`);

    expect(result.rows[0]).toEqual({
      result: 1,
    });
  });

  it('should connect to the dedicated test database', async () => {
    const result = await db.execute(
      sql`SELECT current_database() AS database_name`,
    );
  
    expect(result.rows[0]).toEqual({
      database_name: 'socialhub_test',
    });
  });
});
