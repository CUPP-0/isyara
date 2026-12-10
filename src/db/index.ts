import { drizzle } from 'drizzle-orm/mysql2';
import mysql, { type Pool } from 'mysql2/promise';
import * as schema from './schema.ts';

declare global {
  // Reuse the pool during Vite/tsx development hot reloads.
  var _mysqlPool: Pool | undefined;
}

export const createPool = () => {
  if (!global._mysqlPool) {
    global._mysqlPool = mysql.createPool({
      host: process.env.SQL_HOST || '127.0.0.1',
      port: Number(process.env.SQL_PORT || 3306),
      user: process.env.SQL_USER || process.env.SQL_ADMIN_USER || 'root',
      password: process.env.SQL_PASSWORD ?? process.env.SQL_ADMIN_PASSWORD ?? '',
      database: process.env.SQL_DB_NAME || 'isyara',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: 'utf8mb4',
      timezone: '+07:00',
    });
    global._mysqlPool.on('error', (err) => {
      console.error('Unexpected MySQL pool error:', err);
    });
  }
  return global._mysqlPool;
};

export const pool = createPool();
export const db = drizzle(pool, { schema, mode: 'default' });
