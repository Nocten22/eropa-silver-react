# Design Document: Perbaikan Operasional & Alur Bisnis Eropa Silver

**Tanggal:** 2026-12-27  
**Proyek:** `eropa-silver-react`  
**Status:** Draft (Menunggu Review & Persetujuan)

---

## 1. Tujuan & Latar Belakang (Intent & Why)

Aplikasi web **Toko Eropa Silver** sudah memiliki pondasi yang baik: etalase 17 SKU perak 925, kalkulator potong rantai, dashboard terpisah untuk Pelanggan, Kasir, dan Owner, serta dokumen cetak/ekspor daftar harga. Namun, masih ada tiga celah operasional utama yang membuat alur bisnis belum utuh dan masih terasa seperti prototipe statis:

1. **Alur Potong Rantai & Pembayaran terputus:** checkout dengan potong rantai tidak otomatis membuat antrean potong di Kasir, dan pengajuan potong mandiri tidak memiliki nota/tagihan pembayaran.
2. **Laporan & Metrik Owner terbatas pada katalog:** belum ada laporan penjualan/omzet per periode, dan metrik *"Kategori Terlaris"* masih menghitung nilai stok katalog alih-alih penjualan aktual.
3. **Kesenjangan operasional harian & kualitas kode:** belum ada transaksi kasir *walk-in* (POS), tambah/ubah SKU belum mendukung unggah foto produk, tanggal masih *hardcoded* (`2026-11-06` / `Nov 2026`), dan belum ada *automated test*.

Perbaikan ini bertujuan menutup ketiga celah tersebut secara utuh di atas arsitektur *client-side* (`localStorage`) yang sudah berjalan.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
- **Menyatukan alur Potong Rantai ↔ Pembayaran (Opsi 1 — Bayar Setelah Hitung Ulang):**
  - Setiap pesanan yang menyertakan potong rantai (baik dari Keranjang maupun dari tab *Potong Perhiasan*) menghasilkan **nota (`order`)** dan **tiket potong (`potongOrder`)** yang saling terhubung melalui `invoiceNo`.
  - Nota yang memiliki item potong dimulai dengan status **`Menunggu Hitung Ulang`** (pelanggan belum bisa mengunggah bukti bayar).
  - Setelah kasir memasukkan berat potongan aktual dan menekan **Hitung Ulang**, berat akhir & harga pada nota ikut diperbarui otomatis. Ketika semua item potong pada nota tersebut sudah dihitung ulang, status nota otomatis berubah menjadi **`Menunggu Bayar`** agar pelanggan bisa membayar nominal pasti.
- **Menghadirkan Laporan Penjualan & Metrik Aktual untuk Owner:**
  - Memperbaiki kartu *"Kategori Terlaris"* agar dihitung dari transaksi penjualan berstatus `Selesai` (berdasarkan total omzet terjual, *tie-break* total berat terjual).
  - Menambahkan fitur **Laporan Penjualan & Omzet** dengan filter rentang tanggal, ringkasan KPI periode, rincian penjualan per kategori, tabel transaksi, serta ekspor **Excel (`.xls`)** dan **Cetak/Simpan PDF** (`/laporan-penjualan`).
- **Melengkapi Detail Operasional & Pengujian Otomatis:**
  - Menambahkan tab **Kasir POS (Walk-in)** di `KasirDashboard` untuk transaksi langsung pembeli di toko (tanpa akun pelanggan, mendukung potong rantai langsung di tempat, langsung berstatus `Selesai`, mengurangi stok, dan membuka `ReceiptModal`).
  - Menambahkan fitur **unggah foto produk** (terkompresi otomatis sebelum disimpan) pada form tambah/edit SKU di `KasirDashboard`.
  - Mengganti seluruh tanggal *hardcoded* dengan **tanggal lokal dinamis** (hari ini & bulan berjalan).
  - Menambahkan **Vitest** untuk menguji seluruh logika bisnis inti secara otomatis.

### Non-Goals
- Integrasi backend, database server (Supabase/MySQL), autentikasi berbasis server, atau sinkronisasi *real-time* antar perangkat (secara eksplisit tidak dipilih pada tahap ini).
- Pembuatan perhiasan custom dari nol, jasa ukir, atau pembayaran cicilan (bertentangan dengan aturan bisnis Toko Eropa Silver).
- Pengujian E2E browser penuh (Playwright/Cypress); cakupan pengujian difokuskan pada *unit & integration logic tests* dengan Vitest.

### Anti-Goals
- Merusak data pengguna yang sudah tersimpan di `localStorage` (`EROPA_SILVER_REACT_DATA_V2`); data lama harus dinormalisasi dengan aman saat dimuat.
- Menyimpan gambar mentah berukuran besar ke `localStorage` hingga memicu `QuotaExceededError` dan menggagalkan penyimpanan transaksi.
- Mengubah identitas visual *Purple Love* dan *Dark Obsidian Bento* yang sudah konsisten di seluruh aplikasi.

