import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, FileSpreadsheet, Printer } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatGram, formatRupiah } from '../data/seedData';
import { getTodayIsoDate } from '../utils/dateUtils';

export default function LaporanHargaPage() {
  const { data, summary, session, exportCatalogExcel } = useStore();
  const [searchParams] = useSearchParams();

  const refDate = searchParams.get('date') || data.referenceDate || getTodayIsoDate();
  const autoPrint = searchParams.get('autoprint') === '1';

  useEffect(() => {
    if (autoPrint) {
      const t = setTimeout(() => window.print(), 400);
      return () => clearTimeout(t);
    }
  }, [autoPrint]);

  const backPath = session?.role === 'kasir' ? '/kasir' : '/owner';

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
              Dokumen Resmi Daftar Harga Eropa Silver
            </span>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => exportCatalogExcel(refDate)}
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
              Dokumen Resmi Katalog dan Daftar Harga Perhiasan
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-wide text-gray-900">TOKO EROPA SILVER</h1>
            <p className="mt-0.5 text-sm text-gray-600">
              Spesialis Perhiasan Perak Murni (Kalung, Gelang, Anting, Cincin, Liontin) dan Layanan Potong Rantai
            </p>
            <div className="mt-3 flex flex-wrap gap-5 rounded-lg border-l-4 border-[#8E24AA] bg-[#F7F6FA] px-4 py-2 text-xs text-gray-800">
              <span>
                <strong>Tanggal Berlaku:</strong> {refDate}
              </span>
              <span>
                <strong>Tarif Dasar:</strong> Rp 30.000/gr dan Rp 35.000/gr
              </span>
            </div>
          </div>
        </header>

        <section className="mt-8 flex flex-col gap-7">
          {summary.categories.map((cat, idx) => (
            <div key={cat.id}>
              <h2 className="mb-2.5 border-l-4 border-[#6A1B9A] pl-3 text-sm font-extrabold text-gray-900 uppercase">
                {cat.code}. Kategori {idx + 1}: {cat.name}
              </h2>
              <table className="w-full border-collapse border border-gray-200 text-xs">
                <thead>
                  <tr className="bg-[#1D1B27] text-white">
                    <th className="border border-gray-300 px-3 py-2 text-center">No</th>
                    <th className="border border-gray-300 px-3 py-2 text-left">Kode SKU</th>
                    <th className="border border-gray-300 px-3 py-2 text-left">Model Perhiasan</th>
                    <th className="border border-gray-300 px-3 py-2 text-center">Berat (gr)</th>
                    <th className="border border-gray-300 px-3 py-2 text-center">Harga/gram</th>
                    <th className="border border-gray-300 px-3 py-2 text-right">Jumlah (Rp)</th>
                  </tr>
                </thead>
                <tbody>
                  {cat.items.map((item, i) => (
                    <tr key={item.sku} className="even:bg-gray-50">
                      <td className="border border-gray-200 px-3 py-2 text-center">{i + 1}</td>
                      <td className="border border-gray-200 px-3 py-2 font-bold">{item.sku}</td>
                      <td className="border border-gray-200 px-3 py-2">{item.model}</td>
                      <td className="border border-gray-200 px-3 py-2 text-center">
                        {formatGram(item.weight, false)}
                      </td>
                      <td className="border border-gray-200 px-3 py-2 text-center">{item.rate}</td>
                      <td className="border border-gray-200 px-3 py-2 text-right font-bold">
                        {formatRupiah(item.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#F3E5F5] font-bold text-[#4A0E78]">
                    <td colSpan={2} className="border border-gray-200 px-3 py-2">
                      Subtotal {cat.name}
                    </td>
                    <td className="border border-gray-200 px-3 py-2">{cat.modelCount} Model</td>
                    <td className="border border-gray-200 px-3 py-2 text-center">
                      {formatGram(cat.totalWeight)}
                    </td>
                    <td className="border border-gray-200 px-3 py-2" />
                    <td className="border border-gray-200 px-3 py-2 text-right">
                      {formatRupiah(cat.totalValue)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ))}
        </section>

        <section className="mt-8">
          <h2 className="mb-3 border-b-2 border-gray-900 pb-1.5 text-base font-extrabold text-gray-900">
            Rekapitulasi Total Inventaris Katalog
          </h2>
          <table className="w-full border-collapse border border-gray-300 text-xs">
            <thead>
              <tr className="bg-[#1D1B27] text-white">
                <th className="border border-gray-300 px-3 py-2 text-left">Kategori Perhiasan</th>
                <th className="border border-gray-300 px-3 py-2 text-center">Jumlah Model</th>
                <th className="border border-gray-300 px-3 py-2 text-center">Total Berat (gr)</th>
                <th className="border border-gray-300 px-3 py-2 text-right">Total Nilai (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {summary.categories.map((cat, idx) => (
                <tr key={cat.id} className="even:bg-gray-50">
                  <td className="border border-gray-200 px-3 py-2 font-bold">
                    {idx + 1}. {cat.name}
                  </td>
                  <td className="border border-gray-200 px-3 py-2 text-center">{cat.modelCount}</td>
                  <td className="border border-gray-200 px-3 py-2 text-center">
                    {formatGram(cat.totalWeight, false)}
                  </td>
                  <td className="border border-gray-200 px-3 py-2 text-right font-bold">
                    {formatRupiah(cat.totalValue)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#4A0E78] font-extrabold text-white">
                <td className="border border-gray-300 px-3 py-2.5">TOTAL KESELURUHAN</td>
                <td className="border border-gray-300 px-3 py-2.5 text-center">
                  {summary.totalModels} Model
                </td>
                <td className="border border-gray-300 px-3 py-2.5 text-center">
                  {formatGram(summary.totalWeight)}
                </td>
                <td className="border border-gray-300 px-3 py-2.5 text-right">
                  {formatRupiah(summary.totalValue)}
                </td>
              </tr>
            </tfoot>
          </table>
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
