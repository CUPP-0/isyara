import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

const required = (key: string, fallback?: string) => {
  const value = process.env[key] || fallback;
  if (!value) throw new Error(`${key} must be set in environment variables.`);
  return value;
};

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'mysql',
  dbCredentials: {
    host: required('SQL_HOST', '127.0.0.1'),
    port: Number(process.env.SQL_PORT || 3306),
    user: required('SQL_ADMIN_USER', process.env.SQL_USER || 'root'),
    password: process.env.SQL_ADMIN_PASSWORD ?? process.env.SQL_PASSWORD ?? '',
    database: required('SQL_DB_NAME', 'isyara'),
  },
  verbose: true,
  strict: true,
});
