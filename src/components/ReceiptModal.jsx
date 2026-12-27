import React from 'react';
import { Printer, X } from 'lucide-react';
import { formatGram, formatRupiah } from '../data/seedData';

export default function ReceiptModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#E8E2D9] bg-[#FAF8F5] shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-[#E8E2D9] bg-white px-6 py-4">
          <h3 className="font-serif text-lg font-semibold text-[#1C1821]">Nota Transaksi Eropa Silver</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup nota"
            className="rounded-xl p-1.5 text-[#8C8398] transition hover:bg-[#F4F0EA] hover:text-[#1C1821]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="rounded-2xl border border-[#E8E2D9] bg-white p-6 text-[#181424] shadow-xs">
            <div className="flex flex-col items-center gap-1.5 border-b border-dashed border-gray-300 pb-4 text-center">
              <img src="/images/logo/logo_48x48.png" alt="Eropa Silver" className="h-11 w-11 object-contain" />
              <h4 className="text-base font-extrabold tracking-wide text-[#4A0E78]">TOKO EROPA SILVER</h4>
              <p className="text-xs text-gray-500">Spesialis Perhiasan Perak Murni dan Potong Rantai</p>
              <p className="text-xs font-medium text-gray-600">Tanggal Transaksi: {order.date}</p>
            </div>

            <div className="grid grid-cols-2 gap-y-2 border-b border-dashed border-gray-300 py-3.5 text-xs">
              <div>
                <span className="text-gray-500">No. Nota</span>
                <p className="font-bold text-gray-900">{order.invoiceNo}</p>
              </div>
              <div className="text-right">
                <span className="text-gray-500">Pelanggan</span>
                <p className="font-bold text-gray-900">{order.customerName}</p>
              </div>
              <div>
                <span className="text-gray-500">Metode Bayar</span>
                <p className="font-semibold text-gray-800">
                  {order.paymentMethod || 'Transfer Bank'}
                  {order.channel === 'walk-in' ? ' (Walk-in POS)' : ' (Online)'}
                </p>
              </div>
              <div className="text-right">
                <span className="text-gray-500">Status</span>
                <p className="font-bold text-[#6A1B9A]">{order.status}</p>
              </div>
            </div>

            <div className="border-b border-dashed border-gray-300 py-3.5">
              <div className="mb-2 flex justify-between text-[11px] font-bold tracking-wide text-gray-500 uppercase">
                <span>Item Perhiasan</span>
                <span>Subtotal</span>
              </div>
              <div className="flex flex-col gap-2.5">
                {(order.items || []).map((item, idx) => (
                  <div key={`${item.sku}_${idx}`} className="flex items-start justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold text-gray-900">{item.name}</p>
                      <p className="text-[11px] text-gray-500">
                        {item.sku} | {formatGram(item.weight)} x Rp {item.rate}.000 (Qty {item.qty || 1})
                      </p>
                      {Number(item.cutWeight) > 0 && (
                        <p className="text-[11px] font-semibold text-[#6A1B9A]">
                          Potong Rantai: Awal {formatGram(item.initialWeight)}, Dipotong {formatGram(item.cutWeight)}, Akhir {formatGram(item.weight)}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-gray-900">
                      {formatRupiah(item.price * (item.qty || 1))}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5 pt-3.5 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Total Berat Perak</span>
                <strong>{formatGram(order.totalWeight)}</strong>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-[#4A0E78]">
                <span>TOTAL TAGIHAN</span>
                <span>{formatRupiah(order.totalAmount)}</span>
              </div>
              {order.status === 'Menunggu Hitung Ulang' && (
                <p className="mt-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] font-medium text-sky-900">
                  Nominal di atas adalah estimasi awal. Pembayaran dapat dilakukan setelah kasir memotong rantai dan menghitung ulang berat akhir.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="no-print flex items-center justify-end gap-3 border-t border-[#E8E2D9] bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#DFD8CE] bg-white px-5 py-2 text-sm font-semibold text-[#1C1821] hover:bg-[#FAF8F5]"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl bg-[#4A1259] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3A0D47]"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak Nota</span>
          </button>
        </div>
      </div>
    </div>
  );
}
