import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Crown,
  Download,
  FileSpreadsheet,
  FileText,
  Gem,
  LayoutDashboard,
  Scale,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatGram, formatRupiah } from '../data/seedData';
import { getLastNDaysRangeIso, getMonthRangeIso, getTodayIsoDate } from '../utils/dateUtils';
import { buildSalesReport } from '../utils/reportUtils';
import BentoShell from '../components/BentoShell';
import KpiMiniCard from '../components/KpiMiniCard';
import ReceiptModal from '../components/ReceiptModal';

export default function OwnerDashboard() {
  const {
    data,
    summary,
    session,
    addStaff,
    toggleStaffStatus,
    removeStaff,
    exportCatalogExcel,
    exportSalesExcel,
  } = useStore();
  const navigate = useNavigate();

  const [activeNav, setActiveNav] = useState('ringkasan');
  const [searchQuery, setSearchQuery] = useState('');
  const [exportDate, setExportDate] = useState(data.referenceDate || getTodayIsoDate());

  const initialMonthRange = useMemo(() => getMonthRangeIso(), []);
  const [salesStart, setSalesStart] = useState(initialMonthRange.start);
  const [salesEnd, setSalesEnd] = useState(initialMonthRange.end);
  const [salesChannel, setSalesChannel] = useState('ALL');
  const [receiptOrder, setReceiptOrder] = useState(null);

  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('Kasir Operasional');
  const [newShift, setNewShift] = useState('Pagi (08:00 s.d. 16:00)');
  const [newPhone, setNewPhone] = useState('');

  const allTimeSales = useMemo(() => buildSalesReport(data.orders, {}), [data.orders]);
  const filteredSales = useMemo(
    () =>
      buildSalesReport(data.orders, {
        startDate: salesStart,
        endDate: salesEnd,
        channel: salesChannel,
      }),
    [data.orders, salesStart, salesEnd, salesChannel]
  );

  const completedOrders = allTimeSales.orders;
  const totalRevenue = allTimeSales.totalRevenue;

  const sortedCategories = [...summary.categories].sort((a, b) => b.totalValue - a.totalValue);
  const topSellingCategory = allTimeSales.topCategory;

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addStaff({ name: newName, role: newRole, shift: newShift, phone: newPhone });
    setNewName('');
    setNewPhone('');
  };

  const filteredStaff = data.staff.filter((st) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      st.name.toLowerCase().includes(q) ||
      st.role.toLowerCase().includes(q) ||
      st.id.toLowerCase().includes(q)
    );
  });

  const navGroups = [
    {
      title: 'EKSEKUTIF',
      items: [
        { id: 'ringkasan', label: 'Ringkasan KPI', icon: LayoutDashboard },
        { id: 'penjualan', label: 'Laporan Penjualan', icon: TrendingUp, badge: completedOrders.length },
        { id: 'analitik', label: 'Analitik Kategori', icon: BarChart3, badge: 5 },
      ],
    },
    {
      title: 'MANAJEMEN',
      items: [
        { id: 'tim', label: 'Tim Kasir', icon: Users, badge: data.staff.length },
        { id: 'ekspor', label: 'Daftar Harga', icon: FileText },
      ],
    },
  ];

  return (
    <BentoShell
      roleLabel="Executive Owner Suite"
      navGroups={navGroups}
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      sideCtaLabel="Cetak PDF Daftar Harga"
      onSideCta={() => navigate(`/laporan-harga?date=${encodeURIComponent(exportDate)}`)}
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Cari kategori perhiasan atau nama personel kasir..."
      greetingTitle={`Halo, ${session?.fullName || 'Pemilik Toko'}!`}
      greetingSubtitle="Ringkasan nilai aset perak, omzet terverifikasi, dan komposisi kategori"
    >
      {activeNav === 'ringkasan' && (
        <>
          {/* ROW 1: 3-Column Sapphire Bento */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Left: Nilai Aset Katalog */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-5 xl:col-span-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#1C1821]">Nilai Aset Katalog</span>
                <button
                  type="button"
                  onClick={() => setActiveNav('analitik')}
                  className="rounded-full bg-[#FAF8F5] px-3 py-1 text-[11px] font-medium text-[#645D6E] hover:text-[#1C1821]"
                >
                  Rincian
                </button>
              </div>

              <div>
                <p className="text-2xl font-bold text-[#1C1821] sm:text-3xl">{formatRupiah(summary.totalValue)}</p>
                <p className="mt-1 text-xs text-[#645D6E]">
                  Total {formatGram(summary.totalWeight)} perak murni di 5 kategori
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex h-9 w-full gap-1.5">
                  {sortedCategories.slice(0, 3).map((cat, idx) => {
                    const pct = Math.round((cat.totalValue / (summary.totalValue || 1)) * 100);
                    const colors = ['bg-[#4A1259]', 'bg-[#8E4B9E]', 'bg-[#D5B7DE]'];
                    return (
                      <div
                        key={cat.id}
                        style={{ width: `${Math.max(pct, 16)}%` }}
                        className={`${colors[idx % colors.length]} rounded-xl`}
                        title={`${cat.name}: ${formatRupiah(cat.totalValue)}`}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-[#645D6E]">
                  {sortedCategories.slice(0, 3).map((cat) => {
                    const pct = Math.round((cat.totalValue / (summary.totalValue || 1)) * 100);
                    return (
                      <span key={cat.id}>
                        {pct}% {cat.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Center: Glowing Spotlight Performa & Ekspor */}
            <div className="spotlight-glow-card flex flex-col justify-between gap-4 rounded-2xl p-5 xl:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold tracking-wider text-[#4A1259] uppercase">
                  Performa dan Ekspor Resmi
                </span>
                <input
                  type="date"
                  value={exportDate}
                  onChange={(e) => setExportDate(e.target.value)}
                  className="rounded-full border border-[#DECDE6] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#4A1259] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#645D6E]">Omzet Lunas Terverifikasi</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#1C1821]">{formatRupiah(totalRevenue)}</p>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                    {completedOrders.length} transaksi selesai
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#645D6E]">Total Berat Inventaris</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#4A1259]">
                    {formatGram(summary.totalWeight)}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#4A1259]">
                    {summary.totalModels} varian model aktif
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Link
                  to={`/laporan-harga?date=${encodeURIComponent(exportDate)}&autoprint=1`}
                  className="purple-love-gradient flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110"
                >
                  <Download className="h-4 w-4" />
                  <span>Cetak PDF Harga</span>
                </Link>
                <button
                  type="button"
                  onClick={() => exportCatalogExcel(exportDate)}
                  className="lavender-pill-gradient flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-[#181424] transition hover:brightness-105"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>Unduh Excel (.xls)</span>
                </button>
              </div>
            </div>

            {/* Right: Tim Kasir & Operasional */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E8E2D9] bg-white p-5 xl:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#1C1821]">Tim Kasir dan Operasional</h2>
                <span className="rounded-full bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-semibold text-[#4A1259]">
                  {data.staff.length} Personel
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {data.staff.slice(0, 2).map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#1C1821]">
                        {st.name} ({st.id})
                      </p>
                      <p className="truncate text-[11px] text-[#4A1259]">{st.role}</p>
                      <p className="text-[10px] text-[#645D6E]">{st.shift}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {st.status}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setActiveNav('tim')}
                className="lavender-pill-gradient flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-[#181424] transition hover:brightness-105"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Kelola Tim Kasir</span>
              </button>
            </div>
          </div>

          {/* ROW 2: 2x2 Mini KPI + Ringkasan Nilai per Kategori */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-5">
              <KpiMiniCard
                icon={Gem}
                title="Nilai Katalog"
                value={formatRupiah(summary.totalValue)}
                subtitle={`${summary.totalModels} model perhiasan`}
                onClick={() => setActiveNav('analitik')}
              />
              <KpiMiniCard
                icon={Scale}
                title="Total Berat Perak"
                value={formatGram(summary.totalWeight)}
                subtitle="Tarif Rp 30rb s.d. 35rb/gr"
                onClick={() => setActiveNav('analitik')}
              />
              <KpiMiniCard
                icon={BarChart3}
                title="Omzet Lunas"
                value={formatRupiah(totalRevenue)}
                subtitle={`${completedOrders.length} nota terverifikasi`}
                onClick={() => setActiveNav('penjualan')}
              />
              <KpiMiniCard
                icon={Crown}
                title="Kategori Terlaris"
                value={topSellingCategory?.name || 'Belum ada'}
                subtitle={
                  topSellingCategory
                    ? `${formatGram(topSellingCategory.totalWeightSold)} (${formatRupiah(topSellingCategory.totalRevenue)})`
                    : 'Belum ada penjualan selesai'
                }
                onClick={() => setActiveNav('penjualan')}
              />
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-5 xl:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#1C1821]">
                    Ringkasan Nilai dan Berat per Kategori
                  </h2>
                  <p className="text-xs text-[#645D6E]">
                    Perbandingan nilai aset katalog di seluruh 5 kategori utama Eropa Silver
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNav('analitik')}
                  className="text-xs font-semibold text-[#4A1259] hover:underline"
                >
                  Lihat tabel rinci
                </button>
              </div>

              <div className="flex flex-col gap-3.5">
                {sortedCategories.map((cat, idx) => {
                  const pct = Math.round((cat.totalValue / (summary.totalValue || 1)) * 100);
                  const barColors = [
                    'from-[#4A1259] to-[#76288C]',
                    'from-[#641D78] to-[#9B51B0]',
                    'from-[#7F3694] to-[#B87BC9]',
                    'from-[#4A1259] to-[#9342A8]',
                    'from-[#641D78] to-[#B56EC8]',
                  ];
                  return (
                    <div key={cat.id} className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#1C1821]">
                            {idx + 1}. {cat.name}
                          </span>
                          <span className="rounded-full bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-semibold text-[#645D6E]">
                            {cat.modelCount} Model | {formatGram(cat.totalWeight)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#4A1259]">{pct}%</span>
                          <span className="font-extrabold text-[#4A1259]">
                            {formatRupiah(cat.totalValue)}
                          </span>
                        </div>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FAF8F5]">
                        <div
                          style={{ width: `${Math.max(pct, 4)}%` }}
                          className={`h-full rounded-full bg-gradient-to-r ${barColors[idx % barColors.length]}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {activeNav === 'penjualan' && (
        <section className="flex flex-col gap-5">
          <div className="flex flex-col gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#1C1821]">Laporan Penjualan &amp; Omzet Aktual</h2>
                <p className="text-xs text-[#645D6E]">
                  Filter omzet lunas berdasarkan rentang tanggal dan kanal transaksi (Online / Walk-in POS)
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const r = getMonthRangeIso();
                    setSalesStart(r.start);
                    setSalesEnd(r.end);
                  }}
                  className="rounded-full border border-[#DFD8CE] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#4A1259] hover:border-[#4A1259]"
                >
                  Bulan Ini
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const r = getLastNDaysRangeIso(30);
                    setSalesStart(r.start);
                    setSalesEnd(r.end);
                  }}
                  className="rounded-full border border-[#DFD8CE] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#4A1259] hover:border-[#4A1259]"
                >
                  30 Hari Terakhir
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSalesStart('');
                    setSalesEnd('');
                  }}
                  className="rounded-full border border-[#DFD8CE] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#4A1259] hover:border-[#4A1259]"
                >
                  Semua Data
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#4A1259]">Dari Tanggal</label>
                  <input
                    type="date"
                    value={salesStart}
                    onChange={(e) => setSalesStart(e.target.value)}
                    className="rounded-xl border border-[#E8E2D9] bg-white px-3 py-2 text-xs text-[#1C1821] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#4A1259]">Sampai Tanggal</label>
                  <input
                    type="date"
                    value={salesEnd}
                    onChange={(e) => setSalesEnd(e.target.value)}
                    className="rounded-xl border border-[#E8E2D9] bg-white px-3 py-2 text-xs text-[#1C1821] outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#4A1259]">Kanal</label>
                  <select
                    value={salesChannel}
                    onChange={(e) => setSalesChannel(e.target.value)}
                    className="rounded-xl border border-[#E8E2D9] bg-white px-3 py-2 text-xs text-[#1C1821] outline-none"
                  >
                    <option value="ALL">Semua Kanal</option>
                    <option value="online">Online</option>
                    <option value="walk-in">Walk-in (POS)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/laporan-penjualan?start=${encodeURIComponent(salesStart)}&end=${encodeURIComponent(salesEnd)}&channel=${encodeURIComponent(salesChannel)}&autoprint=1`}
                  className="purple-love-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Cetak / PDF</span>
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    exportSalesExcel({ startDate: salesStart, endDate: salesEnd, channel: salesChannel })
                  }
                  className="lavender-pill-gradient inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#181424]"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>Unduh Excel (.xls)</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-4">
                <p className="text-xs text-[#645D6E]">Omzet Lunas</p>
                <p className="mt-1 text-xl font-extrabold text-[#4A1259]">
                  {formatRupiah(filteredSales.totalRevenue)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-4">
                <p className="text-xs text-[#645D6E]">Transaksi Selesai</p>
                <p className="mt-1 text-xl font-extrabold text-[#1C1821]">{filteredSales.orderCount} Nota</p>
              </div>
              <div className="rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-4">
                <p className="text-xs text-[#645D6E]">Total Gramasi Terjual</p>
                <p className="mt-1 text-xl font-extrabold text-emerald-700">
                  {formatGram(filteredSales.totalWeightSold)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-4">
                <p className="text-xs text-[#645D6E]">Rata-rata per Nota</p>
                <p className="mt-1 text-xl font-extrabold text-[#1C1821]">
                  {formatRupiah(filteredSales.avgOrderValue)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="flex flex-col gap-3 rounded-2xl border border-[#E8E2D9] bg-white p-5 xl:col-span-5">
              <h3 className="text-base font-bold text-[#1C1821]">Penjualan per Kategori</h3>
              <div className="flex flex-col gap-3">
                {filteredSales.categories.map((cat) => (
                  <div key={cat.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1C1821]">
                        {cat.name}{' '}
                        <span className="font-normal text-[#645D6E]">
                          ({cat.qtySold} pcs | {formatGram(cat.totalWeightSold)})
                        </span>
                      </span>
                      <span className="font-bold text-[#4A1259]">
                        {formatRupiah(cat.totalRevenue)} ({cat.pctRevenue}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#FAF8F5]">
                      <div
                        style={{ width: `${Math.max(cat.pctRevenue, cat.totalRevenue > 0 ? 4 : 0)}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#4A1259] to-[#8E4B9E]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E2D9] bg-white p-5 xl:col-span-7">
              <h3 className="mb-3 text-base font-bold text-[#1C1821]">
                Daftar Transaksi Selesai ({filteredSales.orderCount})
              </h3>
              {filteredSales.orders.length === 0 ? (
                <div className="rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] py-10 text-center text-xs text-[#645D6E]">
                  Tidak ada transaksi selesai pada rentang tanggal dan kanal yang dipilih.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8E2D9] font-bold text-[#645D6E] uppercase">
                        <th className="py-2.5 pr-3">Nota &amp; Tanggal</th>
                        <th className="px-3 py-2.5">Pelanggan</th>
                        <th className="px-3 py-2.5">Kanal</th>
                        <th className="px-3 py-2.5 text-right">Total</th>
                        <th className="py-2.5 pl-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEAE2]">
                      {filteredSales.orders.map((ord) => (
                        <tr key={ord.invoiceNo}>
                          <td className="py-3 pr-3">
                            <p className="font-bold text-[#1C1821]">{ord.invoiceNo}</p>
                            <p className="text-[11px] text-[#645D6E]">{ord.date}</p>
                          </td>
                          <td className="px-3 py-3 text-[#1C1821]">{ord.customerName}</td>
                          <td className="px-3 py-3">
                            <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[10px] font-bold text-[#4A1259]">
                              {(ord.channel || 'online') === 'walk-in' ? 'Walk-in' : 'Online'}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-right font-bold text-[#4A1259]">
                            {formatRupiah(ord.totalAmount)}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <button
                              type="button"
                              onClick={() => setReceiptOrder(ord)}
                              className="rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-semibold text-[#1C1821] hover:border-[#4A1259]"
                            >
                              Nota
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {activeNav === 'analitik' && (
        <section className="rounded-2xl border border-[#E8E2D9] bg-white p-5">
          <h2 className="mb-4 text-lg font-bold text-[#1C1821]">Rincian Nilai Inventaris per Kategori</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D9] text-xs font-bold text-[#645D6E] uppercase">
                  <th className="py-3 pr-3">Kategori</th>
                  <th className="px-3 py-3 text-center">Varian Model</th>
                  <th className="px-3 py-3 text-center">Total Stok</th>
                  <th className="px-3 py-3 text-center">Total Berat</th>
                  <th className="px-3 py-3 text-center">Porsi Nilai</th>
                  <th className="py-3 pl-3 text-right">Nilai Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {sortedCategories.map((cat) => {
                  const pct = Math.round((cat.totalValue / (summary.totalValue || 1)) * 100);
                  return (
                    <tr key={cat.id}>
                      <td className="py-3.5 pr-3">
                        <p className="font-bold text-[#1C1821]">{cat.name}</p>
                        <p className="text-xs text-[#645D6E]">{cat.desc}</p>
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-[#1C1821]">
                        {cat.modelCount} Model
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-emerald-700">
                        {cat.totalStock} pcs
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-[#4A4354]">
                        {formatGram(cat.totalWeight)}
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-[#4A1259]">{pct}%</td>
                      <td className="py-3.5 pl-3 text-right font-bold text-[#4A1259]">
                        {formatRupiah(cat.totalValue)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeNav === 'tim' && (
        <section className="flex flex-col gap-5 rounded-2xl border border-[#E8E2D9] bg-white p-5">
          <div>
            <h2 className="text-lg font-bold text-[#1C1821]">Struktur Tim Kasir dan Operasional</h2>
            <p className="text-xs text-[#645D6E]">
              Kelola personel kasir operasional, verifikasi pembayaran, dan layanan potong rantai Eropa Silver
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8E2D9] text-xs font-bold text-[#645D6E] uppercase">
                  <th className="py-3 pr-3">ID Staf</th>
                  <th className="px-3 py-3">Nama Lengkap</th>
                  <th className="px-3 py-3">Posisi dan Tanggung Jawab</th>
                  <th className="px-3 py-3">Jadwal Shift</th>
                  <th className="px-3 py-3">Kontak</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {filteredStaff.map((st) => (
                  <tr key={st.id}>
                    <td className="py-3 pr-3 font-bold text-[#1C1821]">{st.id}</td>
                    <td className="px-3 py-3 font-bold text-[#1C1821]">{st.name}</td>
                    <td className="px-3 py-3 text-[#4A4354]">{st.role}</td>
                    <td className="px-3 py-3 text-xs text-[#645D6E]">{st.shift}</td>
                    <td className="px-3 py-3 text-xs text-[#645D6E]">{st.phone}</td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => toggleStaffStatus(st.id)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          st.status === 'Aktif'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {st.status}
                      </button>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeStaff(st.id)}
                        aria-label={`Hapus ${st.name}`}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-[#FAF8F5]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={handleAddStaff}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
          >
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#4A1259]">Nama Lengkap</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama personel"
                className="rounded-xl border border-[#E8E2D9] bg-white px-3 py-2 text-sm text-[#1C1821] outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#4A1259]">Jabatan</label>
              <input
                type="text"
                required
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="rounded-xl border border-[#E8E2D9] bg-white px-3 py-2 text-sm text-[#1C1821] outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#4A1259]">Jadwal Shift</label>
              <select
                value={newShift}
                onChange={(e) => setNewShift(e.target.value)}
                className="rounded-xl border border-[#E8E2D9] bg-white px-3 py-2 text-sm text-[#1C1821] outline-none"
              >
                <option value="Pagi (08:00 s.d. 16:00)">Pagi (08:00 s.d. 16:00)</option>
                <option value="Siang (13:00 s.d. 21:00)">Siang (13:00 s.d. 21:00)</option>
                <option value="Etalase (09:00 s.d. 17:00)">Etalase (09:00 s.d. 17:00)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#4A1259]">No. Telepon</label>
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="rounded-xl border border-[#E8E2D9] bg-white px-3 py-2 text-sm text-[#1C1821] outline-none"
              />
            </div>
            <button
              type="submit"
              className="purple-love-gradient rounded-xl px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
            >
              Simpan Personel
            </button>
          </form>
        </section>
      )}

      {activeNav === 'ekspor' && (
        <section className="rounded-2xl border border-[#E8E2D9] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <img
                src="/images/logo/logo_128x128.png"
                alt="Eropa Silver"
                className="h-16 w-16 rounded-2xl bg-[#FAF8F5] p-2 object-contain"
              />
              <div>
                <h2 className="text-lg font-bold text-[#1C1821]">Ekspor Daftar Harga Resmi Eropa Silver</h2>
                <p className="text-xs text-[#645D6E]">
                  {summary.totalModels} Model Perhiasan | {formatGram(summary.totalWeight)} |{' '}
                  {formatRupiah(summary.totalValue)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-[#4A1259]">Tanggal Laporan</label>
                <input
                  type="date"
                  value={exportDate}
                  onChange={(e) => setExportDate(e.target.value)}
                  className="rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1821] outline-none"
                />
              </div>
              <Link
                to={`/laporan-harga?date=${encodeURIComponent(exportDate)}&autoprint=1`}
                className="purple-love-gradient rounded-xl px-5 py-2.5 text-xs font-bold text-white"
              >
                Buka &amp; Cetak PDF
              </Link>
              <button
                type="button"
                onClick={() => exportCatalogExcel(exportDate)}
                className="lavender-pill-gradient rounded-xl px-5 py-2.5 text-xs font-bold text-[#181424]"
              >
                Unduh Excel (.xls)
              </button>
            </div>
          </div>
        </section>
      )}
      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </BentoShell>
  );
}
