
import dotenv from 'dotenv';
import path from 'node:path';

const envPath = path.resolve(process.cwd(), '.env.test');

const result = dotenv.config({
  path: envPath,
  override: false,
});

if (result.error) {
  throw new Error(
    `Failed to load .env.test: ${result.error.message}`,
  );
}

if (!process.env.DATABASE_TEST_URL) {
  throw new Error(
    'DATABASE_TEST_URL is missing. Check the .env.test file.',
  );
}
