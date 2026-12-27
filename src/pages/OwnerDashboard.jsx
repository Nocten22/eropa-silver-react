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
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5 xl:col-span-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#F8F7FC]">Nilai Aset Katalog</span>
                <button
                  type="button"
                  onClick={() => setActiveNav('analitik')}
                  className="rounded-full bg-[#252233] px-3 py-1 text-[11px] font-medium text-[#A7A0BA] hover:text-white"
                >
                  Rincian
                </button>
              </div>

              <div>
                <p className="text-2xl font-bold text-white sm:text-3xl">{formatRupiah(summary.totalValue)}</p>
                <p className="mt-1 text-xs text-[#A7A0BA]">
                  Total {formatGram(summary.totalWeight)} perak murni di 5 kategori
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex h-9 w-full gap-1.5">
                  {sortedCategories.slice(0, 3).map((cat, idx) => {
                    const pct = Math.round((cat.totalValue / (summary.totalValue || 1)) * 100);
                    const colors = ['bg-[#8E24AA]', 'bg-[#BA68C8]', 'bg-[#E1BEE7]'];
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
                <div className="flex justify-between text-[11px] font-semibold text-[#A7A0BA]">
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
                <span className="text-xs font-bold tracking-wider text-[#CE93D8] uppercase">
                  Performa dan Ekspor Resmi
                </span>
                <input
                  type="date"
                  value={exportDate}
                  onChange={(e) => setExportDate(e.target.value)}
                  className="rounded-full border border-[#3A3256] bg-[#16151E] px-3 py-1 text-xs font-semibold text-[#E1BEE7] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#A7A0BA]">Omzet Lunas Terverifikasi</p>
                  <p className="mt-1 text-2xl font-extrabold text-white">{formatRupiah(totalRevenue)}</p>
                  <p className="mt-0.5 text-xs font-semibold text-[#34D399]">
                    {completedOrders.length} transaksi selesai
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#A7A0BA]">Total Berat Inventaris</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#E1BEE7]">
                    {formatGram(summary.totalWeight)}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#CE93D8]">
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
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5 xl:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#F8F7FC]">Tim Kasir dan Operasional</h2>
                <span className="rounded-full bg-[#252233] px-2.5 py-1 text-[11px] font-semibold text-[#CE93D8]">
                  {data.staff.length} Personel
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {data.staff.slice(0, 2).map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#352F4D] bg-[#252233] p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">
                        {st.name} ({st.id})
                      </p>
                      <p className="truncate text-[11px] text-[#CE93D8]">{st.role}</p>
                      <p className="text-[10px] text-[#A7A0BA]">{st.shift}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-[#34D399]">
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

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5 xl:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Ringkasan Nilai dan Berat per Kategori
                  </h2>
                  <p className="text-xs text-[#A7A0BA]">
                    Perbandingan nilai aset katalog di seluruh 5 kategori utama Eropa Silver
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNav('analitik')}
                  className="text-xs font-semibold text-[#CE93D8] hover:underline"
                >
                  Lihat tabel rinci
                </button>
              </div>

              <div className="flex flex-col gap-3.5">
                {sortedCategories.map((cat, idx) => {
                  const pct = Math.round((cat.totalValue / (summary.totalValue || 1)) * 100);
                  const barColors = [
                    'from-[#6A1B9A] to-[#AB47BC]',
                    'from-[#8E24AA] to-[#CE93D8]',
                    'from-[#AB47BC] to-[#E1BEE7]',
                    'from-[#6A1B9A] to-[#BA68C8]',
                    'from-[#8E24AA] to-[#E1BEE7]',
                  ];
                  return (
                    <div key={cat.id} className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">
                            {idx + 1}. {cat.name}
                          </span>
                          <span className="rounded-full bg-[#252233] px-2 py-0.5 text-[11px] font-semibold text-[#A7A0BA]">
                            {cat.modelCount} Model | {formatGram(cat.totalWeight)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#CE93D8]">{pct}%</span>
                          <span className="font-extrabold text-[#E1BEE7]">
                            {formatRupiah(cat.totalValue)}
                          </span>
                        </div>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#252233]">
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
          <div className="flex flex-col gap-4 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">Laporan Penjualan &amp; Omzet Aktual</h2>
                <p className="text-xs text-[#A7A0BA]">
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
                  className="rounded-full border border-[#352F4D] bg-[#252233] px-3 py-1 text-xs font-semibold text-[#E1BEE7] hover:border-[#AB47BC]"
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
                  className="rounded-full border border-[#352F4D] bg-[#252233] px-3 py-1 text-xs font-semibold text-[#E1BEE7] hover:border-[#AB47BC]"
                >
                  30 Hari Terakhir
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSalesStart('');
                    setSalesEnd('');
                  }}
                  className="rounded-full border border-[#352F4D] bg-[#252233] px-3 py-1 text-xs font-semibold text-[#E1BEE7] hover:border-[#AB47BC]"
                >
                  Semua Data
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-[#2E2A40] bg-[#16151E] p-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#CE93D8]">Dari Tanggal</label>
                  <input
                    type="date"
                    value={salesStart}
                    onChange={(e) => setSalesStart(e.target.value)}
                    className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#CE93D8]">Sampai Tanggal</label>
                  <input
                    type="date"
                    value={salesEnd}
                    onChange={(e) => setSalesEnd(e.target.value)}
                    className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold text-[#CE93D8]">Kanal</label>
                  <select
                    value={salesChannel}
                    onChange={(e) => setSalesChannel(e.target.value)}
                    className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-3 py-2 text-xs text-white outline-none"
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
              <div className="rounded-2xl border border-[#2E2A40] bg-[#16151E] p-4">
                <p className="text-xs text-[#A7A0BA]">Omzet Lunas</p>
                <p className="mt-1 text-xl font-extrabold text-[#E1BEE7]">
                  {formatRupiah(filteredSales.totalRevenue)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#2E2A40] bg-[#16151E] p-4">
                <p className="text-xs text-[#A7A0BA]">Transaksi Selesai</p>
                <p className="mt-1 text-xl font-extrabold text-white">{filteredSales.orderCount} Nota</p>
              </div>
              <div className="rounded-2xl border border-[#2E2A40] bg-[#16151E] p-4">
                <p className="text-xs text-[#A7A0BA]">Total Gramasi Terjual</p>
                <p className="mt-1 text-xl font-extrabold text-[#34D399]">
                  {formatGram(filteredSales.totalWeightSold)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#2E2A40] bg-[#16151E] p-4">
                <p className="text-xs text-[#A7A0BA]">Rata-rata per Nota</p>
                <p className="mt-1 text-xl font-extrabold text-white">
                  {formatRupiah(filteredSales.avgOrderValue)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="flex flex-col gap-3 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5 xl:col-span-5">
              <h3 className="text-base font-bold text-white">Penjualan per Kategori</h3>
              <div className="flex flex-col gap-3">
                {filteredSales.categories.map((cat) => (
                  <div key={cat.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">
                        {cat.name}{' '}
                        <span className="font-normal text-[#A7A0BA]">
                          ({cat.qtySold} pcs | {formatGram(cat.totalWeightSold)})
                        </span>
                      </span>
                      <span className="font-bold text-[#E1BEE7]">
                        {formatRupiah(cat.totalRevenue)} ({cat.pctRevenue}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#252233]">
                      <div
                        style={{ width: `${Math.max(cat.pctRevenue, cat.totalRevenue > 0 ? 4 : 0)}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#6A1B9A] to-[#CE93D8]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5 xl:col-span-7">
              <h3 className="mb-3 text-base font-bold text-white">
                Daftar Transaksi Selesai ({filteredSales.orderCount})
              </h3>
              {filteredSales.orders.length === 0 ? (
                <div className="rounded-xl border border-[#2E2A40] bg-[#16151E] py-10 text-center text-xs text-[#A7A0BA]">
                  Tidak ada transaksi selesai pada rentang tanggal dan kanal yang dipilih.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#2E2A40] font-bold text-[#A7A0BA] uppercase">
                        <th className="py-2.5 pr-3">Nota &amp; Tanggal</th>
                        <th className="px-3 py-2.5">Pelanggan</th>
                        <th className="px-3 py-2.5">Kanal</th>
                        <th className="px-3 py-2.5 text-right">Total</th>
                        <th className="py-2.5 pl-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2E2A40]/70">
                      {filteredSales.orders.map((ord) => (
                        <tr key={ord.invoiceNo}>
                          <td className="py-3 pr-3">
                            <p className="font-bold text-white">{ord.invoiceNo}</p>
                            <p className="text-[11px] text-[#A7A0BA]">{ord.date}</p>
                          </td>
                          <td className="px-3 py-3 text-white">{ord.customerName}</td>
                          <td className="px-3 py-3">
                            <span className="rounded-full bg-[#252233] px-2.5 py-0.5 text-[10px] font-bold text-[#CE93D8]">
                              {(ord.channel || 'online') === 'walk-in' ? 'Walk-in' : 'Online'}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-right font-bold text-[#E1BEE7]">
                            {formatRupiah(ord.totalAmount)}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            <button
                              type="button"
                              onClick={() => setReceiptOrder(ord)}
                              className="rounded-lg border border-[#2E2A40] bg-[#16151E] px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#AB47BC]"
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
        <section className="rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5">
          <h2 className="mb-4 text-lg font-bold text-white">Rincian Nilai Inventaris per Kategori</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#2E2A40] text-xs font-bold text-[#A7A0BA] uppercase">
                  <th className="py-3 pr-3">Kategori</th>
                  <th className="px-3 py-3 text-center">Varian Model</th>
                  <th className="px-3 py-3 text-center">Total Stok</th>
                  <th className="px-3 py-3 text-center">Total Berat</th>
                  <th className="px-3 py-3 text-center">Porsi Nilai</th>
                  <th className="py-3 pl-3 text-right">Nilai Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E2A40]/70">
                {sortedCategories.map((cat) => {
                  const pct = Math.round((cat.totalValue / (summary.totalValue || 1)) * 100);
                  return (
                    <tr key={cat.id}>
                      <td className="py-3.5 pr-3">
                        <p className="font-bold text-white">{cat.name}</p>
                        <p className="text-xs text-[#A7A0BA]">{cat.desc}</p>
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-white">
                        {cat.modelCount} Model
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-[#34D399]">
                        {cat.totalStock} pcs
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-[#D4D7DF]">
                        {formatGram(cat.totalWeight)}
                      </td>
                      <td className="px-3 py-3.5 text-center font-semibold text-[#CE93D8]">{pct}%</td>
                      <td className="py-3.5 pl-3 text-right font-bold text-[#E1BEE7]">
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
        <section className="flex flex-col gap-5 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-5">
          <div>
            <h2 className="text-lg font-bold text-white">Struktur Tim Kasir dan Operasional</h2>
            <p className="text-xs text-[#A7A0BA]">
              Kelola personel kasir operasional, verifikasi pembayaran, dan layanan potong rantai Eropa Silver
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#2E2A40] text-xs font-bold text-[#A7A0BA] uppercase">
                  <th className="py-3 pr-3">ID Staf</th>
                  <th className="px-3 py-3">Nama Lengkap</th>
                  <th className="px-3 py-3">Posisi dan Tanggung Jawab</th>
                  <th className="px-3 py-3">Jadwal Shift</th>
                  <th className="px-3 py-3">Kontak</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E2A40]/70">
                {filteredStaff.map((st) => (
                  <tr key={st.id}>
                    <td className="py-3 pr-3 font-bold text-white">{st.id}</td>
                    <td className="px-3 py-3 font-bold text-white">{st.name}</td>
                    <td className="px-3 py-3 text-[#D4D7DF]">{st.role}</td>
                    <td className="px-3 py-3 text-xs text-[#A7A0BA]">{st.shift}</td>
                    <td className="px-3 py-3 text-xs text-[#A7A0BA]">{st.phone}</td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => toggleStaffStatus(st.id)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          st.status === 'Aktif'
                            ? 'bg-emerald-500/15 text-[#34D399]'
                            : 'bg-amber-500/15 text-[#FBBF24]'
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
                        className="rounded-lg p-1.5 text-[#F87171] hover:bg-[#252233]"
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
            className="grid grid-cols-1 gap-3 rounded-2xl border border-[#2E2A40] bg-[#16151E] p-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
          >
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#CE93D8]">Nama Lengkap</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama personel"
                className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#CE93D8]">Jabatan</label>
              <input
                type="text"
                required
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#CE93D8]">Jadwal Shift</label>
              <select
                value={newShift}
                onChange={(e) => setNewShift(e.target.value)}
                className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-3 py-2 text-sm text-white outline-none"
              >
                <option value="Pagi (08:00 s.d. 16:00)">Pagi (08:00 s.d. 16:00)</option>
                <option value="Siang (13:00 s.d. 21:00)">Siang (13:00 s.d. 21:00)</option>
                <option value="Etalase (09:00 s.d. 17:00)">Etalase (09:00 s.d. 17:00)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#CE93D8]">No. Telepon</label>
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-3 py-2 text-sm text-white outline-none"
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
        <section className="rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-6">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <img
                src="/images/logo/logo_128x128.png"
                alt="Eropa Silver"
                className="h-16 w-16 rounded-2xl bg-[#252233] p-2 object-contain"
              />
              <div>
                <h2 className="text-lg font-bold text-white">Ekspor Daftar Harga Resmi Eropa Silver</h2>
                <p className="text-xs text-[#A7A0BA]">
                  {summary.totalModels} Model Perhiasan | {formatGram(summary.totalWeight)} |{' '}
                  {formatRupiah(summary.totalValue)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-[#CE93D8]">Tanggal Laporan</label>
                <input
                  type="date"
                  value={exportDate}
                  onChange={(e) => setExportDate(e.target.value)}
                  className="rounded-xl border border-[#2E2A40] bg-[#16151E] px-3 py-2 text-sm text-white outline-none"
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
