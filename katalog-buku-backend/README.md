# Katalog Buku - Backend

REST API **Katalog Buku** menggunakan **NestJS**, **PostgreSQL**, **Prisma ORM**, **JWT Auth**, dan **Google Gemini API** untuk fitur **Generate Deskripsi Buku** (PPW BAB 10, Pekan 11, dan Pekan 13). Terhubung dengan frontend React + Vite (`katalog-buku-frontend`).

---

## Fitur AI: Generate Deskripsi Buku

- Mengisi draf **Deskripsi** dan **Kategori** buku otomatis dari input **Judul**, **Penulis**, dan **Informasi Singkat Buku** via `POST /ai/generate-description`.
- Hasil AI hanya menjadi **draf** di form (bisa diedit) dan baru disimpan ke database setelah pengguna menekan tombol **Simpan**.

### Alur Kerja Singkat
1. User login (JWT) di frontend, lalu mengisi `Judul`, `Penulis`, dan `Informasi Singkat Buku` dan menekan **Generate AI**.
2. Frontend mengirim request ke `POST /ai/generate-description` dengan header `Authorization: Bearer <token>`.
3. Backend (`AiService`) membaca `GEMINI_API_KEY` dari `.env`, memanggil Gemini API (JSON terstruktur), lalu menormalisasi hasil lewat `normalize()`.
4. Frontend menampilkan `{ deskripsi, kategori }` sebagai draf untuk ditinjau/diedit sebelum disimpan melalui `/books`.

---

## Teknologi yang Digunakan

- **Frontend:** React + Vite
- **Backend:** NestJS, TypeScript, `class-validator`
- **Database:** PostgreSQL + Prisma ORM
- **Auth & Keamanan:** JWT (`@nestjs/jwt`, `passport-jwt`), `bcrypt`, `helmet`, `@nestjs/throttler`
- **AI:** `@google/genai` (Gemini API, default `gemini-3.5-flash-lite`)

---

## Konfigurasi Environment Variable (`.env`)

Salin `.env.example` menjadi `.env`, lalu isi sesuai konfigurasi lokal:

```env
DATABASE_URL="postgresql://USER_POSTGRES:PASSWORD_POSTGRES@localhost:5432/katalog_buku?schema=public"
PORT=3000

JWT_SECRET="MASUKKAN_SECRET_JWT_MINIMAL_32_KARAKTER"
JWT_EXPIRES_IN="1d"

GEMINI_API_KEY="MASUKKAN_GEMINI_API_KEY_ANDA"
GEMINI_MODEL="gemini-3.5-flash-lite"
```

---

## Cara Menjalankan

### 1. Backend (`katalog-buku-backend`)
```bash
cd katalog-buku-backend
npm install
npx prisma migrate dev
npm run start:dev
```
Berjalan di `http://localhost:3000`.

### 2. Frontend (`katalog-buku-frontend`)
```bash
cd katalog-buku-frontend
npm install
npm run dev
```
Berjalan di `http://localhost:5173`.

---

## Daftar Endpoint API

- **Auth:** `POST /auth/register`, `POST /auth/login`, `GET /auth/profile` (JWT)
- **AI:** `POST /ai/generate-description` (JWT)
- **Buku (JWT):** `GET /books`, `GET /books/stats`, `GET /books/:id`, `POST /books`, `PATCH /books/:id`, `DELETE /books/:id`

*Pengujian dapat dilakukan via `books.http` (REST Client) / Postman, atau jalankan `npm test` dan `npm run test:e2e`.*

---

## Dokumentasi Screenshot (BAB 10)

Tersimpan di `docs/screenshots/` (panduan: [`docs/screenshots/README.md`](docs/screenshots/README.md)).

1. ![PostgreSQL Berhasil Dijalankan](docs/screenshots/bab10-01-postgresql-running.png)
2. ![Database dan Tabel Book](docs/screenshots/bab10-02-database-tabel-book.png)
3. ![Isi schema.prisma](docs/screenshots/bab10-03-schema-prisma.png)
4. ![Migrasi Prisma Berhasil](docs/screenshots/bab10-04-prisma-migrate.png)
5. ![PrismaService](docs/screenshots/bab10-05-prisma-service.png)
6. ![Pengujian GET](docs/screenshots/bab10-06-testing-get.png)
7. ![Pengujian POST](docs/screenshots/bab10-07-testing-post.png)
8. ![Pengujian PATCH](docs/screenshots/bab10-08-testing-patch.png)
9. ![Pengujian DELETE](docs/screenshots/bab10-09-testing-delete.png)
10. ![Data Tersimpan Setelah Restart](docs/screenshots/bab10-10-persistence-after-restart.png)
11. ![Frontend Desktop](docs/screenshots/bab10-11-frontend-desktop.png)
12. ![Frontend Mobile](docs/screenshots/bab10-12-frontend-mobile.png)