---

## 3. Batasan & Aturan Bisnis (Constraints)

- **Stack:** React 19, Vite 6, Tailwind CSS 4, React Router 7, Lucide React, JavaScript ESM (tetap JS, tidak migrasi ke TypeScript).
- **Penyimpanan:** Client-side `localStorage` & `sessionStorage` melalui `StoreContext.jsx`.
- **Rumus Harga & Potong Rantai (tetap):**
  - Harga = `Math.round(beratAkhir * tarifPerGram) * 1000` (tarif Rp 30.000/gr atau Rp 35.000/gr).
  - Berat akhir minimal setelah pemotongan = `0,5 gr`.
  - Hanya kategori `KALUNG` dan `GELANG` dengan `bisaDipotong: true` yang dapat dipotong.
- **Bahasa UI:** Bahasa Indonesia.

---

## 4. Pendekatan yang Dipertimbangkan (Approaches)

### Pendekatan A — Pisahkan Logika Bisnis ke `src/utils/` + `StoreContext` + Vitest *(Dipilih)*
- Memisahkan fungsi murni (kalkulasi & sinkronisasi nota ↔ potong, builder transaksi POS *walk-in*, agregasi laporan penjualan & kategori terlaris, utilitas tanggal lokal, dan kompresi foto berbasis Canvas) ke modul terpisah di `src/utils/`.
- `StoreContext.jsx` menjadi lapisan orkestrasi state dan persistensi `localStorage` yang memanggil fungsi-fungsi murni tersebut.
- **Trade-off:** Membutuhkan refactor ringan dari `StoreContext.jsx`, tetapi menjaga ukuran file tetap terkendali, menghindari duplikasi logika di UI, dan membuat pengujian Vitest cepat serta deterministik.

### Pendekatan B — Tambah Langsung di `StoreContext.jsx` & Komponen Halaman *(Ditolak)*
- Menulis seluruh logika baru langsung di dalam `StoreContext.jsx` (~700 baris saat ini) dan file halaman JSX.
- **Trade-off:** Lebih sedikit file baru, tetapi `StoreContext.jsx` akan membengkak melewati 1.000 baris dan menyulitkan penulisan unit test tanpa mock React yang rumit.

**Alasan Pemilihan:** Pengguna memilih **Pendekatan A** agar alur bisnis lintas peran (Pelanggan, Kasir, Owner) teruji otomatis dan mudah dirawat.

---

## 5. Rancangan Detail (The How)

### 5.1. Alur Terpadu Potong Rantai & Pembayaran (`src/utils/orderUtils.js`)

1. **Struktur Data Tambahan (Backward-Compatible):**
   - Pada `order`:
     - `status`: `'Menunggu Hitung Ulang'` | `'Menunggu Bayar'` | `'Menunggu Verifikasi'` | `'Selesai'`
     - `channel`: `'online'` (default untuk data lama) | `'walk-in'`
     - Pada tiap item di `order.items`: tambahkan `itemKey` (atau identifikasi unik per baris, misal `${sku}_${idx}`) dan `recalculated` (`boolean`, `true` jika tidak dipotong atau sudah dihitung ulang kasir).
   - Pada `potongOrder`:
     - `invoiceNo`: string nomor nota yang terhubung (misal `'#INV-2612-01'`).
     - `itemIndex`: indeks baris item pada `order.items` yang terhubung.
     - `recalculated`: `boolean` (`false` saat baru diajukan, `true` setelah kasir klik *Hitung Ulang*).
2. **Checkout dari Keranjang (`CartModal` → `checkout`):**
   - Jika tidak ada item dengan `cutWeight > 0`: buat `order` dengan status `'Menunggu Bayar'` seperti biasa.
   - Jika ada minimal satu item dengan `cutWeight > 0`:
     - Buat `order` dengan status `'Menunggu Hitung Ulang'`, kurangi stok SKU.
     - Untuk setiap item yang memiliki `cutWeight > 0`, buat satu tiket di `potongOrders` dengan `invoiceNo` merujuk ke nota tersebut, `stageIndex: 0` (`Diajukan Potong`), dan `recalculated: false`.
     - Catatan: jika sebuah item potong memiliki `qty > 1`, `potongOrder` menyimpan `qty` tersebut dan saat `Hitung Ulang` diterapkan, harga per unit diperbarui sehingga subtotal = `finalPrice * qty`.
