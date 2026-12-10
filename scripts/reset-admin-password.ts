import { and, eq } from 'drizzle-orm';
import { stdin, stdout } from 'node:process';
import readline from 'node:readline/promises';
import { db, pool } from '../src/db/index.ts';
import { users } from '../src/db/schema.ts';
import { hashPassword } from '../src/lib/auth-server.ts';

const EMAIL = 'admin@isyara.local';
const rl = readline.createInterface({ input: stdin, output: stdout });

async function main() {
  const password = await rl.question('Password admin baru (minimal 8 karakter): ');
  const confirmation = await rl.question('Ulangi password baru: ');

  if (password.length < 8) {
    throw new Error('Password minimal 8 karakter.');
  }
  if (password !== confirmation) {
    throw new Error('Konfirmasi password tidak cocok.');
  }

  const [admin] = await db
    .select({ id: users.id, email: users.email, role: users.role })
    .from(users)
    .where(and(eq(users.email, EMAIL), eq(users.role, 'admin')))
    .limit(1);

  if (!admin) {
    throw new Error(`Akun admin ${EMAIL} tidak ditemukan atau bukan ber-role admin.`);
  }

  await db
    .update(users)
    .set({
      passwordHash: hashPassword(password),
      updatedAt: new Date(),
    })
    .where(eq(users.id, admin.id));

  console.log(`Password akun admin ${admin.email} berhasil diperbarui.`);
  console.log('Sekarang coba login menggunakan password baru tersebut.');
}

try {
  await main();
} catch (error) {
  console.error('Gagal reset password admin:', error);
  process.exitCode = 1;
} finally {
  rl.close();
  await pool.end();
}
