import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Gem, Scissors, Search, ShieldCheck, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateCutPrice, formatGram, formatRupiah } from '../data/seedData';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import CartModal from '../components/CartModal';
import ReceiptModal from '../components/ReceiptModal';

export default function StorefrontPage() {
  const { data, summary, session, cartItemsCount, addToCart } = useStore();

  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [calcWeight, setCalcWeight] = useState('5.6');
  const [calcCutWeight, setCalcCutWeight] = useState('0');
  const [calcRate, setCalcRate] = useState('30');
  const [previewItem, setPreviewItem] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState(null);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.catalog.filter((item) => {
      const matchCat = activeCategory === 'ALL' || item.category === activeCategory;
      const matchQ =
        !q ||
        item.sku.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [data.catalog, activeCategory, searchQuery]);

  const calcResult = useMemo(
    () => calculateCutPrice(calcWeight, calcCutWeight, calcRate),
    [calcWeight, calcCutWeight, calcRate]
  );

  return (
    <div className="min-h-screen bg-[#0F0E14] text-[#F8F7FC]">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#2E2A40] bg-[#16151E]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/logo/logo_64x64.png"
              alt="Eropa Silver"
              className="h-11 w-11 rounded-xl bg-[#252233] p-1 object-contain"
            />
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-wider text-white">EROPA SILVER</span>
              <span className="text-[11px] font-medium text-[#CE93D8]">Perak Murni 925 &amp; Potong Rantai</span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#A7A0BA] md:flex">
            <a href="#koleksi" className="transition hover:text-[#E1BEE7]">Koleksi</a>
            <a href="#kalkulator" className="transition hover:text-[#E1BEE7]">Simulasi Harga</a>
            <a href="#ringkasan" className="transition hover:text-[#E1BEE7]">Daftar Kategori</a>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-[#2E2A40] bg-[#1D1B27] px-3.5 py-1.5 text-xs xl:flex">
              <span className="text-[#A7A0BA]">Tarif Perak Hari Ini</span>
              <strong className="text-[#E1BEE7]">Rp 30rb s.d. 35rb/gr</strong>
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#AB47BC]"
            >
              <ShoppingBag className="h-4 w-4 text-[#CE93D8]" />
              <span>Keranjang</span>
              <span className="rounded-full bg-[#8E24AA] px-2 py-0.5 text-[11px] font-bold">
                {cartItemsCount}
              </span>
            </button>

            {session ? (
              <Link
                to={session.dashboardPath || '/pelanggan'}
                className="purple-love-gradient rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:brightness-110"
              >
                Dashboard {session.name}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-4 py-2 text-xs font-semibold text-white transition hover:border-[#AB47BC]"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="purple-love-gradient rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:brightness-110"
                >
                  Daftar Member
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        className="relative overflow-hidden border-b border-[#2E2A40]"
        style={{
          background:
            'radial-gradient(circle at 78% 35%, rgba(106, 27, 154, 0.34) 0%, rgba(15, 14, 20, 0.98) 62%)',
        }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-8 lg:grid-cols-12 lg:py-20">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#AB47BC]/50 bg-[#6A1B9A]/25 px-4 py-1.5 text-xs font-bold tracking-wider text-[#E1BEE7] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Perak Murni 925 dan Layanan Potong Rantai</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Kilau Elegan Perhiasan Perak Siap Pakai Eropa Silver
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-[#A7A0BA] sm:text-base">
              Jelajahi 17 koleksi perhiasan perak siap pakai mulai dari Kalung, Gelang, Anting, Cincin,
              hingga Liontin dengan foto asli produk. Khusus Kalung dan Gelang model rantai dapat
              dipotong per gram jika kebesaran dan dihitung ulang harganya oleh kasir.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#koleksi"
                className="purple-love-gradient rounded-xl px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
              >
                Jelajahi Koleksi
              </a>
              <Link
                to={session ? session.dashboardPath : '/login'}
                className="inline-flex items-center gap-2 rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-6 py-3 text-sm font-semibold text-[#F8F7FC] transition hover:border-[#AB47BC]"
              >
                <Scissors className="h-4 w-4 text-[#CE93D8]" />
                <span>{session ? 'Buka Dashboard Akun' : 'Ajukan Potong Rantai'}</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
              <div className="rounded-2xl border border-[#2E2A40] bg-[#1D1B27]/90 p-3.5">
                <p className="text-lg font-extrabold text-[#E1BEE7]">{summary.totalModels} Model</p>
                <p className="text-xs text-[#A7A0BA]">5 Kategori Utama</p>
              </div>
              <div className="rounded-2xl border border-[#2E2A40] bg-[#1D1B27]/90 p-3.5">
                <p className="text-lg font-extrabold text-[#E1BEE7]">{formatGram(summary.totalWeight)}</p>
                <p className="text-xs text-[#A7A0BA]">Total Gramasi Katalog</p>
              </div>
              <div className="rounded-2xl border border-[#2E2A40] bg-[#1D1B27]/90 p-3.5">
                <p className="text-lg font-extrabold text-[#E1BEE7]">{formatRupiah(summary.totalValue)}</p>
                <p className="text-xs text-[#A7A0BA]">Nilai Aset Etalase</p>
              </div>
              <div className="rounded-2xl border border-[#2E2A40] bg-[#1D1B27]/90 p-3.5">
                <p className="text-lg font-extrabold text-[#E1BEE7]">Rp 30rb s.d. 35rb</p>
                <p className="text-xs text-[#A7A0BA]">Tarif Dasar per Gram</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="spotlight-glow-card flex flex-col items-center gap-5 rounded-3xl p-8 text-center">
              <div className="flex h-44 w-44 items-center justify-center rounded-3xl border border-[#2E2A40] bg-[#16151E] p-5 shadow-inner">
                <img
                  src="/images/logo/logo_256x256.png"
                  alt="Logo Berlian Eropa Silver"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <h2 className="text-lg font-extrabold tracking-widest text-[#E1BEE7] uppercase">
                  Berlian Eropa Silver
                </h2>
                <p className="text-xs leading-relaxed text-[#A7A0BA]">
                  Keaslian gramasi terjamin dengan hitung ulang transparan saat potong rantai
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-[#2E2A40] bg-[#252233] px-4 py-1.5 text-xs font-semibold text-[#CE93D8]">
                <ShieldCheck className="h-4 w-4" />
                <span>Daftar Harga Resmi: {data.referenceDate}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Katalog 5 Kategori */}
      <main className="mx-auto flex max-w-7xl flex-col gap-14 px-4 py-12 sm:px-8">
        <section id="koleksi" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Katalog Koleksi Perhiasan Perak</h2>
              <p className="mt-1 text-sm text-[#A7A0BA]">
                Produk berlabel Bisa Dipotong khusus Kalung dan Gelang model rantai dapat dikurangi beratnya per gram
              </p>
            </div>

            <div className="flex w-full items-center gap-2.5 rounded-full border border-[#2E2A40] bg-[#1D1B27] px-4 py-2.5 sm:w-80 focus-within:border-[#AB47BC]">
              <Search className="h-4 w-4 text-[#726B87]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari model atau kode SKU..."
                className="w-full bg-transparent text-sm text-white placeholder-[#726B87] outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveCategory('ALL')}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                activeCategory === 'ALL'
                  ? 'purple-love-gradient text-white shadow-md'
                  : 'border border-[#2E2A40] bg-[#1D1B27] text-[#A7A0BA] hover:text-white'
              }`}
            >
              Semua Koleksi ({data.catalog.length})
            </button>
            {summary.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  activeCategory === cat.id
                    ? 'purple-love-gradient text-white shadow-md'
                    : 'border border-[#2E2A40] bg-[#1D1B27] text-[#A7A0BA] hover:text-white'
                }`}
              >
                {cat.name} ({cat.modelCount})
              </button>
            ))}
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="rounded-2xl border border-[#2E2A40] bg-[#1D1B27] py-14 text-center">
              <Gem className="mx-auto h-10 w-10 text-[#726B87]" />
              <p className="mt-3 text-sm font-semibold text-white">Koleksi yang Anda cari tidak ditemukan</p>
              <p className="mt-1 text-xs text-[#A7A0BA]">Coba kata kunci lain atau pilih kategori Semua Koleksi.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCatalog.map((item) => (
                <ProductCard
                  key={item.sku}
                  item={item}
                  onAddCart={addToCart}
                  onPreview={setPreviewItem}
                />
              ))}
            </div>
          )}
        </section>

        {/* Kalkulator Estimasi Harga & Simulasi Potong Rantai */}
        <section id="kalkulator" className="spotlight-glow-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2E2A40] pb-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6A1B9A]/35 text-[#E1BEE7]">
                <Calculator className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-xl font-bold text-white">Kalkulator Harga Gramasi dan Potong Rantai</h2>
                <p className="text-xs text-[#A7A0BA]">
                  Simulasikan harga perhiasan atau hitung ulang harga setelah memotong rantai yang kebesaran
                </p>
              </div>
            </div>
            <span className="rounded-full border border-[#AB47BC]/50 bg-[#6A1B9A]/25 px-3.5 py-1 text-xs font-bold text-[#E1BEE7]">
              Simulasi Langsung
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pubCalcWeight" className="text-xs font-semibold text-[#CE93D8]">
                Berat Awal (gr)
              </label>
              <input
                id="pubCalcWeight"
                type="number"
                step="0.1"
                min="0.5"
                value={calcWeight}
                onChange={(e) => setCalcWeight(e.target.value)}
                className="rounded-xl border border-[#2E2A40] bg-[#16151E] px-4 py-3 text-sm font-semibold text-white outline-none focus:border-[#AB47BC]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pubCalcCut" className="text-xs font-semibold text-[#CE93D8]">
                Dipotong Rantai (gr)
              </label>
              <input
                id="pubCalcCut"
                type="number"
                step="0.1"
                min="0"
                max={calcResult.maxAllowedCut}
                value={calcCutWeight}
                onChange={(e) => setCalcCutWeight(e.target.value)}
                className="rounded-xl border border-[#2E2A40] bg-[#16151E] px-4 py-3 text-sm font-semibold text-white outline-none focus:border-[#AB47BC]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pubCalcRate" className="text-xs font-semibold text-[#CE93D8]">
                Tarif per Gram
              </label>
              <select
                id="pubCalcRate"
                value={calcRate}
                onChange={(e) => setCalcRate(e.target.value)}
                className="rounded-xl border border-[#2E2A40] bg-[#16151E] px-4 py-3 text-sm font-semibold text-white outline-none focus:border-[#AB47BC]"
              >
                <option value="30">Reguler Rp 30.000/gr</option>
                <option value="35">Premium Rp 35.000/gr</option>
              </select>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#2E2A40] bg-[#16151E] p-4">
              <div>
                <p className="text-xs font-semibold text-[#A7A0BA]">
                  Berat Akhir: {formatGram(calcResult.finalWeight)}
                </p>
                {calcResult.cutWeight > 0 && (
                  <p className="text-[11px] text-[#34D399]">
                    Potong {formatGram(calcResult.cutWeight)} (Awal {formatRupiah(calcResult.initialPrice)})
                  </p>
                )}
              </div>
              <p className="mt-1 text-2xl font-extrabold text-[#E1BEE7]">
                {formatRupiah(calcResult.finalPrice)}
              </p>
            </div>
          </div>
        </section>

        {/* Ikhtisar 5 Kategori */}
        <section id="ringkasan" className="rounded-3xl border border-[#2E2A40] bg-[#16151E] p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">Ikhtisar Koleksi Per Kategori</h2>
              <p className="text-xs text-[#A7A0BA]">
                Rekapitulasi ketersediaan model, total gramasi, dan nilai katalog Eropa Silver
              </p>
            </div>
            <Link
              to={session ? session.dashboardPath : '/login'}
              className="purple-love-gradient rounded-xl px-4 py-2 text-xs font-bold text-white transition hover:brightness-110"
            >
              {session ? 'Kelola di Dashboard' : 'Masuk untuk Memesan'}
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#2E2A40] text-xs font-bold text-[#A7A0BA] uppercase">
                  <th className="py-3 pr-4">Kategori</th>
                  <th className="px-4 py-3 text-center">Jumlah Model</th>
                  <th className="px-4 py-3 text-center">Total Berat</th>
                  <th className="py-3 pl-4 text-right">Total Nilai Koleksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E2A40]/70">
                {summary.categories.map((cat, idx) => (
                  <tr key={cat.id} className="transition hover:bg-[#1D1B27]">
                    <td className="py-3.5 pr-4">
                      <p className="font-bold text-white">
                        {idx + 1}. {cat.name}
                      </p>
                      <p className="text-xs text-[#A7A0BA]">{cat.desc}</p>
                    </td>
                    <td className="px-4 py-3.5 text-center font-semibold text-[#D4D7DF]">
                      {cat.modelCount} Model
                    </td>
                    <td className="px-4 py-3.5 text-center font-semibold text-[#D4D7DF]">
                      {formatGram(cat.totalWeight)}
                    </td>
                    <td className="py-3.5 pl-4 text-right font-bold text-[#E1BEE7]">
                      {formatRupiah(cat.totalValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#AB47BC]/50 bg-[#1D1B27]">
                  <td className="rounded-l-xl px-3 py-3.5 font-extrabold text-white">
                    TOTAL KOLEKSI EROPA SILVER
                  </td>
                  <td className="px-4 py-3.5 text-center font-extrabold text-white">
                    {summary.totalModels} Model
                  </td>
                  <td className="px-4 py-3.5 text-center font-extrabold text-white">
                    {formatGram(summary.totalWeight)}
                  </td>
                  <td className="rounded-r-xl px-3 py-3.5 text-right font-extrabold text-[#E1BEE7]">
                    {formatRupiah(summary.totalValue)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#2E2A40] bg-[#13121A] py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#A7A0BA] sm:px-8">
          <div className="flex items-center gap-3">
            <img src="/images/logo/logo_48x48.png" alt="Eropa Silver" className="h-8 w-8 object-contain" />
            <div>
              <p className="font-bold text-white">Toko Eropa Silver</p>
              <p>Butik Perhiasan Perak Murni 925 dan Layanan Potong Rantai</p>
            </div>
          </div>
          <p>Hak Cipta 2026 Toko Eropa Silver</p>
        </div>
      </footer>

      <ProductDetailModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onAddCart={addToCart}
      />
      <CartModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onOrderCreated={(ord) => setReceiptOrder(ord)}
      />
      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </div>
  );
}