3. **Pengajuan dari Tab *Potong Perhiasan* (`PelangganDashboard` → `createPotongOrder`):**
   - Validasi stok SKU (`stock >= 1`); jika stok habis, tolak dengan notifikasi peringatan.
   - Buat `order` baru berstatus `'Menunggu Hitung Ulang'` berisi 1 item SKU tersebut (dengan estimasi `cutWeight`, `finalWeight`, `finalPrice`), kurangi stok sebesar 1, dan buat `potongOrder` yang terhubung ke `invoiceNo` nota tersebut.
   - Dengan demikian, pengajuan potong langsung muncul di riwayat transaksi pelanggan sekaligus antrean kasir.
4. **Hitung Ulang oleh Kasir (`KasirDashboard` → `recalculatePotongOrder`):**
   - Validasi sisa berat akhir minimal `0,5 gr`.
   - Perbarui `potongOrder`: `cutWeight`, `finalWeight`, `finalPrice`, `stageIndex = Math.max(po.stageIndex, 2)` (`Harga Dihitung Ulang`), `recalculated = true`.
   - Jika `potongOrder` memiliki `invoiceNo` yang cocok dengan suatu `order`:
     - Perbarui item yang sesuai di `order.items` (`cutWeight`, `weight = finalWeight`, `price = finalPrice`, `recalculated = true`).
     - Hitung ulang `order.totalWeight` dan `order.totalAmount` dari seluruh `order.items`.
     - Periksa apakah semua item potong di `order` tersebut sudah `recalculated === true`. Jika ya dan status nota masih `'Menunggu Hitung Ulang'`, ubah otomatis menjadi **`'Menunggu Bayar'`**.
5. **Tampilan di Dashboard Pelanggan & Kasir:**
   - Di `PelangganDashboard`, nota berstatus `'Menunggu Hitung Ulang'` menampilkan badge khusus (misal ungu/biru lembut) dan teks status *"Menunggu kasir hitung ulang"* — tombol **Bayar** dinonaktifkan/disembunyikan sampai status berubah menjadi `'Menunggu Bayar'`.
   - Di `KasirDashboard`, tabel antrean potong menampilkan badge `invoiceNo` yang terhubung; tabel verifikasi pembayaran menampilkan status `'Menunggu Hitung Ulang'` secara jelas (tombol *Setujui* hanya muncul untuk status `'Menunggu Bayar'` / `'Menunggu Verifikasi'`).
6. **Normalisasi & Seed Data:**
   - Perbarui `INITIAL_ORDERS` dan `INITIAL_POTONG_ORDERS` di `seedData.js` agar relasi `invoiceNo` dan `recalculated` konsisten.
   - Tambahkan fungsi normalisasi saat memuat `localStorage` agar data lama tetap bisa dibuka tanpa error.

### 5.2. Laporan Penjualan & Metrik Aktual Owner (`src/utils/reportUtils.js` & `/laporan-penjualan`)

1. **Perbaikan *"Kategori Terlaris"* di `OwnerDashboard`:**
   - Dihitung dari `orders` yang berstatus `'Selesai'`.
   - Agregasi per `item.category`: `qtySold`, `totalWeightSold`, `totalRevenue`.
   - Urutkan berdasarkan `totalRevenue` tertinggi (tie-break `totalWeightSold`).
   - Tampilkan nama kategori, total berat terjual, dan total omzet aktual (jika belum ada transaksi selesai, tampilkan `"Belum ada"`).
2. **Laporan Penjualan & Omzet:**
   - Tambahkan tab/bagian **Laporan Penjualan** di `OwnerDashboard` (atau gabungkan secara rapi di menu *Laporan* dengan sub-tab *Daftar Harga & Stok* dan *Laporan Penjualan & Omzet*):
     - Filter rentang tanggal (`startDate` s.d. `endDate`) + tombol cepat (*Bulan Ini*, *30 Hari Terakhir*, *Semua Data*).
     - Filter kanal transaksi opsional (`Semua`, `Online`, `Walk-in`).
     - 4 kartu ringkasan: **Omzet Lunas**, **Transaksi Selesai**, **Total Gramasi Terjual**, **Rata-rata per Nota**.
     - Breakdown penjualan per kategori (tabel + progress bar proporsi omzet).
     - Tabel daftar transaksi selesai pada periode terpilih dengan tombol lihat `ReceiptModal`.
     - Tombol **Cetak / Simpan PDF** menuju rute baru `/laporan-penjualan?start=...&end=...&channel=...` (dilindungi `RequireRole` untuk `['owner', 'kasir']`) dan tombol **Unduh Excel (`.xls`)** khusus laporan penjualan.

### 5.3. Detail Operasional & Pengujian (`KasirDashboard`, `imageUtils.js`, `dateUtils.js`, Vitest)

