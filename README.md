# 📺 Signage Control Panel

<p align="center">
  <strong>Sistem Pengelolaan Digital Signage Berbasis Web dengan Pemantauan Perangkat Secara Real-Time</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge&logo=socketdotio&logoColor=white" alt="Socket.IO" />
</p>

## 📖 Tentang Proyek

**Signage Control Panel** merupakan aplikasi pengelolaan Digital Signage berbasis web yang memungkinkan administrator mengelola perangkat signage dan konten yang ditampilkan melalui satu dashboard terpusat.

Aplikasi dibangun menggunakan arsitektur **client-server** dengan Next.js sebagai frontend, Express.js sebagai backend, Supabase PostgreSQL sebagai database, serta Socket.IO untuk komunikasi real-time antara server, dashboard administrator, dan perangkat signage.

Selain dashboard administrator, aplikasi menyediakan halaman simulasi Device Client yang menampilkan konten gambar, video, dan teks berdasarkan konten yang telah ditetapkan untuk masing-masing perangkat.

---

## 🖥️ Tampilan Aplikasi

### 1. Login Administrator

Halaman autentikasi untuk administrator sebelum mengakses dashboard pengelolaan signage.

![Login Administrator](docs/screenshots/login.png)

### 2. Dashboard Administrator

Menampilkan ringkasan jumlah perangkat, status koneksi perangkat, dan jumlah konten yang tersimpan.

![Dashboard Administrator](docs/screenshots/dashboard.png)

### 3. Pengelolaan Perangkat

Memungkinkan administrator menambahkan, melihat, mengubah, dan menghapus perangkat serta mengatur konten yang ditampilkan pada masing-masing perangkat.

![Pengelolaan Perangkat](docs/screenshots/device-management.png)

### 4. Pengelolaan Konten

Memungkinkan administrator mengelola konten berupa gambar, video, dan teks, termasuk mengunggah file media dan melihat pratinjau konten.

![Pengelolaan Konten](docs/screenshots/content-management.png)

### 5. Simulasi Device Client

Halaman tampilan perangkat signage yang menayangkan konten berdasarkan playlist yang telah ditetapkan dan memperbarui konten secara otomatis ketika menerima pemberitahuan dari server.

![Simulasi Device Client](docs/screenshots/device-client.png)

---

## ✨ Fitur Utama

### 📊 Dashboard Administrator

- Menampilkan total perangkat yang terdaftar.
- Menampilkan jumlah perangkat yang sedang online dan offline.
- Menampilkan total konten yang tersimpan.
- Memantau perubahan status perangkat secara real-time tanpa perlu memuat ulang halaman.
- Menyediakan autentikasi administrator menggunakan JWT.

### 🖥️ Pengelolaan Perangkat

- Menambahkan perangkat signage baru.
- Melihat daftar perangkat yang terdaftar.
- Mengubah informasi perangkat, seperti nama dan lokasi.
- Menghapus perangkat.
- Memantau status koneksi perangkat.
- Mengatur penugasan konten untuk masing-masing perangkat.

### 🖼️ Pengelolaan Konten

- Menambahkan, melihat, mengubah, dan menghapus konten.
- Mendukung konten berupa gambar, video, dan teks.
- Mengunggah file gambar dan video.
- Menyimpan file media menggunakan Supabase Storage.
- Menampilkan pratinjau konten.
- Menggunakan Signed URL untuk mengakses file media dari penyimpanan privat.

### 🔄 Komunikasi Real-Time

- Menggunakan Socket.IO untuk komunikasi antara server, dashboard, dan perangkat.
- Registrasi perangkat ketika koneksi berhasil dibuat.
- Mengirim heartbeat setiap 30 detik.
- Memperbarui status perangkat menjadi online atau offline secara otomatis.
- Mengirim pemberitahuan perubahan playlist kepada perangkat yang terkait.
- Mendukung koneksi ulang dan registrasi ulang perangkat setelah koneksi terputus.

### 📺 Simulasi Device Client

- Menampilkan konten yang telah ditetapkan untuk perangkat tertentu.
- Mendukung tampilan gambar, video, dan teks.
- Mengganti konten gambar dan teks setiap 10 detik.
- Melanjutkan playlist setelah video selesai diputar.
- Memperbarui playlist secara otomatis ketika menerima event dari server.
- Mempertahankan posisi konten yang sedang ditampilkan apabila konten tersebut masih tersedia.
- Memperbarui Signed URL secara berkala.
- Mendukung mode fullscreen.

