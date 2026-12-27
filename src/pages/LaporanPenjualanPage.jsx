import React, { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, FileSpreadsheet, Printer } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatGram, formatRupiah } from '../data/seedData';
import { buildSalesReport } from '../utils/reportUtils';
import { getTodayIsoDate } from '../utils/dateUtils';

export default function LaporanPenjualanPage() {
  const { data, session, exportSalesExcel } = useStore();
  const [searchParams] = useSearchParams();

  const startDate = searchParams.get('start') || '';
  const endDate = searchParams.get('end') || '';
  const channel = searchParams.get('channel') || 'ALL';
  const autoPrint = searchParams.get('autoprint') === '1';

  const report = useMemo(
    () => buildSalesReport(data.orders, { startDate, endDate, channel }),
    [data.orders, startDate, endDate, channel]
  );

  useEffect(() => {
    if (autoPrint) {
      const t = setTimeout(() => window.print(), 400);
      return () => clearTimeout(t);
    }
  }, [autoPrint]);

  const backPath = session?.role === 'kasir' ? '/kasir' : '/owner';
  const periodLabel =
    startDate || endDate ? `${startDate || 'Awal'} s.d. ${endDate || getTodayIsoDate()}` : 'Semua Periode';
  const channelLabel =
    channel === 'walk-in' ? 'Walk-in (POS)' : channel === 'online' ? 'Online' : 'Semua Kanal';

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-gray-900">
      <div className="no-print border-b border-[#E8E2D9] bg-white px-4 py-3 text-[#1C1821] sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to={backPath}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1821] hover:border-[#4A1259]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Dashboard</span>
            </Link>
            <span className="text-sm font-bold text-[#4A1259]">
              Laporan Resmi Penjualan &amp; Omzet Eropa Silver
            </span>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => exportSalesExcel({ startDate, endDate, channel })}
              className="flex items-center gap-1.5 rounded-xl border border-[#DFD8CE] bg-white px-4 py-2 text-xs font-semibold text-[#1C1821] hover:border-[#4A1259]"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#4A1259]" />
              <span>Unduh Excel (.xls)</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-xl bg-[#4A1259] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3A0D47]"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak atau Simpan PDF</span>
            </button>
          </div>
        </div>
      </div>

      <main className="print-sheet mx-auto my-8 max-w-5xl rounded-2xl border border-[#E8E2D9] bg-white p-8 shadow-sm sm:p-10">
        <header className="flex flex-wrap items-center gap-6 border-b-2 border-[#6A1B9A] pb-6">
          <img
            src="/images/logo/logo_128x128.png"
            alt="Eropa Silver"
            className="h-24 w-24 object-contain"
          />
          <div className="flex-1">
            <p className="text-xs font-extrabold tracking-widest text-[#6A1B9A] uppercase">
              Dokumen Resmi Rekapitulasi Penjualan dan Omzet
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-wide text-gray-900">TOKO EROPA SILVER</h1>
            <p className="mt-0.5 text-sm text-gray-600">
              Laporan Penjualan Lunas Terverifikasi (Online &amp; Walk-in POS)
            </p>
            <div className="mt-3 flex flex-wrap gap-5 rounded-lg border-l-4 border-[#8E24AA] bg-[#F7F6FA] px-4 py-2 text-xs text-gray-800">
              <span>
                <strong>Periode:</strong> {periodLabel}
              </span>
              <span>
                <strong>Kanal:</strong> {channelLabel}
              </span>
              <span>
                <strong>Tanggal Cetak:</strong> {getTodayIsoDate()}
              </span>
            </div>
          </div>
        </header>

        <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5">
            <p className="text-[11px] font-semibold text-gray-500">Total Omzet Lunas</p>
            <p className="mt-1 text-lg font-extrabold text-[#4A0E78]">{formatRupiah(report.totalRevenue)}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5">
            <p className="text-[11px] font-semibold text-gray-500">Transaksi Selesai</p>
            <p className="mt-1 text-lg font-extrabold text-gray-900">{report.orderCount} Nota</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5">
            <p className="text-[11px] font-semibold text-gray-500">Total Gramasi Terjual</p>
            <p className="mt-1 text-lg font-extrabold text-gray-900">{formatGram(report.totalWeightSold)}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5">
            <p className="text-[11px] font-semibold text-gray-500">Rata-rata per Nota</p>
            <p className="mt-1 text-lg font-extrabold text-gray-900">{formatRupiah(report.avgOrderValue)}</p>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="mb-3 border-l-4 border-[#6A1B9A] pl-3 text-sm font-extrabold text-gray-900 uppercase">
            Ringkasan Penjualan per Kategori
          </h2>
          <table className="w-full border-collapse border border-gray-200 text-xs">
            <thead>
              <tr className="bg-[#1D1B27] text-white">
                <th className="border border-gray-300 px-3 py-2 text-left">Kategori</th>
                <th className="border border-gray-300 px-3 py-2 text-center">Qty Terjual</th>
                <th className="border border-gray-300 px-3 py-2 text-center">Berat Terjual</th>
                <th className="border border-gray-300 px-3 py-2 text-center">Porsi Omzet</th>
                <th className="border border-gray-300 px-3 py-2 text-right">Total Omzet (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {report.categories.map((cat) => (
                <tr key={cat.id} className="even:bg-gray-50">
                  <td className="border border-gray-200 px-3 py-2 font-bold">{cat.name}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center">{cat.qtySold} pcs</td>
                  <td className="border border-gray-200 px-3 py-2 text-center">
                    {formatGram(cat.totalWeightSold)}
                  </td>
                  <td className="border border-gray-200 px-3 py-2 text-center">{cat.pctRevenue}%</td>
                  <td className="border border-gray-200 px-3 py-2 text-right font-bold">
                    {formatRupiah(cat.totalRevenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mt-8">
          <h2 className="mb-3 border-l-4 border-[#6A1B9A] pl-3 text-sm font-extrabold text-gray-900 uppercase">
            Rincian Transaksi Selesai ({report.orderCount} Nota)
          </h2>
          {report.orders.length === 0 ? (
            <p className="rounded-xl border border-gray-200 bg-gray-50 py-8 text-center text-xs text-gray-500">
              Tidak ada transaksi selesai pada periode dan kanal yang dipilih.
            </p>
          ) : (
            <table className="w-full border-collapse border border-gray-200 text-xs">
              <thead>
                <tr className="bg-[#1D1B27] text-white">
                  <th className="border border-gray-300 px-3 py-2 text-left">No. Nota</th>
                  <th className="border border-gray-300 px-3 py-2 text-center">Tanggal</th>
                  <th className="border border-gray-300 px-3 py-2 text-left">Pelanggan</th>
                  <th className="border border-gray-300 px-3 py-2 text-left">Kanal &amp; Metode</th>
                  <th className="border border-gray-300 px-3 py-2 text-center">Berat</th>
                  <th className="border border-gray-300 px-3 py-2 text-right">Total (Rp)</th>
                </tr>
              </thead>
              <tbody>
                {report.orders.map((ord) => (
                  <tr key={ord.invoiceNo} className="even:bg-gray-50">
                    <td className="border border-gray-200 px-3 py-2 font-bold">{ord.invoiceNo}</td>
                    <td className="border border-gray-200 px-3 py-2 text-center">{ord.date}</td>
                    <td className="border border-gray-200 px-3 py-2">{ord.customerName}</td>
                    <td className="border border-gray-200 px-3 py-2">
                      {(ord.channel || 'online') === 'walk-in' ? 'Walk-in' : 'Online'} ({ord.paymentMethod})
                    </td>
                    <td className="border border-gray-200 px-3 py-2 text-center">
                      {formatGram(ord.totalWeight)}
                    </td>
                    <td className="border border-gray-200 px-3 py-2 text-right font-bold">
                      {formatRupiah(ord.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[#4A0E78] font-extrabold text-white">
                  <td colSpan={4} className="border border-gray-300 px-3 py-2.5">
                    TOTAL OMZET PERIODE
                  </td>
                  <td className="border border-gray-300 px-3 py-2.5 text-center">
                    {formatGram(report.totalWeightSold)}
                  </td>
                  <td className="border border-gray-300 px-3 py-2.5 text-right">
                    {formatRupiah(report.totalRevenue)}
                  </td>
                </tr>
              </tfoot>
            </table>
          )}
        </section>

        <footer className="mt-12 grid grid-cols-2 gap-8 text-center text-xs">
          <div>
            <p className="text-gray-600">Disiapkan Oleh,</p>
            <p className="mt-1 mb-14 font-bold text-gray-900">Kasir Operasional Eropa Silver</p>
            <p className="font-extrabold text-gray-900 underline">( Rina Marlina )</p>
            <p className="text-gray-500">Divisi Kasir dan Operasional</p>
          </div>
          <div>
            <p className="text-gray-600">Disahkan Oleh,</p>
            <p className="mt-1 mb-14 font-bold text-gray-900">Pemilik Toko Eropa Silver</p>
            <p className="font-extrabold text-gray-900 underline">( H. Hendra Wijaya )</p>
            <p className="text-gray-500">Pimpinan Utama</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
