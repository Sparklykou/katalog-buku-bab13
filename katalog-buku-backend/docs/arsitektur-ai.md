# Arsitektur Integrasi AI — Katalog Buku (Generate Deskripsi & Kategori Buku)

Dokumen ini merancang integrasi layanan Kecerdasan Buatan (AI) berbasis API (**Google Gemini API**) pada aplikasi **Katalog Buku** (PPW Pekan 13) dengan tetap mempertahankan arsitektur **React + Vite (Frontend)**, **NestJS + TypeScript (Backend)**, **PostgreSQL + Prisma (Database)**, serta autentikasi **JWT** dari BAB 11.

---

## 1. Diagram Arsitektur Sistem

```mermaid
flowchart LR
    subgraph Client ["Frontend (Browser - Trust Boundary 1: Untrusted Client)"]
        UI["React + Vite Form Buku<br/>(Judul, Penulis, Info Singkat)"]
        Draft["State Draf Form<br/>(Deskripsi & Kategori dapat diedit)"]
        Token["JWT Bearer Token<br/>(localStorage)"]
    end

    subgraph Server ["Backend NestJS (Trust Boundary 2: Trusted Server)"]
        Guard["JwtAuthGuard & ThrottlerGuard<br/>+ ValidationPipe (DTO)"]
        AiCtrl["AiController<br/>POST /ai/generate-description"]
        AiSvc["AiService<br/>Prompt Builder + Structured JSON + normalize()"]
        BooksCtrl["BooksController<br/>POST /books (Simpan Manual)"]
        Env[".env Backend<br/>GEMINI_API_KEY & JWT_SECRET"]
    end

    subgraph External ["External AI & Database (Trust Boundary 3)"]
        Gemini["Google Gemini API<br/>(Structured JSON Output)"]
        DB[("PostgreSQL<br/>(Prisma ORM)")]
    end

    UI -- "1. Klik 'Generate AI' + JWT" --> Guard
    Token -.-> UI
    Guard --> AiCtrl
    AiCtrl --> AiSvc
    Env -. "2. Baca GEMINI_API_KEY<br/>di server" .-> AiSvc
    AiSvc -- "3. Prompt + JSON Schema" --> Gemini
    Gemini -- "4. Raw JSON Response" --> AiSvc
    AiSvc -- "5. Validasi & normalize() + fallback" --> Draft
    Draft -- "6. Review & Edit User<br/>(Human-in-the-Loop)" --> UI
    UI -- "7. Klik 'Tambah Buku / Simpan' + JWT" --> BooksCtrl
    BooksCtrl -- "8. Simpan Permanen" --> DB
```

---

## 2. Alur Komunikasi End-to-End

Urutan alur permintaan **Frontend → Backend → Gemini API → Backend → Frontend**:

1. **Frontend (React):** Pengguna login menggunakan akun JWT, lalu mengisi `Judul`, `Penulis`, dan `Informasi singkat buku` pada form buku. Tombol **Generate AI** hanya aktif jika ketiga input tersebut valid.
2. **Frontend → Backend (`POST /ai/generate-description`):** Frontend mengirim payload JSON (`{ judul, penulis, infoSingkat }`) beserta header `Authorization: Bearer <token>`.
3. **Backend Guard & Validation:**
   - `JwtAuthGuard` memastikan hanya pengguna terautentikasi yang dapat memanggil fitur AI (mencegah penyalahgunaan kuota API oleh pihak luar).
   - `ThrottlerGuard` membatasi laju request agar tidak terjadi spam/DoS terhadap kuota AI.
   - `ValidationPipe` memvalidasi input menggunakan `GenerateDescriptionDto`.
4. **Backend → Gemini API:** `AiService` membaca `GEMINI_API_KEY` dari environment backend (`process.env.GEMINI_API_KEY`), merangkai instruksi sistem yang memisahkan instruksi dari input pengguna (mitigasi prompt injection), lalu memanggil Gemini API dengan konfigurasi **Structured JSON Output** (`responseMimeType: "application/json"` & `responseSchema`).
5. **Gemini API → Backend (`normalize()`):** `AiService` mem-parsing respons JSON dari Gemini dan menjalankan fungsi `normalize()` untuk memvalidasi tipe data, panjang teks, nilai kosong, serta memberikan nilai *fallback* yang aman jika format output AI tidak sesuai.
6. **Backend → Frontend:** Backend mengembalikan objek JSON bersih `{ deskripsi, kategori }` ke frontend (tanpa pernah menyertakan API key ataupun raw stack trace).
7. **Frontend (Human-in-the-Loop):** Hasil AI diisikan ke kolom **Deskripsi** dan **Kategori** sebagai **draf** yang masih bisa diedit oleh pengguna. Data **tidak otomatis disimpan ke PostgreSQL** — penyimpanan baru terjadi ketika pengguna menekan tombol **Tambah Buku / Simpan Perubahan** (`POST /books` atau `PATCH /books/:id`).

