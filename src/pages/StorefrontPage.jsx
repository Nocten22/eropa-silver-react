import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Gem, Scissors, Search, ShoppingBag } from 'lucide-react';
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
  const [calcCutWeight, setCalcCutWeight] = useState('0.6');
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

  const featuredPrimary = useMemo(
    () => data.catalog.find((i) => i.sku === 'KLG-01') || data.catalog[0],
    [data.catalog]
  );
  const featuredSecondary = useMemo(
    () => [
      data.catalog.find((i) => i.sku === 'GLG-01') || data.catalog[1],
      data.catalog.find((i) => i.sku === 'CNC-01') || data.catalog[2],
    ].filter(Boolean),
    [data.catalog]
  );

  const calcResult = useMemo(
    () => calculateCutPrice(calcWeight, calcCutWeight, calcRate),
    [calcWeight, calcCutWeight, calcRate]
  );

  const categoryGuide = useMemo(() => {
    return summary.categories.map((cat) => {
      const prices = cat.items.map((i) => Number(i.price || 0)).filter((p) => p > 0);
      const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
      const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
      const cuttableCount = cat.items.filter((i) => i.bisaDipotong).length;
      return {
        ...cat,
        minPrice,
        maxPrice,
        cuttableCount,
      };
    });
  }, [summary.categories]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1821]">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E8E2D9] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/logo/logo_64x64.png"
              alt="Eropa Silver"
              className="h-10 w-10 rounded-xl border border-[#E8E2D9] bg-white p-1 object-contain"
            />
            <div className="flex flex-col">
              <span className="font-serif text-lg font-bold tracking-wider text-[#1C1821]">
                EROPA SILVER
              </span>
              <span className="text-[11px] font-medium text-[#6E657A]">
                Perhiasan Perak &amp; Potong Rantai
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#5B5366] md:flex">
            <a href="#koleksi" className="transition hover:text-[#4A1259]">
              Koleksi
            </a>
            <a href="#kalkulator" className="transition hover:text-[#4A1259]">
              Simulasi Potong
            </a>
            <a href="#panduan" className="transition hover:text-[#4A1259]">
              Panduan Harga
            </a>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-[#DFD8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1821] transition hover:border-[#4A1259]"
            >
              <ShoppingBag className="h-4 w-4 text-[#4A1259]" />
              <span>Keranjang</span>
              <span className="rounded-full bg-[#4A1259] px-2 py-0.5 text-[11px] font-bold text-white">
                {cartItemsCount}
              </span>
            </button>

            {session ? (
              <Link
                to={session.dashboardPath || '/pelanggan'}
                className="rounded-xl bg-[#4A1259] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3A0D47]"
              >
                Dashboard {session.name}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-[#DFD8CE] bg-white px-4 py-2 text-xs font-semibold text-[#1C1821] transition hover:border-[#4A1259]"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-[#4A1259] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3A0D47]"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Editorial Hero Section */}
      <section className="border-b border-[#E8E2D9] bg-[#F4F0EA]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-8 lg:grid-cols-12 lg:py-16">
          <div className="flex flex-col gap-6 lg:col-span-6">
            <p className="text-xs font-bold tracking-[0.18em] text-[#4A1259] uppercase">
              Toko Perhiasan Perak Eropa Silver
            </p>

            <h1 className="font-serif text-4xl font-semibold leading-[1.12] text-[#1C1821] sm:text-5xl lg:text-[54px]">
              Perhiasan perak siap pakai, bisa potong rantai pas ukuran Anda.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#5B5366] sm:text-base">
              Pilih dari {summary.totalModels} koleksi kalung, gelang, anting, cincin, dan liontin
              dengan tarif resmi Rp 30.000 hingga Rp 35.000 per gram. Khusus model rantai, kasir
              memotong dan menimbang ulang berat akhir sebelum Anda membayar.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#koleksi"
                className="inline-flex items-center gap-2 rounded-xl bg-[#4A1259] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3A0D47]"
              >
                <span>Lihat Koleksi</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to={session ? session.dashboardPath : '/login'}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D8CFC3] bg-white px-6 py-3 text-sm font-semibold text-[#1C1821] transition hover:border-[#4A1259]"
              >
                <Scissors className="h-4 w-4 text-[#4A1259]" />
                <span>{session ? 'Buka Dashboard' : 'Ajukan Potong Rantai'}</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[#E2DAD0] pt-6">
              <div>
                <p className="text-base font-extrabold text-[#1C1821] sm:text-lg">Rp 30rb–35rb</p>
                <p className="text-xs text-[#6E657A]">Tarif per gram perak</p>
              </div>
              <div>
                <p className="text-base font-extrabold text-[#1C1821] sm:text-lg">Potong Rantai</p>
                <p className="text-xs text-[#6E657A]">Bayar sesuai berat akhir</p>
              </div>
              <div>
                <p className="text-base font-extrabold text-[#1C1821] sm:text-lg">
                  {summary.totalModels} Model
                </p>
                <p className="text-xs text-[#6E657A]">Siap pakai, foto asli</p>
              </div>
            </div>
          </div>

          {/* Real Jewelry Photo Collage */}
          <div className="grid grid-cols-12 gap-3.5 lg:col-span-6">
            {featuredPrimary && (
              <button
                type="button"
                onClick={() => setPreviewItem(featuredPrimary)}
                className="group relative col-span-7 overflow-hidden rounded-2xl border border-[#E4DDD3] bg-white text-left shadow-sm"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#EAE4DC]">
                  <img
                    src={featuredPrimary.photo}
                    alt={featuredPrimary.model}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-3.5">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-[#7A7185] uppercase">
                      {featuredPrimary.sku} · Bisa Dipotong
                    </p>
                    <p className="text-sm font-bold text-[#1C1821]">{featuredPrimary.model}</p>
                  </div>
                  <span className="text-sm font-extrabold text-[#4A1259]">
                    {formatRupiah(featuredPrimary.price)}
                  </span>
                </div>
              </button>
            )}

            <div className="col-span-5 flex flex-col gap-3.5">
              {featuredSecondary.map((item) => (
                <button
                  key={item.sku}
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#E4DDD3] bg-white text-left shadow-sm"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE4DC]">
                    <img
                      src={item.photo}
                      alt={item.model}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-3">
                    <p className="truncate text-xs font-bold text-[#1C1821]">{item.model}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#4A1259]">
                      {formatRupiah(item.price)}{' '}
                      <span className="font-normal text-[#7A7185]">· {formatGram(item.weight)}</span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Storefront Content */}
      <main className="mx-auto flex max-w-7xl flex-col gap-16 px-4 py-14 sm:px-8">
        {/* Katalog 5 Kategori */}
        <section id="koleksi" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl font-semibold text-[#1C1821]">
                Koleksi Perhiasan Perak
              </h2>
              <p className="mt-1 text-sm text-[#645D6E]">
                Klik foto untuk melihat detail berat dan ketersediaan layanan potong rantai.
              </p>
            </div>

            <div className="flex w-full items-center gap-2.5 rounded-xl border border-[#DFD8CE] bg-white px-3.5 py-2.5 sm:w-72 focus-within:border-[#4A1259]">
              <Search className="h-4 w-4 text-[#8C8398]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari model atau kode SKU..."
                className="w-full bg-transparent text-sm text-[#1C1821] placeholder-[#948CA0] outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-b border-[#E8E2D9] pb-4">
            <button
              type="button"
              onClick={() => setActiveCategory('ALL')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeCategory === 'ALL'
                  ? 'bg-[#1C1821] text-white'
                  : 'border border-[#DFD8CE] bg-white text-[#5B5366] hover:border-[#1C1821] hover:text-[#1C1821]'
              }`}
            >
              Semua ({data.catalog.length})
            </button>
            {summary.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat.id
                    ? 'bg-[#1C1821] text-white'
                    : 'border border-[#DFD8CE] bg-white text-[#5B5366] hover:border-[#1C1821] hover:text-[#1C1821]'
                }`}
              >
                {cat.name} ({cat.modelCount})
              </button>
            ))}
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="rounded-2xl border border-[#E8E2D9] bg-white py-14 text-center">
              <Gem className="mx-auto h-9 w-9 text-[#9C92A8]" />
              <p className="mt-3 text-sm font-semibold text-[#1C1821]">
                Koleksi yang dicari tidak ditemukan
              </p>
              <p className="mt-1 text-xs text-[#6E657A]">
                Gunakan kata kunci lain atau pilih kategori Semua.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCatalog.map((item) => (
                <ProductCard
                  key={item.sku}
                  item={item}
                  variant="light"
                  onAddCart={addToCart}
                  onPreview={setPreviewItem}
                />
              ))}
            </div>
          )}
        </section>

        {/* Simulasi Harga & Potong Rantai */}
        <section
          id="kalkulator"
          className="rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFEAE2] pb-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4ECF7] text-[#4A1259]">
                <Calculator className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1C1821]">
                  Simulasi Harga &amp; Potong Rantai
                </h2>
                <p className="mt-0.5 text-xs text-[#645D6E]">
                  Hitung perkiraan harga setelah mengurangi berat rantai (sisa berat minimal 0,5 gr).
                </p>
              </div>
            </div>
            <span className="rounded-full border border-[#E8E2D9] bg-[#FAF8F5] px-3 py-1 text-xs font-medium text-[#5B5366]">
              Tarif resmi: {data.referenceDate}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pubCalcWeight" className="text-xs font-semibold text-[#4A4354]">
                Berat Awal (gr)
              </label>
              <input
                id="pubCalcWeight"
                type="number"
                step="0.1"
                min="0.5"
                value={calcWeight}
                onChange={(e) => setCalcWeight(e.target.value)}
                className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-semibold text-[#1C1821] outline-none focus:border-[#4A1259] focus:bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pubCalcCut" className="text-xs font-semibold text-[#4A4354]">
                Potong Rantai (gr)
              </label>
              <input
                id="pubCalcCut"
                type="number"
                step="0.1"
                min="0"
                max={calcResult.maxAllowedCut}
                value={calcCutWeight}
                onChange={(e) => setCalcCutWeight(e.target.value)}
                className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-semibold text-[#1C1821] outline-none focus:border-[#4A1259] focus:bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pubCalcRate" className="text-xs font-semibold text-[#4A4354]">
                Tarif per Gram
              </label>
              <select
                id="pubCalcRate"
                value={calcRate}
                onChange={(e) => setCalcRate(e.target.value)}
                className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-semibold text-[#1C1821] outline-none focus:border-[#4A1259] focus:bg-white"
              >
                <option value="30">Reguler — Rp 30.000/gr</option>
                <option value="35">Permata — Rp 35.000/gr</option>
              </select>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#E5D7EC] bg-[#FAF6FC] p-4">
              <div>
                <p className="text-xs font-medium text-[#5B5366]">
                  Berat Akhir: <strong className="text-[#1C1821]">{formatGram(calcResult.finalWeight)}</strong>
                </p>
                {calcResult.cutWeight > 0 && (
                  <p className="mt-0.5 text-[11px] text-emerald-700">
                    Potong {formatGram(calcResult.cutWeight)} (harga awal {formatRupiah(calcResult.initialPrice)})
                  </p>
                )}
              </div>
              <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#4A1259]">
                {formatRupiah(calcResult.finalPrice)}
              </p>
            </div>
          </div>
        </section>

        {/* Panduan Kategori & Rentang Harga untuk Pelanggan */}
        <section id="panduan" className="rounded-2xl border border-[#E8E2D9] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1C1821]">
                Panduan Kategori &amp; Rentang Harga
              </h2>
              <p className="mt-1 text-xs text-[#645D6E]">
                Ringkasan kategori yang tersedia di etalase beserta dukungan layanan potong rantai.
              </p>
            </div>
            <Link
              to={session ? session.dashboardPath : '/login'}
              className="rounded-xl bg-[#1C1821] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4A1259]"
            >
              {session ? 'Buka Dashboard Akun' : 'Masuk untuk Memesan'}
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D9] text-xs font-bold text-[#6E657A] uppercase">
                  <th className="py-3 pr-4">Kategori</th>
                  <th className="px-4 py-3 text-center">Pilihan Model</th>
                  <th className="px-4 py-3">Layanan Potong</th>
                  <th className="py-3 pl-4 text-right">Rentang Harga</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {categoryGuide.map((cat) => (
                  <tr key={cat.id} className="transition hover:bg-[#FAF8F5]">
                    <td className="py-3.5 pr-4">
                      <p className="font-bold text-[#1C1821]">{cat.name}</p>
                      <p className="text-xs text-[#6E657A]">{cat.desc}</p>
                    </td>
                    <td className="px-4 py-3.5 text-center font-semibold text-[#4A4354]">
                      {cat.modelCount} model
                    </td>
                    <td className="px-4 py-3.5">
                      {cat.cuttableCount > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F4ECF7] px-2.5 py-1 text-xs font-semibold text-[#4A1259]">
                          <Scissors className="h-3 w-3" />
                          <span>{cat.cuttableCount} model rantai bisa dipotong</span>
                        </span>
                      ) : (
                        <span className="text-xs text-[#7A7185]">Siap pakai</span>
                      )}
                    </td>
                    <td className="py-3.5 pl-4 text-right font-bold tabular-nums text-[#1C1821]">
                      {cat.minPrice === cat.maxPrice
                        ? formatRupiah(cat.minPrice)
                        : `${formatRupiah(cat.minPrice)} – ${formatRupiah(cat.maxPrice)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E8E2D9] bg-[#F4F0EA] py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#645D6E] sm:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo/logo_48x48.png"
              alt="Eropa Silver"
              className="h-8 w-8 rounded-lg border border-[#E4DDD3] bg-white p-1 object-contain"
            />
            <div>
              <p className="font-bold text-[#1C1821]">Toko Eropa Silver</p>
              <p>Perhiasan Perak dan Layanan Potong Rantai</p>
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