1. **Mode Kasir POS (Walk-in) di `KasirDashboard`:**
   - Tambah menu navigasi baru di sidebar Kasir: **Kasir POS (Walk-in)**.
   - Panel kiri: daftar/pencarian produk katalog yang stoknya `> 0`, klik untuk menambah ke keranjang POS lokal.
   - Panel kanan: keranjang POS dengan kontrol qty (dibatasi stok), input langsung **Potong Rantai (gr)** untuk item `bisaDipotong` (langsung menghitung berat akhir & harga final), input nama pembeli (default `'Pelanggan Walk-in'`), pilih metode bayar (`Tunai`, `QRIS Eropa Silver`, `Transfer BCA`, `Transfer Mandiri`, `Transfer BRI`), dan tombol **Selesaikan & Cetak Nota**.
   - Saat diselesaikan: panggil `createWalkInOrder` di `StoreContext` → membuat `order` berstatus `'Selesai'` dengan `channel: 'walk-in'` dan `date: getTodayIsoDate()`, mengurangi stok katalog, mengosongkan keranjang POS, dan langsung membuka `ReceiptModal`.
2. **Upload Foto Produk SKU (`src/utils/imageUtils.js`):**
   - Di form *Kalkulator Cepat Gramasi / Editor SKU* pada `KasirDashboard`, tambahkan input unggah foto (`accept="image/*"`), pratinjau thumbnail saat ini, dan tombol *Reset Foto Default*.
   - Helper `compressImageFile(file, { maxSize = 600, quality = 0.75 })` menggunakan `FileReader` + HTML5 `Canvas` untuk mengubah gambar menjadi Data URL JPEG terkompresi agar aman terhadap batas kapasitas `localStorage`.
   - `StoreContext` menangkap potensi `QuotaExceededError` saat `localStorage.setItem` dan menampilkan notifikasi toast peringatan agar aplikasi tidak gagal diam-diam.
3. **Tanggal Lokal Dinamis (`src/utils/dateUtils.js` & `src/data/seedData.js`):**
   - Sediakan fungsi murni:
     - `getTodayIsoDate(date = new Date())` → `'YYYY-MM-DD'` berdasarkan zona waktu lokal (bukan UTC).
     - `formatMonthYearId(date = new Date())` → misal `'Des 2026'`.
     - `getMonthRangeIso(date = new Date())` → `{ start, end }` untuk filter default *Bulan Ini*.
     - `shiftIsoDate(baseDate, offsetDays)` → menghasilkan tanggal ISO relatif terhadap hari ini.
   - Ganti seluruh teks *hardcoded* `'Nov 2026'` dan `'2026-11-06'` di `BentoShell.jsx`, `PelangganDashboard.jsx`, `OwnerDashboard.jsx`, `LaporanHargaPage.jsx`, dan `StoreContext.jsx` agar memakai utilitas ini.
   - **Keputusan Desain (Call):** Tanggal pada `INITIAL_ORDERS` dan `INITIAL_POTONG_ORDERS` di `seedData.js` dibuat relatif terhadap tanggal hari ini (melalui fungsi factory `createInitialOrders(baseDate)` dan `createInitialPotongOrders(baseDate)` sambil tetap mengekspor `INITIAL_ORDERS` & `INITIAL_POTONG_ORDERS` untuk kompatibilitas) agar saat filter default *"Bulan Ini"* atau *"30 Hari Terakhir"* dibuka kapan pun, Laporan Penjualan langsung berisi data demo yang realistis dan tidak kosong.
4. **Automated Tests (Vitest):**
   - Pasang `vitest` di `devDependencies` dan tambahkan script `"test": "vitest run"` serta `"test:watch": "vitest"` di `package.json`.
   - Buat suite pengujian di `src/utils/__tests__/` mencakup:
     - Kalkulasi harga & batas potongan minimal `0,5 gr`.
     - Alur checkout dengan potong rantai (`Menunggu Hitung Ulang` + pembuatan `potongOrders`), hitung ulang kasir parsial vs penuh (transisi ke `Menunggu Bayar` & pembaruan `totalAmount`).
     - Pengajuan potong mandiri (pembuatan nota terhubung + pengurangan stok + penolakan saat stok habis).
     - Transaksi kasir *walk-in* POS (pengurangan stok, status `Selesai`, pemotongan langsung).
     - Agregasi laporan penjualan, filter rentang tanggal, dan perhitungan *"Kategori Terlaris"* aktual.
     - Utilitas tanggal lokal.

---

## 6. Yang Diserahkan ke Builder (Left to the Builder)

- Penamaan exact CSS class, tata letak responsif minor, dan ikon Lucide untuk tab POS serta Laporan Penjualan (selama konsisten dengan tema *Dark Obsidian Bento* dan palet *Purple Love*).
- Penempatan dan penamaan file test individual di bawah `src/utils/__tests__/`.
- Format detail tata letak cetak (`@media print`) untuk `/laporan-penjualan` agar selaras dengan `LaporanHargaPage.jsx`.
- Pesan toast spesifik dan *empty states* untuk kondisi tidak ada data penjualan atau keranjang POS kosong.
