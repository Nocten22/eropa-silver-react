import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calculator,
  Check,
  CreditCard,
  Eye,
  FileText,
  ImagePlus,
  LayoutDashboard,
  Minus,
  Package,
  Plus,
  Scale,
  Scissors,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateCutPrice, calculateJewelryPrice, formatGram, formatRupiah } from '../data/seedData';
import { compressImageFile, getDefaultPhotoForCategory } from '../utils/imageUtils';
import BentoShell from '../components/BentoShell';
import KpiMiniCard from '../components/KpiMiniCard';
import ReceiptModal from '../components/ReceiptModal';

export default function KasirDashboard() {
  const {
    data,
    summary,
    session,
    potongStages,
    notify,
    saveCatalogItem,
    deleteCatalogItem,
    verifyOrder,
    recalculatePotongOrder,
    updatePotongStage,
    createWalkInOrder,
  } = useStore();

  const [activeNav, setActiveNav] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [bottomTab, setBottomTab] = useState('potong');

  // Kalkulator & Editor SKU State
  const [selectedSku, setSelectedSku] = useState('GLG-03');
  const [calcCategory, setCalcCategory] = useState('GELANG');
  const [calcModel, setCalcModel] = useState('Model Bangkok');
  const [calcWeight, setCalcWeight] = useState('9.6');
  const [calcRate, setCalcRate] = useState('35');
  const [calcStock, setCalcStock] = useState('5');
  const [calcBisaDipotong, setCalcBisaDipotong] = useState(false);
  const [calcPhoto, setCalcPhoto] = useState('/images/jewelry/glg-03.jpg');

  // Kasir POS Walk-in State
  const [posItems, setPosItems] = useState([]);
  const [posCustomerName, setPosCustomerName] = useState('Pelanggan Walk-in');
  const [posPaymentMethod, setPosPaymentMethod] = useState('Tunai');

  // Input potongan aktual per order
  const [cutDrafts, setCutDrafts] = useState({});

  const [receiptOrder, setReceiptOrder] = useState(null);
  const [proofModalOrder, setProofModalOrder] = useState(null);

  const loadSkuToCalculator = (skuVal) => {
    setSelectedSku(skuVal);
    if (skuVal === 'NEW') {
      setCalcCategory('KALUNG');
      setCalcModel('');
      setCalcWeight('5.0');
      setCalcRate('30');
      setCalcStock('5');
      setCalcBisaDipotong(true);
      setCalcPhoto(getDefaultPhotoForCategory('KALUNG'));
      return;
    }
    const found = data.catalog.find((i) => i.sku === skuVal);
    if (found) {
      setCalcCategory(found.category);
      setCalcModel(found.model);
      setCalcWeight(String(found.weight));
      setCalcRate(String(found.rate));
      setCalcStock(String(found.stock));
      setCalcBisaDipotong(Boolean(found.bisaDipotong));
      setCalcPhoto(found.photo || getDefaultPhotoForCategory(found.category));
    }
  };

  const handleSkuPhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxSize: 600, quality: 0.75 });
      setCalcPhoto(compressed);
      notify('Foto Produk Siap', 'Foto berhasil dikompresi. Klik Simpan ke Katalog untuk menerapkan.', 'info');
    } catch (err) {
      notify('Gagal Memuat Foto', err?.message || 'Format gambar tidak didukung.', 'warning');
    }
    e.target.value = '';
  };

  const canCategoryCut = calcCategory === 'KALUNG' || calcCategory === 'GELANG';

  const calcResult = useMemo(
    () => calculateJewelryPrice(calcWeight, calcRate),
    [calcWeight, calcRate]
  );

  const handleSaveSku = (e) => {
    e.preventDefault();
    const savedSku = saveCatalogItem({
      sku: selectedSku,
      category: calcCategory,
      model: calcModel,
      weight: calcWeight,
      rate: calcRate,
      stock: calcStock,
      bisaDipotong: canCategoryCut && calcBisaDipotong,
      photo: calcPhoto || getDefaultPhotoForCategory(calcCategory),
    });
    if (selectedSku === 'NEW' && savedSku) {
      setSelectedSku(savedSku);
    }
  };

  const addPosItem = (sku) => {
    const prod = data.catalog.find((p) => p.sku === sku);
    if (!prod || prod.stock <= 0) return;
    setPosItems((prev) => {
      const existing = prev.find((i) => i.sku === sku);
      if (existing) {
        if (existing.qty >= prod.stock) {
          notify('Batas Stok', `Stok ${prod.model} hanya ${prod.stock} pcs.`, 'warning');
          return prev;
        }
        return prev.map((i) => (i.sku === sku ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { sku, qty: 1, cutWeight: 0 }];
    });
  };

  const updatePosQty = (sku, delta) => {
    const prod = data.catalog.find((p) => p.sku === sku);
    setPosItems((prev) =>
      prev
        .map((i) => {
          if (i.sku !== sku) return i;
          const nextQty = i.qty + delta;
          if (prod && nextQty > prod.stock) return i;
          return { ...i, qty: nextQty };
        })
        .filter((i) => i.qty > 0)
    );
  };

  const updatePosCut = (sku, cutVal) => {
    setPosItems((prev) =>
      prev.map((i) => (i.sku === sku ? { ...i, cutWeight: cutVal } : i))
    );
  };

  const detailedPosItems = useMemo(() => {
    return posItems
      .map((row) => {
        const prod = data.catalog.find((p) => p.sku === row.sku);
        if (!prod) return null;
        const cutCalc = prod.bisaDipotong
          ? calculateCutPrice(prod.weight, row.cutWeight || 0, prod.rate)
          : {
              initialWeight: prod.weight,
              cutWeight: 0,
              finalWeight: prod.weight,
              finalPrice: prod.price,
              maxAllowedCut: 0,
            };
        return {
          ...prod,
          qty: row.qty,
          rawCutWeight: row.cutWeight,
          cutWeight: cutCalc.cutWeight,
          finalWeight: cutCalc.finalWeight,
          finalPrice: cutCalc.finalPrice,
          maxAllowedCut: cutCalc.maxAllowedCut,
        };
      })
      .filter(Boolean);
  }, [posItems, data.catalog]);

  const posTotalWeight = useMemo(
    () => Math.round(detailedPosItems.reduce((s, i) => s + i.finalWeight * i.qty, 0) * 100) / 100,
    [detailedPosItems]
  );

  const posTotalAmount = useMemo(
    () => Math.round(detailedPosItems.reduce((s, i) => s + i.finalPrice * i.qty, 0)),
    [detailedPosItems]
  );

  const handleSubmitWalkIn = (e) => {
    e.preventDefault();
    const res = createWalkInOrder({
      items: posItems,
      customerName: posCustomerName,
      paymentMethod: posPaymentMethod,
    });
    if (res.ok && res.order) {
      setPosItems([]);
      setPosCustomerName('Pelanggan Walk-in');
      setReceiptOrder(res.order);
    }
  };

  const pendingOrders = data.orders.filter(
    (o) => o.status === 'Menunggu Verifikasi' || o.status === 'Menunggu Bayar'
  );
  const activePotong = data.potongOrders.filter((p) => p.status === 'Aktif');

  const regularWeight = data.catalog
    .filter((i) => Number(i.rate) === 30)
    .reduce((s, i) => s + Number(i.weight), 0);
  const premiumWeight = data.catalog
    .filter((i) => Number(i.rate) === 35)
    .reduce((s, i) => s + Number(i.weight), 0);
  const regularPct = Math.round((regularWeight / (summary.totalWeight || 1)) * 100);
  const premiumPct = Math.max(0, 100 - regularPct);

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

  const getDraftCut = (po) =>
    cutDrafts[po.orderNo] !== undefined ? cutDrafts[po.orderNo] : String(po.cutWeight);

  const isPotongInvoiceLocked = (po) => {
    if (!po.invoiceNo) return false;
    const linked = data.orders.find((o) => o.invoiceNo === po.invoiceNo);
    return Boolean(linked && (linked.status === 'Menunggu Verifikasi' || linked.status === 'Selesai'));
  };

  const navGroups = [
    {
      title: 'UTAMA',
      items: [
        { id: 'overview', label: 'Ringkasan Kasir', icon: LayoutDashboard },
        { id: 'katalog', label: 'Katalog Produk', icon: Package, badge: data.catalog.length },
      ],
    },
    {
      title: 'OPERASIONAL',
      items: [
        { id: 'pos', label: 'Kasir POS (Walk-in)', icon: ShoppingCart, badge: posItems.length || null },
        { id: 'verifikasi', label: 'Verifikasi Bayar', icon: CreditCard, badge: pendingOrders.length },
        { id: 'potong', label: 'Potong Perhiasan', icon: Scissors, badge: activePotong.length },
      ],
    },
  ];

  return (
    <BentoShell
      roleLabel="Kasir Operasional"
      navGroups={navGroups}
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      sideCtaLabel="Tambah Koleksi SKU Baru"
      onSideCta={() => {
        loadSkuToCalculator('NEW');
        setActiveNav('overview');
      }}
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Cari SKU, model perhiasan, atau nama pelanggan..."
      greetingTitle={`Halo, ${session?.fullName || 'Kasir'}!`}
      greetingSubtitle="Kelola harga SKU, verifikasi bayar, dan hitung ulang harga setelah potong rantai"
      notificationCount={pendingOrders.length}
      onNotificationClick={() => setActiveNav('verifikasi')}
    >
      {activeNav === 'overview' && (
        <>
          {/* ROW 1: 3-Column Sapphire Bento */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Left: Gramasi Etalase */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-5 xl:col-span-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#1C1821]">Gramasi Etalase</span>
                <button
                  type="button"
                  onClick={() => setActiveNav('katalog')}
                  className="rounded-full bg-[#FAF8F5] px-3 py-1 text-[11px] font-medium text-[#645D6E] hover:text-[#1C1821]"
                >
                  Katalog
                </button>
              </div>

              <div>
                <p className="text-3xl font-bold text-[#1C1821]">{formatGram(summary.totalWeight)}</p>
                <p className="mt-1 text-xs text-[#645D6E]">
                  {summary.totalModels} model aktif dengan nilai {formatRupiah(summary.totalValue)}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex h-9 w-full gap-1.5">
                  <div
                    style={{ width: `${Math.max(regularPct, 20)}%` }}
                    className="rounded-xl bg-[#4A1259]"
                    title={`Tarif Reguler: ${formatGram(regularWeight)}`}
                  />
                  <div
                    style={{ width: `${Math.max(premiumPct, 15)}%` }}
                    className="rounded-xl bg-[#D5B7DE]"
                    title={`Tarif Permata: ${formatGram(premiumWeight)}`}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-[#645D6E]">
                  <span>{regularPct}% Tarif 30rb</span>
                  <span>{premiumPct}% Tarif 35rb</span>
                </div>
              </div>
            </div>

            {/* Center: Glowing Spotlight Calculator */}
            <form
              onSubmit={handleSaveSku}
              className="spotlight-glow-card flex flex-col justify-between gap-4 rounded-2xl p-5 xl:col-span-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#4A1259] uppercase">
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Kalkulator Cepat Gramasi</span>
                </span>
                <select
                  value={selectedSku}
                  onChange={(e) => loadSkuToCalculator(e.target.value)}
                  className="max-w-[230px] rounded-full border border-[#DECDE6] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#4A1259] outline-none"
                >
                  <option value="NEW">Tambah Koleksi SKU Baru</option>
                  {data.catalog.map((item) => (
                    <option key={item.sku} value={item.sku}>
                      {item.sku} ({item.model})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-[#645D6E]">Kategori</label>
                  <select
                    value={calcCategory}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      setCalcCategory(nextCat);
                      if (nextCat !== 'KALUNG' && nextCat !== 'GELANG') {
                        setCalcBisaDipotong(false);
                      }
                    }}
                    className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-2.5 py-2 text-xs font-semibold text-[#1C1821] outline-none"
                  >
                    <option value="KALUNG">Kalung</option>
                    <option value="GELANG">Gelang</option>
                    <option value="ANTING">Anting</option>
                    <option value="CINCIN">Cincin</option>
                    <option value="LIONTIN">Liontin</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[11px] text-[#645D6E]">Nama Model</label>
                  <input
                    type="text"
                    required
                    value={calcModel}
                    onChange={(e) => setCalcModel(e.target.value)}
                    placeholder="Contoh: Model Bangkok"
                    className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#1C1821] outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-[#645D6E]">Stok (pcs)</label>
                  <input
                    type="number"
                    min="0"
                    value={calcStock}
                    onChange={(e) => setCalcStock(e.target.value)}
                    className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-2.5 py-2 text-xs font-semibold text-[#1C1821] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-[#645D6E]">Berat (gr)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    required
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(e.target.value)}
                    className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#1C1821] outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-[#645D6E]">Tarif per Gram</label>
                  <select
                    value={calcRate}
                    onChange={(e) => setCalcRate(e.target.value)}
                    className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#1C1821] outline-none"
                  >
                    <option value="30">Rp 30.000 per gr</option>
                    <option value="35">Rp 35.000 per gr</option>
                  </select>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#4A1259]">
                <input
                  type="checkbox"
                  disabled={!canCategoryCut}
                  checked={canCategoryCut && calcBisaDipotong}
                  onChange={(e) => setCalcBisaDipotong(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#4A1259] disabled:opacity-40"
                />
                <span className={!canCategoryCut ? 'text-[#8C8398]' : ''}>
                  Model Rantai Bisa Dipotong (khusus Kalung dan Gelang)
                </span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#DFD8CE] bg-[#F4F0EA] px-3 py-2">
                <div className="flex items-center gap-2.5">
                  <img
                    src={calcPhoto || getDefaultPhotoForCategory(calcCategory)}
                    alt="Pratinjau foto SKU"
                    className="h-10 w-10 rounded-lg border border-[#DFD8CE] object-cover"
                  />
                  <div className="flex flex-col">
                    <span className="text-[11px] font-semibold text-[#1C1821]">Foto Produk SKU</span>
                    <span className="text-[10px] text-[#645D6E]">Otomatis dikompresi agar ringan</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#DECDE6] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] font-semibold text-[#4A1259] hover:border-[#4A1259]">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>Unggah</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSkuPhotoChange}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setCalcPhoto(getDefaultPhotoForCategory(calcCategory))}
                    className="rounded-lg border border-[#DFD8CE] bg-white px-2 py-1.5 text-[11px] font-medium text-[#645D6E] hover:text-[#1C1821]"
                  >
                    Default
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white border border-[#DECDE6] px-4 py-3">
                <div>
                  <p className="text-[11px] text-[#645D6E]">Harga Jual Otomatis</p>
                  <p className="text-2xl font-extrabold text-[#4A1259]">
                    {formatRupiah(calcResult.finalPrice)}
                  </p>
                </div>
                <button
                  type="submit"
                  className="purple-love-gradient rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110"
                >
                  Simpan ke Katalog
                </button>
              </div>
            </form>

            {/* Right: Antrean Verifikasi Pembayaran */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E8E2D9] bg-white p-5 xl:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#1C1821]">Antrean Verifikasi Bayar</h2>
                <Link
                  to="/laporan-harga"
                  className="flex items-center gap-1 rounded-full bg-[#FAF8F5] px-3 py-1 text-[11px] font-semibold text-[#4A1259] hover:text-[#1C1821]"
                >
                  <FileText className="h-3 w-3" />
                  <span>Cetak Harga</span>
                </Link>
              </div>

              <div className="flex flex-col gap-2.5">
                {pendingOrders.length === 0 ? (
                  <div className="rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] p-4 text-xs text-[#645D6E]">
                    Tidak ada antrean pembayaran yang menunggu verifikasi.
                  </div>
                ) : (
                  pendingOrders.slice(0, 2).map((ord) => (
                    <div
                      key={ord.invoiceNo}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#1C1821]">
                          {ord.invoiceNo} ({ord.customerName})
                        </p>
                        <p className="text-[11px] font-medium text-[#4A1259]">
                          {ord.paymentMethod} | {formatRupiah(ord.totalAmount)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {ord.paymentProof && (
                          <button
                            type="button"
                            onClick={() => setProofModalOrder(ord)}
                            title="Lihat bukti bayar"
                            className="rounded-lg border border-[#DFD8CE] bg-white p-1.5 text-[#4A1259] hover:text-[#1C1821]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => verifyOrder(ord.invoiceNo, true)}
                          title="Setujui lunas"
                          className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                        >
                          Setujui
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveNav('verifikasi')}
                className="lavender-pill-gradient w-full rounded-xl py-2.5 text-xs font-bold text-[#181424] transition hover:brightness-105"
              >
                Kelola Semua Antrean ({pendingOrders.length})
              </button>
            </div>
          </div>

          {/* ROW 2: 2x2 Mini KPI + Antrean Potong Perhiasan & Stok Katalog */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-5">
              <KpiMiniCard
                icon={Package}
                title="Total SKU Aktif"
                value={`${summary.totalModels} Model`}
                subtitle="5 Kategori perhiasan"
                onClick={() => setActiveNav('katalog')}
              />
              <KpiMiniCard
                icon={CreditCard}
                title="Verifikasi Bayar"
                value={`${pendingOrders.length} Order`}
                subtitle="Menunggu konfirmasi kasir"
                onClick={() => setActiveNav('verifikasi')}
              />
              <KpiMiniCard
                icon={Scissors}
                title="Potong Perhiasan"
                value={`${activePotong.length} Aktif`}
                subtitle="Potong rantai dan hitung ulang"
                onClick={() => setActiveNav('potong')}
              />
              <KpiMiniCard
                icon={Scale}
                title="Nilai Stok Etalase"
                value={formatRupiah(summary.totalValue)}
                subtitle={`Total ${formatGram(summary.totalWeight)}`}
                onClick={() => setActiveNav('katalog')}
              />
            </div>

            <div className="flex flex-col gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-5 xl:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#1C1821]">
                    Antrean Potong Perhiasan dan Stok Katalog
                  </h2>
                  <p className="text-xs text-[#645D6E]">
                    Potong rantai Kalung atau Gelang lalu hitung ulang harga per gram sesuai berat akhir
                  </p>
                </div>

                <div className="flex gap-1.5 rounded-xl bg-[#FAF8F5] p-1">
                  <button
                    type="button"
                    onClick={() => setBottomTab('potong')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      bottomTab === 'potong' ? 'purple-love-gradient text-white' : 'text-[#645D6E]'
                    }`}
                  >
                    Potong Rantai ({data.potongOrders.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBottomTab('stok')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      bottomTab === 'stok' ? 'purple-love-gradient text-white' : 'text-[#645D6E]'
                    }`}
                  >
                    Stok Katalog ({data.catalog.length})
                  </button>
                </div>
              </div>

              {bottomTab === 'potong' ? (
                <div className="flex flex-col gap-2.5">
                  {data.potongOrders.slice(0, 4).map((po) => (
                    <div
                      key={po.orderNo}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF8F5] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-[#1C1821]">
                            {po.orderNo} ({po.modelName})
                          </p>
                          {po.invoiceNo && (
                            <span className="rounded-full bg-[#F4ECF7] px-2 py-0.5 text-[10px] font-bold text-[#4A1259]">
                              {po.invoiceNo}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#645D6E]">
                          {po.customerName} | Awal {formatGram(po.initialWeight)} | Akhir{' '}
                          <strong className="text-emerald-700">{formatGram(po.finalWeight)}</strong> (
                          <strong className="text-[#4A1259]">{formatRupiah(po.finalPrice)}</strong>)
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          disabled={isPotongInvoiceLocked(po)}
                          aria-label={`Potongan aktual ${po.orderNo}`}
                          value={getDraftCut(po)}
                          onChange={(e) =>
                            setCutDrafts((prev) => ({ ...prev, [po.orderNo]: e.target.value }))
                          }
                          className="w-16 rounded-lg border border-[#DFD8CE] bg-[#FAF8F5] px-2 py-1.5 text-right text-xs font-bold text-[#1C1821] outline-none disabled:opacity-45"
                        />
                        <button
                          type="button"
                          disabled={isPotongInvoiceLocked(po)}
                          title={isPotongInvoiceLocked(po) ? 'Nota sudah dibayar/diverifikasi' : 'Hitung ulang berat akhir'}
                          onClick={() => recalculatePotongOrder(po.orderNo, getDraftCut(po))}
                          className="purple-love-gradient rounded-lg px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-40"
                        >
                          Hitung Ulang
                        </button>
                        <select
                          value={po.stageIndex}
                          onChange={(e) => updatePotongStage(po.orderNo, e.target.value)}
                          className="rounded-lg border border-[#DFD8CE] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-semibold text-[#4A1259] outline-none"
                        >
                          {potongStages.map((stg, idx) => (
                            <option key={stg} value={idx}>
                              {stg}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {data.catalog.slice(0, 4).map((item) => (
                    <div
                      key={item.sku}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF8F5] px-4 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.photo}
                          alt={item.model}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#1C1821]">
                            {item.sku} ({item.model})
                          </p>
                          <p className="text-xs text-[#645D6E]">
                            {formatGram(item.weight)} | Stok {item.stock} pcs | {formatRupiah(item.price)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => loadSkuToCalculator(item.sku)}
                        className="rounded-lg border border-[#DFD8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#4A1259] hover:border-[#4A1259] hover:text-[#1C1821]"
                      >
                        Edit di Kalkulator
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {activeNav === 'katalog' && (
        <section className="flex flex-col gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#1C1821]">Manajemen Lengkap Katalog SKU</h2>
            <div className="flex flex-wrap gap-2">
              {['ALL', 'KALUNG', 'GELANG', 'ANTING', 'CINCIN', 'LIONTIN'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                    catFilter === c
                      ? 'purple-love-gradient text-white'
                      : 'border border-[#E8E2D9] bg-[#FAF8F5] text-[#645D6E]'
                  }`}
                >
                  {c === 'ALL' ? 'Semua' : c}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D9] text-xs font-bold text-[#645D6E] uppercase">
                  <th className="py-3 pr-3">Produk</th>
                  <th className="px-3 py-3">Potong Rantai</th>
                  <th className="px-3 py-3">Stok</th>
                  <th className="px-3 py-3">Berat</th>
                  <th className="px-3 py-3">Tarif</th>
                  <th className="px-3 py-3">Harga Jual</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {filteredCatalog.map((item) => (
                  <tr key={item.sku}>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.photo}
                          alt={item.model}
                          className="h-11 w-11 rounded-xl object-cover"
                        />
                        <div>
                          <p className="font-bold text-[#1C1821]">{item.model}</p>
                          <p className="text-xs text-[#645D6E]">
                            {item.sku} ({item.category})
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.bisaDipotong
                            ? 'bg-[#F4ECF7] text-[#4A1259]'
                            : 'bg-[#FAF8F5] text-[#8C8398]'
                        }`}
                      >
                        {item.bisaDipotong ? 'Bisa Dipotong' : 'Tidak'}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-semibold text-emerald-700">{item.stock} pcs</td>
                    <td className="px-3 py-3 font-semibold text-[#4A4354]">{formatGram(item.weight)}</td>
                    <td className="px-3 py-3 text-[#645D6E]">Rp {item.rate}.000/gr</td>
                    <td className="px-3 py-3 font-bold text-[#4A1259]">{formatRupiah(item.price)}</td>
                    <td className="py-3 pl-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            loadSkuToCalculator(item.sku);
                            setActiveNav('overview');
                          }}
                          className="rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1C1821] hover:border-[#4A1259]"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCatalogItem(item.sku)}
                          aria-label={`Hapus ${item.sku}`}
                          className="rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] p-1.5 text-red-600 hover:bg-[#FAF8F5]"
                        >
                          <Trash2 className="h-4 w-4" />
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

      {activeNav === 'pos' && (
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="flex flex-col gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-5 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#1C1821]">Kasir POS — Transaksi Langsung (Walk-in)</h2>
                <p className="text-xs text-[#645D6E]">
                  Pilih koleksi siap pakai untuk pembeli di toko tanpa akun. Stok otomatis berkurang dan nota langsung lunas.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['ALL', 'KALUNG', 'GELANG', 'ANTING', 'CINCIN', 'LIONTIN'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCatFilter(c)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      catFilter === c
                        ? 'purple-love-gradient text-white'
                        : 'border border-[#E8E2D9] bg-[#FAF8F5] text-[#645D6E]'
                    }`}
                  >
                    {c === 'ALL' ? 'Semua' : c}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredCatalog.map((item) => {
                const outOfStock = Number(item.stock) <= 0;
                return (
                  <div
                    key={item.sku}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={item.photo}
                        alt={item.model}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#1C1821]">{item.model}</p>
                        <p className="text-[11px] text-[#645D6E]">
                          {item.sku} | {formatGram(item.weight)} | Stok {item.stock}
                        </p>
                        <p className="text-xs font-extrabold text-[#4A1259]">{formatRupiah(item.price)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => addPosItem(item.sku)}
                      className="purple-love-gradient shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-35"
                    >
                      {outOfStock ? 'Habis' : '+ Tambah'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleSubmitWalkIn}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DECDE6] bg-white p-5 xl:col-span-5"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[#E8E2D9] pb-3">
                <h3 className="text-base font-bold text-[#1C1821]">Keranjang Walk-in</h3>
                <span className="rounded-full bg-[#F4ECF7] px-2.5 py-0.5 text-xs font-bold text-[#4A1259]">
                  {detailedPosItems.reduce((s, i) => s + i.qty, 0)} Item
                </span>
              </div>

              {detailedPosItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E8E2D9] bg-[#FAF8F5] py-10 text-center text-xs text-[#645D6E]">
                  Klik &quot;+ Tambah&quot; pada produk di sebelah kiri untuk memulai transaksi walk-in.
                </div>
              ) : (
                <div className="flex max-h-[340px] flex-col gap-2.5 overflow-y-auto pr-1">
                  {detailedPosItems.map((item) => (
                    <div
                      key={item.sku}
                      className="flex flex-col gap-2 rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#1C1821]">
                            {item.model} ({item.sku})
                          </p>
                          <p className="text-[11px] text-[#645D6E]">
                            {formatGram(item.finalWeight)} x {item.qty} ={' '}
                            <strong className="text-[#4A1259]">
                              {formatRupiah(item.finalPrice * item.qty)}
                            </strong>
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updatePosQty(item.sku, -1)}
                            className="rounded-lg border border-[#E8E2D9] bg-white p-1 text-[#645D6E] hover:text-[#1C1821]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-5 text-center text-xs font-bold text-[#1C1821]">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updatePosQty(item.sku, 1)}
                            className="rounded-lg border border-[#E8E2D9] bg-white p-1 text-[#645D6E] hover:text-[#1C1821]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {item.bisaDipotong && (
                        <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px]">
                          <span className="flex items-center gap-1 text-[#4A1259]">
                            <Scissors className="h-3 w-3" />
                            Potong aktual (gr):
                          </span>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              max={item.maxAllowedCut}
                              value={item.rawCutWeight}
                              onChange={(e) => updatePosCut(item.sku, e.target.value)}
                              className="w-16 rounded border border-[#DFD8CE] bg-[#FAF8F5] px-2 py-0.5 text-right text-xs font-bold text-[#1C1821] outline-none"
                            />
                            <span className="text-emerald-700">{formatGram(item.finalWeight)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#4A1259]">Nama Pembeli</label>
                  <input
                    type="text"
                    value={posCustomerName}
                    onChange={(e) => setPosCustomerName(e.target.value)}
                    placeholder="Pelanggan Walk-in"
                    className="rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1C1821] outline-none focus:border-[#4A1259]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#4A1259]">Metode Pembayaran</label>
                  <select
                    value={posPaymentMethod}
                    onChange={(e) => setPosPaymentMethod(e.target.value)}
                    className="rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1C1821] outline-none focus:border-[#4A1259]"
                  >
                    <option value="Tunai">Tunai (Cash)</option>
                    <option value="QRIS Eropa Silver">QRIS Eropa Silver</option>
                    <option value="Transfer BCA">Transfer BCA</option>
                    <option value="Transfer Mandiri">Transfer Mandiri</option>
                    <option value="Transfer BRI">Transfer BRI</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#E8E2D9] pt-4">
              <div className="flex items-center justify-between text-xs text-[#645D6E]">
                <span>Total Berat Perak</span>
                <strong className="text-[#1C1821]">{formatGram(posTotalWeight)}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4A1259]">Total Bayar</span>
                <span className="text-2xl font-extrabold text-[#4A1259]">{formatRupiah(posTotalAmount)}</span>
              </div>
              <button
                type="submit"
                disabled={detailedPosItems.length === 0}
                className="purple-love-gradient w-full rounded-xl py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-40"
              >
                Selesaikan &amp; Cetak Nota
              </button>
            </div>
          </form>
        </section>
      )}

      {activeNav === 'verifikasi' && (
        <section className="rounded-2xl border border-[#E8E2D9] bg-white p-5">
          <h2 className="mb-4 text-lg font-bold text-[#1C1821]">Antrean Verifikasi Pembayaran Pelanggan</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D9] text-xs font-bold text-[#645D6E] uppercase">
                  <th className="py-3 pr-3">No. Nota</th>
                  <th className="px-3 py-3">Pelanggan</th>
                  <th className="px-3 py-3">Rincian Koleksi</th>
                  <th className="px-3 py-3">Tagihan</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {data.orders.map((ord) => (
                  <tr key={ord.invoiceNo}>
                    <td className="py-3.5 pr-3">
                      <p className="font-bold text-[#1C1821]">{ord.invoiceNo}</p>
                      <p className="text-xs text-[#645D6E]">{ord.date}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-bold text-[#1C1821]">{ord.customerName}</p>
                      <p className="text-xs text-[#645D6E]">{ord.paymentMethod}</p>
                    </td>
                    <td className="px-3 py-3.5 text-xs text-[#4A4354]">
                      {ord.items.map((i) => `${i.name} (${formatGram(i.weight)})`).join(', ')}
                    </td>
                    <td className="px-3 py-3.5 font-bold text-[#4A1259]">{formatRupiah(ord.totalAmount)}</td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          ord.status === 'Selesai'
                            ? 'bg-emerald-50 text-emerald-700'
                            : ord.status === 'Menunggu Verifikasi'
                              ? 'bg-[#F4ECF7] text-[#4A1259]'
                              : ord.status === 'Menunggu Hitung Ulang'
                                ? 'bg-sky-50 text-sky-700'
                                : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right">
                      <div className="inline-flex gap-2">
                        {ord.paymentProof && (
                          <button
                            type="button"
                            onClick={() => setProofModalOrder(ord)}
                            className="rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-semibold text-[#4A1259]"
                          >
                            Bukti
                          </button>
                        )}
                        {ord.status !== 'Selesai' && ord.status !== 'Menunggu Hitung Ulang' && (
                          <button
                            type="button"
                            onClick={() => verifyOrder(ord.invoiceNo, true)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Setujui</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setReceiptOrder(ord)}
                          className="rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1C1821]"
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

      {activeNav === 'potong' && (
        <section className="rounded-2xl border border-[#E8E2D9] bg-white p-5">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-[#1C1821]">Layanan Potong Perhiasan (Kalung dan Gelang Rantai)</h2>
            <p className="text-xs text-[#645D6E]">
              Masukkan berat potongan aktual (gram) lalu klik Hitung Ulang untuk memperbarui harga jual akhir
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D9] text-xs font-bold text-[#645D6E] uppercase">
                  <th className="py-3 pr-3">No. Pesanan</th>
                  <th className="px-3 py-3">Pelanggan</th>
                  <th className="px-3 py-3">Perhiasan Rantai</th>
                  <th className="px-3 py-3">Berat Awal dan Akhir</th>
                  <th className="px-3 py-3">Potong Aktual (gr)</th>
                  <th className="px-3 py-3">Harga Ulang</th>
                  <th className="py-3 pl-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {data.potongOrders.map((po) => (
                  <tr key={po.orderNo}>
                    <td className="py-3.5 pr-3">
                      <p className="font-bold text-[#1C1821]">{po.orderNo}</p>
                      <p className="text-xs text-[#645D6E]">{po.date}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {po.invoiceNo && (
                          <span className="rounded-full bg-[#F4ECF7] px-2 py-0.5 text-[10px] font-bold text-[#4A1259]">
                            {po.invoiceNo}
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            po.recalculated
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-sky-50 text-sky-700'
                          }`}
                        >
                          {po.recalculated ? 'Sudah Dihitung' : 'Perlu Hitung Ulang'}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-bold text-[#1C1821]">{po.customerName}</p>
                      <p className="text-xs text-[#645D6E]">{po.sizeNote}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-semibold text-[#1C1821]">{po.modelName}</p>
                      <p className="text-xs text-[#645D6E]">{po.sku} (Rp {po.rate}.000/gr)</p>
                    </td>
                    <td className="px-3 py-3.5 text-xs">
                      <p className="text-[#645D6E]">Awal: {formatGram(po.initialWeight)}</p>
                      <p className="font-bold text-emerald-700">Akhir: {formatGram(po.finalWeight)}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          disabled={isPotongInvoiceLocked(po)}
                          value={getDraftCut(po)}
                          onChange={(e) =>
                            setCutDrafts((prev) => ({ ...prev, [po.orderNo]: e.target.value }))
                          }
                          className="w-20 rounded-lg border border-[#DFD8CE] bg-[#FAF8F5] px-2.5 py-1.5 text-right text-xs font-bold text-[#1C1821] outline-none disabled:opacity-45"
                        />
                        <button
                          type="button"
                          disabled={isPotongInvoiceLocked(po)}
                          title={isPotongInvoiceLocked(po) ? 'Nota sudah dibayar/diverifikasi' : 'Hitung ulang berat akhir'}
                          onClick={() => recalculatePotongOrder(po.orderNo, getDraftCut(po))}
                          className="purple-love-gradient rounded-lg px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40"
                        >
                          Hitung Ulang
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 font-bold text-[#4A1259]">
                      {formatRupiah(po.finalPrice)}
                    </td>
                    <td className="py-3.5 pl-3">
                      <select
                        value={po.stageIndex}
                        onChange={(e) => updatePotongStage(po.orderNo, e.target.value)}
                        className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#4A1259] outline-none"
                      >
                        {potongStages.map((stg, idx) => (
                          <option key={stg} value={idx}>
                            Tahap {idx + 1}: {stg}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Modal Pratinjau Bukti Transfer */}
      {proofModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#E8E2D9] bg-[#FAF8F5] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E2D9] px-6 py-4">
              <h3 className="text-base font-bold text-[#1C1821]">
                Bukti Pembayaran {proofModalOrder.invoiceNo}
              </h3>
              <button
                type="button"
                onClick={() => setProofModalOrder(null)}
                className="rounded-lg p-1 text-[#645D6E] hover:text-[#1C1821]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-4 p-6 text-sm">
              <div className="rounded-2xl border border-[#E8E2D9] bg-white p-4 text-xs">
                <p className="text-[#645D6E]">
                  Pelanggan: <strong className="text-[#1C1821]">{proofModalOrder.customerName}</strong>
                </p>
                <p className="mt-1 text-[#645D6E]">
                  Metode: <strong className="text-[#1C1821]">{proofModalOrder.paymentMethod}</strong>
                </p>
                <p className="mt-1 text-[#645D6E]">
                  Berkas Lampiran: <strong className="text-[#4A1259]">{proofModalOrder.paymentProof}</strong>
                </p>
                <p className="mt-1 text-[#645D6E]">
                  Nominal: <strong className="text-base text-[#4A1259]">{formatRupiah(proofModalOrder.totalAmount)}</strong>
                </p>
              </div>
              {proofModalOrder.paymentProofPreview && (
                <img
                  src={proofModalOrder.paymentProofPreview}
                  alt="Lampiran bukti bayar"
                  className="max-h-56 w-full rounded-2xl border border-[#E8E2D9] object-cover"
                />
              )}
              {proofModalOrder.status !== 'Selesai' && proofModalOrder.status !== 'Menunggu Hitung Ulang' && (
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      verifyOrder(proofModalOrder.invoiceNo, false);
                      setProofModalOrder(null);
                    }}
                    className="flex-1 rounded-xl border border-[#E8E2D9] bg-white py-2.5 text-xs font-bold text-red-600"
                  >
                    Tolak Bukti
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      verifyOrder(proofModalOrder.invoiceNo, true);
                      setProofModalOrder(null);
                    }}
                    className="purple-love-gradient flex-1 rounded-xl py-2.5 text-xs font-bold text-white"
                  >
                    Setujui Lunas
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </BentoShell>
  );
}