---

## 3. Trust Boundary (Batas Kepercayaan)

| Zona | Komponen | Tingkat Kepercayaan & Tanggung Jawab |
|---|---|---|
| **Zona 1 — Untrusted Client** | Browser / React Frontend | Dapat dimodifikasi oleh pengguna atau skrip eksternal. **Tidak boleh menyimpan `GEMINI_API_KEY`**. Semua input dianggap tidak terpercaya sebelum divalidasi backend. |
| **Zona 2 — Trusted Backend** | NestJS API (`Auth`, `Ai`, `Books`) | Menjadi satu-satunya perantara (*BFF / proxy*) menuju Gemini API dan PostgreSQL. Bertanggung jawab atas autentikasi JWT, rate limiting, validasi DTO, sanitasi prompt, normalisasi output AI, dan menjaga rahasia `.env`. |
| **Zona 3 — External AI Provider** | Google Gemini API | Layanan pihak ketiga di luar kendali server lokal. Output AI bersifat probabilistik (*untrusted output*) sehingga wajib divalidasi dan dinormalisasi lewat `normalize()` serta dikonfirmasi oleh pengguna sebelum masuk database. |

---

## 4. Penyimpanan API Key di `.env` Backend

- `GEMINI_API_KEY` disimpan hanya di file `katalog-buku-backend/.env` dan dibaca oleh NestJS di sisi server.
- `.env` tercantum di `.gitignore` sehingga tidak pernah terunggah ke GitHub.
- `katalog-buku-backend/.env.example` hanya berisi nama variabel dan nilai contoh placeholder (`GEMINI_API_KEY="MASUKKAN_GEMINI_API_KEY_ANDA"`).
- Frontend tidak menerima maupun menyimpan `GEMINI_API_KEY`, dan backend dilarang mencatat (`console.log` / response error) nilai API key tersebut.

---

## 5. Spesifikasi Input dan Output AI

### Input (`POST /ai/generate-description`)

| Field | Tipe | Aturan Validasi (`GenerateDescriptionDto`) |
|---|---|---|
| `judul` | `string` | Wajib diisi, teks, minimal 2 karakter, maksimal 200 karakter |
| `penulis` | `string` | Wajib diisi, teks, minimal 2 karakter, maksimal 150 karakter |
| `infoSingkat` | `string` | Wajib diisi, teks, minimal 10 karakter, maksimal 1000 karakter |

### Output (`200 OK`)

| Field | Tipe | Keterangan |
|---|---|---|
| `deskripsi` | `string` | Draf deskripsi buku yang informatif dalam bahasa Indonesia (maksimal ~1000 karakter, dengan fallback jika output AI kosong/invalid) |
| `kategori` | `string` | Saran 1 kategori buku yang relevan, misalnya `Fiksi`, `Fantasi`, `Teknologi`, `Sejarah`, atau `Umum` (fallback: `Umum`) |

---

## 6. Alur Human-in-the-Loop

```mermaid
sequenceDiagram
    actor User as Pengguna
    participant FE as React Form Buku
    participant BE as NestJS Backend
    participant AI as Gemini API
    participant DB as PostgreSQL

    User->>FE: Isi Judul, Penulis, Info Singkat
    User->>FE: Klik "Generate AI"
    FE->>BE: POST /ai/generate-description (Bearer JWT)
    BE->>AI: Request Structured JSON (dengan system instruction)
    AI-->>BE: JSON { deskripsi, kategori }
    BE->>BE: Jalankan normalize() + fallback
    BE-->>FE: Return draf { deskripsi, kategori }
    Note over FE,User: Human-in-the-Loop: Draf tampil di form,<br/>BELUM disimpan ke database
    User->>FE: Tinjau & edit deskripsi / kategori
    User->>FE: Klik "Tambah Buku" / "Simpan Perubahan"
    FE->>BE: POST /books atau PATCH /books/:id (Bearer JWT)
    BE->>DB: Simpan permanen lewat Prisma
    DB-->>FE: Konfirmasi tersimpan
```

**Mengapa Human-in-the-Loop diterapkan?**
1. **Akurasi faktual:** LLM dapat mengalami halusinasi atau salah menebak kategori/konteks buku, sehingga pengguna wajib meninjau sebelum disimpan.
2. **Kontrol penuh oleh pengguna:** Pengguna tetap memegang kendali akhir atas isi katalog di database (`BooksController`), bukan AI secara otonom.
3. **Keamanan data:** Mencegah output AI yang tidak diinginkan atau terpengaruh *prompt injection* tertulis langsung ke PostgreSQL tanpa verifikasi manusia.

