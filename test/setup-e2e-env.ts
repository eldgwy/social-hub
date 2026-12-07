import dotenv from 'dotenv';
import path from 'node:path';

const envPath = path.resolve(process.cwd(), '.env.test');

const result = dotenv.config({
  path: envPath,
  override: true,
});

if (result.error) {
  throw new Error(
    `Failed to load .env.test: ${result.error.message}`,
  );
}

const databaseTestUrl = process.env.DATABASE_TEST_URL;

if (!databaseTestUrl) {
  throw new Error(
    'DATABASE_TEST_URL is missing. Check the .env.test file.',
  );
}

process.env.DATABASE_URL = databaseTestUrl;
process.env.NODE_ENV = 'test';