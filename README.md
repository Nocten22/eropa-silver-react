# Toko Eropa Silver — Sistem Informasi Penjualan & Pemesanan Perhiasan Perak 925

Aplikasi web **Sistem Informasi Penjualan dan Pemesanan Perhiasan Perak Toko Eropa Silver** yang dibangun menggunakan **React**, **Vite**, dan **Tailwind CSS**. Proyek ini menghadirkan etalase katalog perhiasan perak 925, kalkulator & layanan **Potong Perhiasan (Potong Rantai per Gram)**, serta dashboard terpisah untuk **Pelanggan**, **Kasir**, dan **Owner**.

---

## Identitas Visual & Desain

- **Palet Warna:** *Purple Love* (`#6A1B9A` hingga `#E1BEE7`)
- **Halaman Autentikasi:** Tata letak *split-screen* dengan latar *purple silk* (`/images/auth-silk.png`)
- **Dashboard Aktor:** Tema gelap *Dark Obsidian Bento* dengan komponen ikon dari `lucide-react`

---

## Fitur Utama

### 1. Etalase Publik (`/`)
- Menampilkan katalog **17 model perhiasan perak 925** dengan foto produk asli.
- Filter berdasarkan kategori (`Kalung`, `Gelang`, `Anting`, `Cincin`, `Liontin`) dan pencarian model/SKU.
- Penanda khusus **`Bisa Dipotong`** pada model rantai yang mendukung layanan pemotongan per gram.
- Modal detail produk dengan **kalkulator potong rantai** interaktif untuk menghitung perkiraan berat akhir dan harga sebelum masuk keranjang.
- Keranjang belanja interaktif.

### 2. Autentikasi (`/login` & `/register`)
- Halaman masuk dan pendaftaran akun pelanggan (member baru).
- Tombol login demo cepat untuk mencoba masing-masing peran (Pelanggan, Kasir, Owner).
- Proteksi rute berbasis peran (`RequireRole`) agar setiap pengguna diarahkan ke dashboard yang sesuai.

### 3. Dashboard Pelanggan (`/pelanggan`)
- Ringkasan aktivitas belanja, keranjang, dan proses checkout (termasuk opsi pengajuan potong rantai).
- Unggah bukti pembayaran (Transfer Bank / QRIS).
- Riwayat transaksi lengkap dengan **struk digital**.
- **Pelacak Potong Perhiasan** dalam 4 tahap:
  1. `Diajukan Potong`
  2. `Dipotong Kasir`
  3. `Harga Dihitung Ulang`
  4. `Siap Diambil`

### 4. Dashboard Kasir (`/kasir`)
- Verifikasi bukti pembayaran pelanggan.
- Pengelolaan antrean **Potong Perhiasan**, termasuk fitur **Hitung Ulang** berat akhir & harga per gram serta pembaruan status tahap pemotongan.
- Manajemen stok & katalog produk (tambah, ubah, dan hapus data perhiasan).
- *(Rute `/admin` otomatis diarahkan ke `/kasir`.)*

### 5. Dashboard Owner (`/owner`)
- Ringkasan KPI omzet penjualan, total stok, dan valuasi stok per kategori.
- Visualisasi nilai stok per kategori.
- Manajemen daftar tim **Kasir & Operasional**.
- Akses cepat ke halaman Laporan Harga & Stok.

### 6. Laporan Harga & Stok (`/laporan-harga`)
- Dokumen rekapitulasi daftar harga dan stok per kategori (`A` s.d. `E`) khusus untuk **Kasir** dan **Owner**.
- Mendukung **Unduh Excel (`.xls`)** serta **Cetak atau Simpan PDF**.

---

## Aturan Bisnis (Layanan Potong Perhiasan)

- Toko **tidak** melayani pembuatan perhiasan custom dari nol, jasa ukir, maupun pembayaran cicilan.
- Layanan penyesuaian yang tersedia adalah **Potong Perhiasan (Potong Rantai per Gram)**, khusus untuk **4 model rantai**:
  - `KLG-01` — Kalung Model Italy
  - `KLG-02` — Kalung Model Rantai Nori
  - `KLG-04` — Kalung Model Rantai Paper Klip
  - `GLG-01` — Gelang Model Rantai Stang
- Kategori Anting, Cincin, Liontin, serta kalung/gelang non-rantai berstatus siap pakai (tidak dapat dipotong).
- **Berat akhir minimal** setelah pemotongan adalah **`0,5 gr`**.
- **Rumus perhitungan harga:**
  ```js
  Math.round(beratAkhir * tarifPerGram) * 1000
  ```
  Harga dibulatkan ke ribuan Rupiah terdekat dengan tarif Rp 30.000/gr atau Rp 35.000/gr sesuai masing-masing model.

---

## Ringkasan Katalog Awal (Seed Data)

| Kode | Kategori | Jumlah Model | Total Berat | Total Nilai |
| :---: | :--- | :---: | :---: | :---: |
| A | Kalung | 4 model | 26,5 gr | Rp 795.000 |
| B | Gelang | 4 model | 46,4 gr | Rp 1.440.000 |
| C | Anting | 4 model | 11,1 gr | Rp 344.000 |
| D | Cincin | 3 model | 11,9 gr | Rp 385.000 |
| E | Liontin | 2 model | 3,3 gr | Rp 104.000 |
| **Total** | **Semua Kategori** | **17 model** | **99,2 gr** | **Rp 3.068.000** |