---

## 7. Risiko OWASP Top 10 for LLM Applications & Mitigasi

| Kode OWASP LLM | Risiko pada Aplikasi | Mitigasi yang Diimplementasikan |
|---|---|---|
| **LLM01: Prompt Injection** | Pengguna memasukkan instruksi berbahaya pada field `judul`, `penulis`, atau `infoSingkat` (misalnya meminta AI melupakan instruksi dan membocorkan API key atau mengubah format output). | 1. Pemisahan tegas antara `systemInstruction` dan data pengguna yang dibungkus tag `<data_buku>...</data_buku>`.<br/>2. Sanitasi karakter kontrol & tag penutup pada `sanitizePromptText()`.<br/>3. Menggunakan *Structured JSON Output* (`responseSchema`) dan validasi ulang lewat `normalize()`. |
| **LLM02: Sensitive Information Disclosure** | Kebocoran `GEMINI_API_KEY`, `JWT_SECRET`, atau detail error sensitif ke frontend maupun log server. | 1. `GEMINI_API_KEY` hanya disimpan di `.env` backend, tidak pernah dikirim ke browser.<br/>2. `handleGeminiError()` tidak meneruskan raw error/header ke client dan tidak mencatat API key ke logger.<br/>3. `containsSensitiveLeak()` pada `normalize()` memblokir output jika mengandung API key/pola kunci Google (`AIza...`). |
| **LLM05: Improper Output Handling** | Model mengembalikan output di luar format JSON, tipe data salah, string kosong, atau teks terlalu panjang yang berisiko merusak UI maupun database. | 1. Memaksa schema JSON di API Gemini.<br/>2. Fungsi `normalize()` mem-parsing JSON (termasuk code fence), memvalidasi tipe dan panjang `deskripsi` & `kategori`, serta menerapkan nilai *fallback* aman jika gagal.<br/>3. Output AI hanya menjadi draf di frontend dan tetap divalidasi ulang oleh `CreateBookDto` saat disimpan. |
| **LLM09: Misinformation / Hallucination** | AI menghasilkan ringkasan atau kategori buku yang kurang akurat secara faktual. | Menerapkan pola **Human-in-the-Loop**: hasil AI hanya mengisi form sebagai draf yang dapat diedit oleh pengguna, bukan langsung disimpan ke database. |
| **LLM10: Unbounded Consumption** | Penyalahgunaan endpoint AI secara berulang-ulang oleh pihak luar sehingga menghabiskan kuota atau biaya API Gemini. | 1. Endpoint `POST /ai/generate-description` dilindungi `JwtAuthGuard` (hanya user terautentikasi).<br/>2. Pembatasan laju permintaan (*rate limiting*) dengan `@Throttle({ default: { limit: 10, ttl: 60_000 } })`.<br/>3. Pembatasan panjang input (`@MaxLength`) pada `GenerateDescriptionDto`. |

---

## 8. Keputusan Desain yang Paling Menarik / Menantang

**Keputusan Desain: Menyimpan `deskripsi` sebagai draf di UI dengan kolom opsional `Book.deskripsi` + `normalize()` berbasis schema**

Tantangan utama saat mengintegrasikan AI ke aplikasi CRUD yang sudah ada adalah menjaga keseimbangan antara **tidak merusak struktur/data lama** dan **memastikan alur human-in-the-loop benar-benar bermakna**:
- Jika `Book` tidak memiliki kolom `deskripsi`, maka draf deskripsi yang sudah dihasilkan AI dan diedit pengguna akan terbuang sia-sia saat tombol **Simpan** ditekan.
- Sebaliknya, mengubah struktur database secara agresif (misalnya `NOT NULL`) akan memutus kompatibilitas data lama maupun pengujian CRUD BAB 9–11.
- Solusinya adalah menambahkan kolom opsional `deskripsi String?` pada model `Book` via migrasi non-destruktif (`add-book-deskripsi`), menjaga `CreateBookDto.deskripsi` bersifat opsional, serta menempatkan AI hanya sebagai pengisi draf (`FormBuku`) yang harus melewati konfirmasi tombol **Simpan** sebelum masuk ke PostgreSQL.
- Selain itu, fungsi `normalize()` dirancang terpisah dari pemanggilan SDK agar perilaku parsing, pencegahan kebocoran kunci, dan fallback tetap dapat diuji secara deterministik meskipun respons LLM bersifat non-deterministik.
