import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Clock,
  CreditCard,
  Gem,
  Info,
  LayoutDashboard,
  PackageCheck,
  Receipt,
  Scissors,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateCutPrice, formatGram, formatRupiah } from '../data/seedData';
import { formatMonthYearId } from '../utils/dateUtils';
import BentoShell from '../components/BentoShell';
import KpiMiniCard from '../components/KpiMiniCard';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import CartModal from '../components/CartModal';
import ReceiptModal from '../components/ReceiptModal';

export default function PelangganDashboard() {
  const {
    data,
    summary,
    session,
    potongStages,
    cartItemsCount,
    addToCart,
    uploadPaymentProof,
    createPotongOrder,
  } = useStore();

  const [activeNav, setActiveNav] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [selectedPotongNo, setSelectedPotongNo] = useState('');

  const [previewItem, setPreviewItem] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState(null);
  const [payingOrder, setPayingOrder] = useState(null);
  const [payBank, setPayBank] = useState('BCA 8820-1192-88 a.n Toko Eropa Silver');
  const [payFileName, setPayFileName] = useState('');
  const [payPreview, setPayPreview] = useState(null);

  const cuttableProducts = useMemo(
    () => data.catalog.filter((p) => p.bisaDipotong),
    [data.catalog]
  );

  // Form Potong Perhiasan State (KHUSUS Kalung & Gelang Model Rantai)
  const [ptgSku, setPtgSku] = useState(() => cuttableProducts[0]?.sku || 'KLG-01');
  const [ptgCutWeight, setPtgCutWeight] = useState('0.8');
  const [ptgSizeNote, setPtgSizeNote] = useState('Lingkar pergelangan 16 cm (kebesaran)');
  const [ptgNotes, setPtgNotes] = useState('');

  const selectedCutProduct =
    cuttableProducts.find((p) => p.sku === ptgSku) || cuttableProducts[0] || null;

  const ptgCalc = useMemo(() => {
    if (!selectedCutProduct) return null;
    return calculateCutPrice(selectedCutProduct.weight, ptgCutWeight, selectedCutProduct.rate);
  }, [selectedCutProduct, ptgCutWeight]);

  const myOrders = useMemo(() => {
    const email = (session?.email || '').toLowerCase();
    return data.orders.filter(
      (o) =>
        (o.customerEmail || '').toLowerCase() === email ||
        o.customerName.toLowerCase() === (session?.fullName || '').toLowerCase()
    );
  }, [data.orders, session]);

  const myPotongOrders = useMemo(() => {
    const email = (session?.email || '').toLowerCase();
    return data.potongOrders.filter(
      (p) =>
        (p.customerEmail || '').toLowerCase() === email ||
        p.customerName.toLowerCase() === (session?.fullName || '').toLowerCase()
    );
  }, [data.potongOrders, session]);

  const activePotongOrder =
    myPotongOrders.find((p) => p.orderNo === selectedPotongNo) || myPotongOrders[0] || null;

  const recalculatingOrders = myOrders.filter((o) => o.status === 'Menunggu Hitung Ulang');
  const unpaidOrders = myOrders.filter((o) => o.status === 'Menunggu Bayar');
  const pendingVerifyOrders = myOrders.filter((o) => o.status === 'Menunggu Verifikasi');
  const completedOrders = myOrders.filter((o) => o.status === 'Selesai');
  const totalBoughtWeight = completedOrders.reduce((s, o) => s + Number(o.totalWeight), 0);

  const categoryWeights = useMemo(() => {
    const totals = {};
    completedOrders.forEach((ord) => {
      (ord.items || []).forEach((it) => {
        totals[it.category] = (totals[it.category] || 0) + Number(it.weight) * Number(it.qty || 1);
      });
    });
    const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const sum = entries.reduce((s, [, v]) => s + v, 0) || 1;
    return entries.map(([cat, w]) => ({ cat, w, pct: Math.round((w / sum) * 100) }));
  }, [completedOrders]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.catalog.filter((item) => {
      const matchCat = catFilter === 'ALL' || item.category === catFilter;
      const matchQ =
        !q ||
        item.sku.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [data.catalog, catFilter, searchQuery]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPayFileName(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setPayPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPayPreview(null);
    }
  };

  const handleSubmitPayment = (e) => {
    e.preventDefault();
    if (!payingOrder) return;
    uploadPaymentProof(payingOrder.invoiceNo, {
      fileName: payFileName || `bukti_${payingOrder.invoiceNo.replace('#', '').toLowerCase()}.jpg`,
      previewDataUrl: payPreview,
      bankAccount: payBank,
    });
    setPayingOrder(null);
    setPayFileName('');
    setPayPreview(null);
  };

  const handleSubmitPotong = (e) => {
    e.preventDefault();
    const created = createPotongOrder({
      sku: selectedCutProduct?.sku,
      cutWeight: ptgCutWeight,
      sizeNote: ptgSizeNote,
      notes: ptgNotes,
    });
    if (created) {
      setSelectedPotongNo(created.orderNo);
      setPtgNotes('');
      setActiveNav('dashboard');
    }
  };

  const stageIcons = [Clock, Scissors, Calculator, PackageCheck];

  const navGroups = [
    {
      title: 'UTAMA',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'katalog', label: 'Koleksi Perak', icon: Gem, badge: data.catalog.length },
      ],
    },
    {
      title: 'LAYANAN',
      items: [
        { id: 'potong', label: 'Potong Perhiasan', icon: Scissors, badge: myPotongOrders.length },
        { id: 'riwayat', label: 'Riwayat & Nota', icon: Receipt, badge: myOrders.length },
      ],
    },
  ];

  return (
    <BentoShell
      roleLabel="Member Eropa Silver"
      navGroups={navGroups}
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      sideCtaLabel="Ajukan Potong Perhiasan"
      onSideCta={() => setActiveNav('potong')}
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Cari koleksi perak, kode SKU, atau nomor nota..."
      greetingTitle={`Halo, ${session?.fullName || 'Member'}!`}
      greetingSubtitle="Kelola pembelian perhiasan perak dan layanan potong rantai per gram"
      notificationCount={unpaidOrders.length}
      onNotificationClick={() => setActiveNav('riwayat')}
      onOpenCart={() => setCartOpen(true)}
    >
      {activeNav === 'dashboard' && (
        <>
          {/* ROW 1: 3-Column Sapphire Bento */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Left: Koleksi Perak */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5 xl:col-span-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#F8F7FC]">Koleksi Perak Anda</span>
                <button
                  type="button"
                  onClick={() => setActiveNav('riwayat')}
                  className="rounded-full bg-[#252233] px-3 py-1 text-[11px] font-medium text-[#A7A0BA] hover:text-white"
                >
                  Detail
                </button>
              </div>

              <div>
                <p className="text-3xl font-bold text-white">{formatGram(totalBoughtWeight)}</p>
                <p className="mt-1 text-xs text-[#A7A0BA]">
                  Total perak 925 dari {completedOrders.length} transaksi selesai
                </p>
              </div>

              {categoryWeights.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <div className="flex h-9 w-full gap-1.5 overflow-hidden">
                    {categoryWeights.slice(0, 3).map((cw, idx) => {
                      const colors = ['bg-[#8E24AA]', 'bg-[#BA68C8]', 'bg-[#E1BEE7]'];
                      return (
                        <div
                          key={cw.cat}
                          style={{ width: `${Math.max(cw.pct, 16)}%` }}
                          className={`${colors[idx % colors.length]} rounded-xl`}
                          title={`${cw.cat} ${formatGram(cw.w)}`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 text-[11px] font-semibold text-[#A7A0BA]">
                    {categoryWeights.slice(0, 3).map((cw) => (
                      <span key={cw.cat}>
                        {cw.pct}% {cw.cat.charAt(0) + cw.cat.slice(1).toLowerCase()}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#2E2A40] bg-[#252233] p-3 text-xs text-[#A7A0BA]">
                  Belum ada koleksi selesai. Mulai belanja dari katalog siap pakai.
                </div>
              )}
            </div>

            {/* Center: Glowing Spotlight Pelacak Potong Perhiasan */}
            <div className="spotlight-glow-card flex flex-col justify-between gap-4 rounded-2xl p-5 xl:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#CE93D8] uppercase">
                  <Scissors className="h-3.5 w-3.5" />
                  <span>Pelacak Potong Perhiasan</span>
                </span>
                {myPotongOrders.length > 0 && (
                  <select
                    value={activePotongOrder?.orderNo || ''}
                    onChange={(e) => setSelectedPotongNo(e.target.value)}
                    className="rounded-full border border-[#3A3256] bg-[#16151E] px-3 py-1 text-xs font-semibold text-[#E1BEE7] outline-none"
                  >
                    {myPotongOrders.map((po) => (
                      <option key={po.orderNo} value={po.orderNo}>
                        {po.orderNo} ({po.sku})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {activePotongOrder ? (
                <>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <img
                      src={activePotongOrder.photo || '/images/jewelry/glg-01.jpg'}
                      alt={activePotongOrder.modelName}
                      className="h-24 w-24 shrink-0 rounded-2xl border border-[#2E2A40] object-cover"
                    />
                    <div className="flex flex-col gap-1">
                      <h2 className="text-lg font-bold text-white">{activePotongOrder.modelName}</h2>
                      <p className="text-xs text-[#A7A0BA]">
                        Awal {formatGram(activePotongOrder.initialWeight)} | Dipotong{' '}
                        {formatGram(activePotongOrder.cutWeight)} | Akhir{' '}
                        <strong className="text-[#34D399]">{formatGram(activePotongOrder.finalWeight)}</strong>
                      </p>
                      <p className="text-xs text-[#A7A0BA]">{activePotongOrder.sizeNote}</p>
                      <p className="text-xs font-semibold text-[#E1BEE7]">
                        Harga Ulang: {formatRupiah(activePotongOrder.finalPrice)} (Ditangani{' '}
                        {activePotongOrder.handledBy})
                      </p>
                      {activePotongOrder.invoiceNo && (
                        <p className="text-[11px] font-semibold text-[#CE93D8]">
                          Terhubung ke Nota {activePotongOrder.invoiceNo}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {potongStages.map((stageName, idx) => {
                      const StIcon = stageIcons[idx] || CheckCircle2;
                      const isDone = idx < activePotongOrder.stageIndex;
                      const isCurrent = idx === activePotongOrder.stageIndex;
                      return (
                        <div
                          key={stageName}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
                            isCurrent
                              ? 'border-[#E1BEE7] bg-[#8E24AA] text-white'
                              : isDone
                                ? 'border-[#3A3256] bg-[#2A2540] text-[#E1BEE7]'
                                : 'border-[#2E2A40] bg-[#16151E] text-[#726B87]'
                          }`}
                        >
                          <StIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>{stageName}</span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-start justify-center gap-3 py-4">
                  <p className="text-sm text-[#A7A0BA]">
                    Belum ada pengajuan potong perhiasan rantai aktif.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveNav('potong')}
                    className="purple-love-gradient rounded-xl px-4 py-2 text-xs font-bold text-white"
                  >
                    Ajukan Potong Perhiasan
                  </button>
                </div>
              )}
            </div>

            {/* Right: Tagihan & Jadwal Pembayaran */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5 xl:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#F8F7FC]">Tagihan Menunggu Tindakan</h2>
                <span className="rounded-full bg-[#252233] px-2.5 py-1 text-[11px] font-semibold text-[#CE93D8]">
                  {formatMonthYearId()}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {unpaidOrders.length === 0 && pendingVerifyOrders.length === 0 && recalculatingOrders.length === 0 ? (
                  <div className="rounded-xl border border-[#2E2A40] bg-[#252233] p-4 text-xs text-[#A7A0BA]">
                    Semua tagihan Anda sudah lunas dan terverifikasi.
                  </div>
                ) : (
                  [...unpaidOrders, ...recalculatingOrders, ...pendingVerifyOrders].slice(0, 2).map((ord) => (
                    <div
                      key={ord.invoiceNo}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#352F4D] bg-[#252233] p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">
                          {ord.invoiceNo} ({ord.items[0]?.name})
                        </p>
                        <p className="text-[11px] font-medium text-[#CE93D8]">
                          {ord.status} | {formatRupiah(ord.totalAmount)}
                        </p>
                      </div>
                      {ord.status === 'Menunggu Bayar' ? (
                        <button
                          type="button"
                          onClick={() => setPayingOrder(ord)}
                          className="purple-love-gradient shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-bold text-white"
                        >
                          Bayar
                        </button>
                      ) : ord.status === 'Menunggu Hitung Ulang' ? (
                        <span className="shrink-0 rounded-full bg-sky-500/15 px-2.5 py-1 text-[10px] font-bold text-sky-300">
                          Hitung Ulang
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full bg-[#6A1B9A]/40 px-2.5 py-1 text-[10px] font-bold text-[#E1BEE7]">
                          Verifikasi
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  unpaidOrders[0] ? setPayingOrder(unpaidOrders[0]) : setActiveNav('riwayat')
                }
                className="lavender-pill-gradient flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-[#181424] transition hover:brightness-105"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{unpaidOrders[0] ? 'Upload Bukti Bayar' : 'Lihat Semua Riwayat'}</span>
              </button>
            </div>
          </div>

          {/* ROW 2: 2x2 Mini KPI + Tabel Riwayat Transaksi */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-5">
              <KpiMiniCard
                icon={Scissors}
                title="Potong Perhiasan"
                value={`${myPotongOrders.filter((p) => p.status === 'Aktif').length} Aktif`}
                subtitle="Khusus Kalung & Gelang Rantai"
                onClick={() => setActiveNav('potong')}
              />
              <KpiMiniCard
                icon={CreditCard}
                title="Tagihan Menunggu"
                value={`${unpaidOrders.length} Nota`}
                subtitle={
                  unpaidOrders[0]
                    ? formatRupiah(unpaidOrders.reduce((s, o) => s + o.totalAmount, 0))
                    : 'Tidak ada tagihan tertunda'
                }
                onClick={() => (unpaidOrders[0] ? setPayingOrder(unpaidOrders[0]) : setActiveNav('riwayat'))}
              />
              <KpiMiniCard
                icon={PackageCheck}
                title="Transaksi Selesai"
                value={`${completedOrders.length} Nota`}
                subtitle={`Total ${formatGram(totalBoughtWeight)}`}
                onClick={() => setActiveNav('riwayat')}
              />
              <KpiMiniCard
                icon={Gem}
                title="Tarif Perak Hari Ini"
                value="Rp 30rb s.d. 35rb"
                subtitle="Per gram perak murni 925"
                onClick={() => setActiveNav('katalog')}
              />
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5 xl:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">Riwayat Transaksi dan Nota Terbaru</h2>
                <button
                  type="button"
                  onClick={() => setActiveNav('riwayat')}
                  className="text-xs font-semibold text-[#CE93D8] hover:underline"
                >
                  Lihat semua
                </button>
              </div>

              <div className="flex flex-col gap-2.5">
                {myOrders.slice(0, 4).map((order) => (
                  <div
                    key={order.invoiceNo}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#252233] px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {order.items.map((i) => i.name).join(', ')}
                      </p>
                      <p className="text-xs text-[#A7A0BA]">
                        {order.invoiceNo} | {order.date} | {formatGram(order.totalWeight)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-bold text-[#E1BEE7]">
                        {formatRupiah(order.totalAmount)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          order.status === 'Selesai'
                            ? 'bg-emerald-500/15 text-[#34D399]'
                            : order.status === 'Menunggu Verifikasi'
                              ? 'bg-[#8E24AA]/30 text-[#E1BEE7]'
                              : order.status === 'Menunggu Hitung Ulang'
                                ? 'bg-sky-500/15 text-sky-300'
                                : 'bg-amber-500/15 text-[#FBBF24]'
                        }`}
                      >
                        {order.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => setReceiptOrder(order)}
                        className="rounded-lg border border-[#352F4D] bg-[#1D1B27] px-2.5 py-1 text-xs font-semibold text-white hover:border-[#AB47BC]"
                      >
                        Nota
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {activeNav === 'katalog' && (
        <section className="flex flex-col gap-5 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">Katalog Koleksi Siap Pakai</h2>
              <p className="text-xs text-[#A7A0BA]">
                Jelajahi 17 model perhiasan perak dengan foto asli dan tambahkan ke keranjang ({cartItemsCount} item)
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCatFilter('ALL')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  catFilter === 'ALL'
                    ? 'purple-love-gradient text-white'
                    : 'border border-[#2E2A40] bg-[#16151E] text-[#A7A0BA]'
                }`}
              >
                Semua ({data.catalog.length})
              </button>
              {summary.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCatFilter(cat.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                    catFilter === cat.id
                      ? 'purple-love-gradient text-white'
                      : 'border border-[#2E2A40] bg-[#16151E] text-[#A7A0BA]'
                  }`}
                >
                  {cat.name} ({cat.modelCount})
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCatalog.map((item) => (
              <ProductCard
                key={item.sku}
                item={item}
                onAddCart={addToCart}
                onPreview={setPreviewItem}
              />
            ))}
          </div>
        </section>
      )}

      {activeNav === 'potong' && (
        <section className="flex flex-col gap-5 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">Pengajuan Potong Perhiasan (Model Rantai)</h2>
              <p className="mt-1 text-xs text-[#A7A0BA]">
                Pilih perhiasan yang kebesaran untuk dipotong berat gramnya dan dihitung ulang harganya oleh kasir
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#AB47BC]/45 bg-[#4A0E78]/35 px-3 py-1 text-[11px] font-bold text-[#E1BEE7]">
              <Info className="h-3.5 w-3.5" />
              <span>Hanya Kalung dan Gelang Model Rantai</span>
            </span>
          </div>

          <form onSubmit={handleSubmitPotong} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#CE93D8]">Pilih Perhiasan Rantai</label>
                <select
                  value={selectedCutProduct?.sku || ''}
                  onChange={(e) => setPtgSku(e.target.value)}
                  className="rounded-xl border border-[#2E2A40] bg-[#16151E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#AB47BC]"
                >
                  {cuttableProducts.map((p) => (
                    <option key={p.sku} value={p.sku}>
                      {p.sku} ({p.category} {p.model}, {formatGram(p.weight)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#CE93D8]">
                  Berat Dipotong (gr) — Maks {formatGram(ptgCalc?.maxAllowedCut || 0)}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max={ptgCalc?.maxAllowedCut || 5}
                  required
                  value={ptgCutWeight}
                  onChange={(e) => setPtgCutWeight(e.target.value)}
                  className="rounded-xl border border-[#2E2A40] bg-[#16151E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#AB47BC]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#CE93D8]">Keterangan Ukuran Pemakai</label>
                <input
                  type="text"
                  required
                  value={ptgSizeNote}
                  onChange={(e) => setPtgSizeNote(e.target.value)}
                  placeholder="Contoh: Lingkar tangan 16 cm"
                  className="rounded-xl border border-[#2E2A40] bg-[#16151E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#AB47BC]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#CE93D8]">Catatan untuk Kasir</label>
              <textarea
                rows={2}
                value={ptgNotes}
                onChange={(e) => setPtgNotes(e.target.value)}
                placeholder="Tuliskan bagian rantai yang ingin dipotong atau keterangan tambahan..."
                className="rounded-xl border border-[#2E2A40] bg-[#16151E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#AB47BC]"
              />
            </div>

            {ptgCalc && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#AB47BC]/50 bg-[#252233] p-4">
                <div className="flex flex-col gap-1">
                  <p className="text-xs text-[#CE93D8]">
                    Berat Awal {formatGram(ptgCalc.initialWeight)} ({formatRupiah(ptgCalc.initialPrice)}) |
                    Dipotong {formatGram(ptgCalc.cutWeight)}
                  </p>
                  <p className="text-xl font-extrabold text-white">
                    Berat Akhir {formatGram(ptgCalc.finalWeight)} = {formatRupiah(ptgCalc.finalPrice)}
                  </p>
                </div>
                <button
                  type="submit"
                  className="purple-love-gradient flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110"
                >
                  <Scissors className="h-4 w-4" />
                  <span>Kirim Pengajuan Potong</span>
                </button>
              </div>
            )}
          </form>
        </section>
      )}

      {activeNav === 'riwayat' && (
        <section className="rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5">
          <h2 className="mb-4 text-lg font-bold text-white">Semua Riwayat Transaksi dan Tagihan</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#2E2A40] text-xs font-bold text-[#A7A0BA] uppercase">
                  <th className="py-3 pr-3">No. Nota</th>
                  <th className="px-3 py-3">Produk Perhiasan</th>
                  <th className="px-3 py-3">Berat</th>
                  <th className="px-3 py-3">Total Tagihan</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E2A40]/70">
                {myOrders.map((order) => (
                  <tr key={order.invoiceNo}>
                    <td className="py-3.5 pr-3">
                      <p className="font-bold text-white">{order.invoiceNo}</p>
                      <p className="text-xs text-[#A7A0BA]">{order.date}</p>
                    </td>
                    <td className="px-3 py-3.5 text-white">
                      {order.items.map((i) => i.name).join(', ')}
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-[#D4D7DF]">
                      {formatGram(order.totalWeight)}
                    </td>
                    <td className="px-3 py-3.5 font-bold text-[#E1BEE7]">
                      {formatRupiah(order.totalAmount)}
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          order.status === 'Selesai'
                            ? 'bg-emerald-500/15 text-[#34D399]'
                            : order.status === 'Menunggu Verifikasi'
                              ? 'bg-[#8E24AA]/30 text-[#E1BEE7]'
                              : order.status === 'Menunggu Hitung Ulang'
                                ? 'bg-sky-500/15 text-sky-300'
                                : 'bg-amber-500/15 text-[#FBBF24]'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <div className="inline-flex gap-2">
                        {order.status === 'Menunggu Bayar' && (
                          <button
                            type="button"
                            onClick={() => setPayingOrder(order)}
                            className="purple-love-gradient rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Bayar Tagihan
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setReceiptOrder(order)}
                          className="rounded-lg border border-[#2E2A40] bg-[#16151E] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Nota
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Modal Upload Bukti Pembayaran */}
      {payingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#2E2A40] bg-[#16151E] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#2E2A40] px-6 py-4">
              <h3 className="text-base font-bold text-white">
                Konfirmasi Pembayaran {payingOrder.invoiceNo}
              </h3>
              <button
                type="button"
                onClick={() => setPayingOrder(null)}
                className="rounded-lg p-1 text-[#A7A0BA] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitPayment} className="flex flex-col gap-4 p-6">
              <div className="rounded-2xl border border-[#AB47BC]/40 bg-[#1D1B27] p-4 text-xs">
                <p className="text-[#A7A0BA]">
                  Koleksi: <strong className="text-white">{payingOrder.items.map((i) => i.name).join(', ')}</strong>
                </p>
                <p className="mt-1 text-[#A7A0BA]">
                  Total Tagihan:{' '}
                  <strong className="text-base text-[#E1BEE7]">{formatRupiah(payingOrder.totalAmount)}</strong>
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#CE93D8]">Rekening Tujuan Eropa Silver</label>
                <select
                  value={payBank}
                  onChange={(e) => setPayBank(e.target.value)}
                  className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-3.5 py-2.5 text-sm text-white outline-none"
                >
                  <option value="BCA 8820-1192-88 a.n Toko Eropa Silver">BCA 8820-1192-88 a.n Toko Eropa Silver</option>
                  <option value="Mandiri 131-00-998877-6 a.n Toko Eropa Silver">Mandiri 131-00-998877-6 a.n Toko Eropa Silver</option>
                  <option value="QRIS Resmi Eropa Silver">QRIS Resmi Eropa Silver</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#CE93D8]">Unggah Bukti Transfer</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] p-2 text-xs text-[#A7A0BA]"
                />
                {payPreview && (
                  <img
                    src={payPreview}
                    alt="Pratinjau bukti bayar"
                    className="mt-2 h-32 w-full rounded-xl border border-[#2E2A40] object-cover"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPayingOrder(null)}
                  className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-4 py-2 text-xs font-semibold text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="purple-love-gradient rounded-xl px-5 py-2 text-xs font-bold text-white"
                >
                  Kirim Bukti Bayar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ProductDetailModal item={previewItem} onClose={() => setPreviewItem(null)} onAddCart={addToCart} />
      <CartModal open={cartOpen} onClose={() => setCartOpen(false)} onOrderCreated={setReceiptOrder} />
      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </BentoShell>
  );
}