---

## Teknologi yang Digunakan

- **React 19** (`react`, `react-dom`)
- **Vite 6** (`vite`, `@vitejs/plugin-react`)
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **React Router 7** (`react-router-dom`)
- **Lucide React** (`lucide-react`)

---

## Daftar Rute Aplikasi

| Rute | Halaman | Akses / Peran |
| :--- | :--- | :--- |
| `/` | Etalase Produk & Kalkulator Potong | Publik |
| `/login` | Masuk Akun | Publik |
| `/register` | Daftar Akun Member | Publik |
| `/pelanggan` | Dashboard Pelanggan | `pelanggan` |
| `/kasir` | Dashboard Kasir | `kasir` |
| `/admin` | Redirect otomatis ke `/kasir` | `kasir` |
| `/owner` | Dashboard Owner | `owner` |
| `/laporan-harga` | Dokumen Daftar Harga & Ekspor | `kasir`, `owner` |

---

## Struktur Proyek

```text
eropa-silver-react/
├── public/
│   └── images/
│       ├── auth-silk.png
│       ├── jewelry/          # 17 foto produk perhiasan perak asli
│       └── logo/             # Aset logo Eropa Silver & favicon
├── src/
│   ├── components/
│   │   ├── BentoShell.jsx
│   │   ├── CartModal.jsx
│   │   ├── KpiMiniCard.jsx
│   │   ├── ProductCard.jsx
│   │   ├── ProductDetailModal.jsx
│   │   ├── ReceiptModal.jsx
│   │   └── ToastStack.jsx
│   ├── context/
│   │   └── StoreContext.jsx  # Manajemen state & persistensi localStorage
│   ├── data/
│   │   └── seedData.js       # Data awal katalog, pesanan, potong, & helper hitung harga
│   ├── pages/
│   │   ├── AuthPage.jsx
│   │   ├── KasirDashboard.jsx
│   │   ├── LaporanHargaPage.jsx
│   │   ├── OwnerDashboard.jsx
│   │   ├── PelangganDashboard.jsx
│   │   └── StorefrontPage.jsx
│   ├── App.jsx               # Definisi routing & proteksi peran
│   ├── index.css             # Konfigurasi Tailwind & utilitas tema
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## Cara Menjalankan di Lokal

### Prasyarat
- **Node.js** (disarankan v18+ atau v20+)
- **npm**

### Langkah Instalasi

1. **Clone repository**
   ```bash
   git clone https://github.com/Nocten22/eropa-silver-react.git
   cd eropa-silver-react
   ```

2. **Install dependensi**
   ```bash
   npm install
   ```

3. **Jalankan server pengembangan**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan di `http://localhost:5173`.

### Daftar Skrip `npm`

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Vite dengan HMR |
| `npm run build` | Mem-build aplikasi siap produksi ke folder `dist/` |
| `npm run preview` | Menjalankan pratinjau lokal dari hasil `npm run build` |

---

## Akun Demo

Gunakan akun berikut pada halaman `/login` (atau melalui tombol demo cepat):

| Peran | Email | Password |
| :--- | :--- | :--- |
| **Pelanggan** | `paril@gmail.com` | `eropasilver2026` |
| **Kasir** | `rina.kasir@eropasilver.id` | `eropasilver2026` |
| **Owner** | `owner@eropasilver.id` | `eropasilver2026` |

---

## Penyimpanan Data & Pengembangan Lanjutan

### Penyimpanan Lokal (Client-Side)
Saat ini aplikasi berjalan **tanpa backend/database server**. Seluruh data dikelola melalui `src/context/StoreContext.jsx` menggunakan penyimpanan browser (`localStorage` dan `sessionStorage`) dengan data awal dari `src/data/seedData.js`:
- `localStorage` (`EROPA_SILVER_REACT_DATA_V2`): menyimpan katalog, transaksi/pesanan, antrean potong perhiasan, daftar staf kasir, dan isi keranjang.
- `localStorage` (`EROPA_SILVER_REACT_MEMBERS_V1`): menyimpan data member yang mendaftar baru.
- `sessionStorage` / `localStorage` (`EROPA_SILVER_REACT_SESSION_V1`): menyimpan sesi login aktif.

**Cara mereset data demo ke kondisi awal:** buka *Developer Tools* browser (`F12`) -> tab **Application** -> **Storage** -> hapus key di atas pada *Local Storage* & *Session Storage* (atau pilih *Clear site data*), lalu muat ulang halaman.

### Integrasi Database Produksi
Jika aplikasi ingin disinkronkan antar perangkat (misalnya antara HP Pelanggan dan komputer Kasir secara real-time), seluruh operasi CRUD sudah terpusat di `src/context/StoreContext.jsx`. Lapisan tersebut dapat dihubungkan ke **Supabase (PostgreSQL + Auth + Storage)** atau **REST API + MySQL** tanpa perlu merombak komponen tampilan React.