---

## 🛠️ Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| Next.js | Framework frontend dan routing aplikasi web |
| React | Pembangunan antarmuka pengguna |
| TypeScript | Bahasa pemrograman frontend dan backend |
| Tailwind CSS | Styling antarmuka |
| Node.js | Lingkungan eksekusi backend |
| Express.js | Pembangunan REST API |
| Supabase PostgreSQL | Database relasional |
| Supabase Storage | Penyimpanan file gambar dan video |
| Socket.IO | Komunikasi real-time |
| JSON Web Token (JWT) | Autentikasi administrator |
| Zod | Validasi data |
| bcryptjs | Hashing kata sandi |
| Lucide React | Ikon antarmuka |

---

## 🏗️ Arsitektur Sistem

Aplikasi menggunakan arsitektur client-server dengan pemisahan antara frontend, backend, database, media storage, dan perangkat signage.

```text
                   ┌────────────────────────┐
                   │   Admin Dashboard    │
                   │       Next.js        │
                   │       Vercel         │
                   └───────────┬──────────┘
                               │
                          REST API
                               │
                   ┌───────────▼──────────┐
                   │     Backend API      │
                   │   Express + Node.js  │
                   │      Railway         │
                   │                     │
                   │  JWT Authentication  │
                   │  REST API           │
                   │  Socket.IO Server   │
                   └──────┬────────┬──────┘
                          │        │
                   Database &     WebSocket
                   Storage          │
                          │        │
                 ┌────────▼────┐ ┌──▼────────────────┐
                 │  Supabase   │ │  Device Client    │
                 │             │ │     Next.js       │
                 │ PostgreSQL  │ │                  │
                 │   Storage   │ │  Socket.IO Client│
                 └─────────────┘ └───────────────────┘
```

### 🌍 Deployment Architecture

| Komponen | Platform | Fungsi |
|---|---|---|
| Frontend | Vercel | Hosting aplikasi web Next.js |
| Backend | Railway | Menjalankan Express REST API dan Socket.IO |
| Database | Supabase | Database PostgreSQL |
| Media Storage | Supabase Storage | Menyimpan file media secara privat |
| Realtime Connection | Socket.IO | Komunikasi status perangkat dan pembaruan playlist |

### 🔄 Alur Komunikasi Real-Time

1. Device Client membuat koneksi ke server menggunakan Socket.IO.
2. Perangkat mengirim event `device:register` beserta ID perangkat.
3. Server memvalidasi perangkat melalui database Supabase.
4. Jika valid, perangkat bergabung ke room khusus berdasarkan ID perangkat.
5. Server memperbarui status perangkat menjadi online.
6. Device Client mengirim heartbeat setiap 30 detik.
7. Jika koneksi perangkat terputus, server memperbarui status perangkat menjadi offline ketika seluruh koneksi perangkat tersebut sudah terputus.
8. Server mengirim event `device:status` kepada dashboard administrator.
9. Ketika konten yang digunakan perangkat berubah atau dihapus, server mengirim event `device:playlist:updated` kepada perangkat terkait.
10. Device Client menerima pemberitahuan tersebut dan mengambil ulang playlist melalui REST API tanpa perlu memuat ulang halaman.

---

## 🗄️ Struktur Database

Aplikasi menggunakan **Supabase PostgreSQL** sebagai database utama.

| Nama Tabel | Deskripsi |
|---|---|
| `devices` | Menyimpan informasi perangkat signage dan status koneksinya. |
| `contents` | Menyimpan informasi dan metadata konten. |
| `admins` | Menyimpan data administrator. |
| `device_contents` | Menyimpan relasi antara perangkat dan konten yang ditugaskan. |
| `device_commands` | Menyimpan data terkait perintah perangkat. |

### 📌 Tabel `devices`

Menyimpan informasi perangkat signage, meliputi:

- `id`
- `nama`
- `lokasi`
- `status`
- `last_seen`
- `created_at`
- `updated_at`

### 📌 Tabel `contents`

Menyimpan informasi konten yang akan ditampilkan, meliputi:

- `id`
- `judul`
- `tipe`
- `url`
- `storage_path`
- `payload`
- `created_at`
- `updated_at`

Tipe konten yang didukung:

- `image`
- `video`
- `text`

---

## 📂 Struktur Proyek

