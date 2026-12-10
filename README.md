# ISYARA

Aplikasi pembelajaran BISINDO dengan React, Express, Firebase Authentication, dan MySQL.

## Database MySQL melalui phpMyAdmin

### 1. Buat database

Buka phpMyAdmin, buat database bernama `isyara` dengan collation `utf8mb4_unicode_ci`.

### 2. Atur environment

Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial database:

```env
SQL_HOST=127.0.0.1
SQL_PORT=3306
SQL_USER=root
SQL_PASSWORD=
SQL_DB_NAME=isyara
SQL_ADMIN_USER=root
SQL_ADMIN_PASSWORD=
```

- `SQL_USER` dan `SQL_PASSWORD` dipakai aplikasi saat berjalan.
- `SQL_ADMIN_USER` dan `SQL_ADMIN_PASSWORD` dipakai Drizzle Kit untuk membuat/mengelola schema.
- Pastikan konfigurasi Firebase pada `firebase-applet-config.json` tetap tersedia.

### 3. Instal dependency

Dengan npm:

```bash
npm install
```

Jika menggunakan Bun, jalankan `bun install` agar `bun.lock` diselaraskan dengan dependency MySQL yang baru.

### 4. Buat tabel MySQL

Cara otomatis (disarankan saat pengembangan):

```bash
npm run db:push
```

Atau buat file migrasi SQL:

```bash
npm run db:generate
```

Drizzle Kit akan membuat file SQL di folder `drizzle/`. Buka phpMyAdmin, pilih database `isyara`, masuk ke tab **Import**, lalu impor file SQL yang dihasilkan. Simpan folder migrasi tersebut di repository agar perubahan schema berikutnya dapat dilacak.

### 5. Jalankan aplikasi

```bash
npm run dev
```

Build frontend:

```bash
npm run build
```

Pemeriksaan TypeScript:

```bash
npm run lint
```

## Perintah database

| Perintah | Fungsi |
| --- | --- |
| `npm run db:generate` | Membuat file migrasi SQL dari schema Drizzle |
| `npm run db:push` | Menyinkronkan schema ke database MySQL |
| `npm run db:studio` | Membuka Drizzle Studio |

> Jangan jalankan `db:push` pada database produksi yang berisi data penting tanpa backup terlebih dahulu.