```text
signage-control-panel/
│
├── apps/
│   ├── server/
│   │   ├── src/
│   │   │   ├── config/
│   │   │   ├── controllers/
│   │   │   ├── middleware/
│   │   │   ├── routes/
││   │   │   ├── services/
││   │   │   ├── sockets/
││   │   │   └── index.ts
││   │   ├── package.json
││   │   └── tsconfig.json
││   │
││   └── web/
││       ├── src/
││       │   ├── app/
││       │   │   ├── login/
││       │   │   ├── dashboard/
││       │   │   ├── device/
││       │   │   └── layout.tsx
││       │   ├── components/
││       │   ├── lib/
││       │   └── package.json
││
├── docs/
│   └── screenshots/
│       ├── login.png
│       ├── dashboard.png
│       ├── device-management.png
│       ├── content-management.png
│       └── device-client.png
│
└── README.md
```

---

## 🚀 Instalasi dan Menjalankan Aplikasi Secara Lokal

### 📋 Prasyarat

Pastikan perangkat pengembangan telah memiliki:

- [Node.js](https://nodejs.org/)
- npm
- [Git](https://git-scm.com/)
- Akun [Supabase](https://supabase.com/)

### 1. Clone Repository

```bash
git clone https://github.com/herzbay/signage-control-panel.git

cd signage-control-panel
```

### 2. Konfigurasi Supabase

Buat proyek baru di Supabase, kemudian siapkan:

- Database PostgreSQL.
- Tabel sesuai struktur database aplikasi.
- Storage bucket privat bernama `signage-content`.
- Konfigurasi Row Level Security (RLS).

Backend menggunakan Supabase Admin Client untuk mengakses database dan Storage sesuai konfigurasi server.

### 3. Konfigurasi Environment Variables

#### Backend

Buat file `.env` di dalam folder `apps/server/`.

```env
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
JWT_SECRET=your_jwt_secret
WEB_ORIGIN=http://localhost:3000
```

#### Frontend

Buat file `.env.local` di dalam folder `apps/web/`.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### 4. Instalasi Dependencies Backend

```bash
cd apps/server

npm install
```

### 5. Instalasi Dependencies Frontend

Buka terminal baru:

```bash
cd apps/web

npm install
```

### 6. Menjalankan Backend

Pada terminal backend:

```bash
npm run dev
```

Backend API dan Socket.IO server akan berjalan menggunakan port yang telah dikonfigurasi.

### 7. Menjalankan Frontend

Pada terminal frontend:

```bash
npm run dev
```

Frontend Next.js dapat diakses melalui:

```text
http://localhost:3000
```

---

## ☁️ Deployment

Aplikasi di-deploy menggunakan Vercel untuk frontend dan Railway untuk backend, sedangkan Supabase digunakan untuk database dan media storage.

### 1. Frontend Deployment — Vercel

Frontend menggunakan Next.js dan di-deploy melalui Vercel.

**Konfigurasi deployment:**

| Pengaturan | Nilai |
|---|---|
| Repository | `herzbay/signage-control-panel` |
| Root Directory | `apps/web` |
| Framework | Next.js |
| Build Command | Default Next.js |
| Deployment | Automatic deployment dari GitHub |

**Environment Variables Vercel:**

```env
NEXT_PUBLIC_API_URL=https://your-railway-backend-domain
NEXT_PUBLIC_SOCKET_URL=https://your-railway-backend-domain
```

URL frontend production:

**[https://signage-panel.vercel.app](https://signage-panel.vercel.app)**

### 2. Backend Deployment — Railway

Backend menggunakan Express.js, Node.js, dan Socket.IO. Service backend di-deploy melalui Railway agar REST API dan koneksi WebSocket dapat berjalan pada server yang aktif.

**Konfigurasi deployment:**

| Pengaturan | Nilai |
|---|---|
| Repository | `herzbay/signage-control-panel` |
| Root Directory | `apps/server` |
| Build Command | `npm run build` |
| Start Command | `npm start` |

**Environment Variables Railway:**

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
JWT_SECRET=your_jwt_secret
WEB_ORIGIN=https://signage-panel.vercel.app
```

Railway menyediakan variabel `PORT` secara otomatis untuk service deployment.

### 3. Database & Storage — Supabase

Supabase digunakan untuk:

- PostgreSQL database.
- Penyimpanan data perangkat, konten, administrator, dan relasi perangkat-konten.
- Media storage untuk file gambar dan video.
- Penyimpanan privat melalui bucket `signage-content`.
- Signed URL untuk mengakses file media.

---

## 🌐 Halaman Aplikasi

| Halaman | URL | Deskripsi |
|---|---|---|
| Login | `/login` | Halaman autentikasi administrator. |
| Dashboard | `/dashboard` | Halaman utama pengelolaan signage. |
| Device Client | `/device/[id]` | Halaman simulasi tampilan perangkat berdasarkan ID. |

---

## 🔌 REST API Endpoints

Backend menyediakan REST API untuk mengelola perangkat dan konten.

### 🔐 Autentikasi

| Method | Endpoint | Deskripsi |
|---|---|---|
| POST | `/api/auth/login` | Login administrator. |

### 🖥️ Devices

| Method | Endpoint | Deskripsi |
|---|---|---|
| GET | `/api/devices` | Mengambil seluruh data perangkat. |
| GET | `/api/devices/:id` | Mengambil detail perangkat berdasarkan ID. |
| POST | `/api/devices` | Menambahkan perangkat baru. |
| PUT | `/api/devices/:id` | Memperbarui data perangkat. |
| DELETE | `/api/devices/:id` | Menghapus perangkat. |
| GET | `/api/devices/:id/display` | Mengambil data perangkat dan konten untuk ditampilkan. |

### 🖼️ Contents

| Method | Endpoint | Deskripsi |
|---|---|---|
| GET | `/api/contents` | Mengambil seluruh data konten. |
| GET | `/api/contents/:id` | Mengambil detail konten berdasarkan ID. |
| POST | `/api/contents` | Menambahkan konten baru. |
| PUT | `/api/contents/:id` | Memperbarui data konten. |
| DELETE | `/api/contents/:id` | Menghapus konten. |
| POST | `/api/contents/upload` | Mengunggah file gambar atau video. |
| GET | `/api/contents/:id/url` | Membuat Signed URL untuk file media. |

> 🔒 Endpoint yang dilindungi autentikasi membutuhkan JWT yang valid.

---

## ⚡ Socket.IO Events

Komunikasi real-time menggunakan beberapa event berikut:

### 📤 Device ke Server

| Event | Deskripsi |
|---|---|
| `device:register` | Mendaftarkan perangkat ke server. |
| `device:heartbeat` | Mengirim heartbeat perangkat secara berkala. |

### 📥 Server ke Dashboard

| Event | Deskripsi |
|---|---|
| `device:status` | Mengirim perubahan status online/offline perangkat. |

### 📥 Server ke Device

| Event | Deskripsi |
|---|---|
| `device:playlist:updated` | Memberitahukan perangkat bahwa playlist yang ditugaskan mengalami perubahan. |

---

## 🧪 Pengujian Aplikasi

Beberapa skenario pengujian yang dapat dilakukan:

- [ ] Login administrator.
- [ ] Dashboard menampilkan data perangkat dan konten.
- [ ] Menambahkan, mengubah, dan menghapus perangkat.
- [ ] Menambahkan, mengubah, dan menghapus konten.
- [ ] Mengunggah gambar dan video.
- [ ] Menambahkan konten teks.
- [ ] Menugaskan konten ke perangkat.
- [ ] Memastikan status perangkat berubah menjadi online ketika terhubung.
- [ ] Memastikan status perangkat berubah menjadi offline ketika koneksi terputus.
- [ ] Memastikan perubahan status tampil pada dashboard tanpa refresh.
- [ ] Memastikan playlist perangkat diperbarui tanpa refresh halaman.
- [ ] Memastikan device client dapat terhubung kembali setelah koneksi terputus.

---

## 🔮 Pengembangan Selanjutnya

Beberapa pengembangan yang dapat dilakukan untuk meningkatkan fungsionalitas aplikasi:

- Implementasi device client berbasis Electron.
- Pengembangan manajemen command perangkat yang lebih lengkap.
- Pengembangan penjadwalan konten.

---

## 👨‍💻 Pengembang

**Bayu Herlambang**

<p>
  <a href="https://bayuherlambang.my.id">
    <img src="https://img.shields.io/badge/Portfolio-527279?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Portfolio" />
  </a>
  <a href="https://github.com/herzbay">
    <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
</p>

---

<p align="center">
  Dibangun sebagai proyek pengembangan aplikasi <strong>Digital Signage Control Panel</strong>.
</p>