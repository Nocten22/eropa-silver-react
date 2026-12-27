import React from 'react';
import { Plus, Scissors, ShieldCheck, X } from 'lucide-react';
import { formatGram, formatRupiah } from '../data/seedData';

export default function ProductDetailModal({ item, onClose, onAddCart }) {
  if (!item) return null;

  const outOfStock = Number(item.stock) <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="relative h-72 bg-[#F4F0EA] md:h-auto">
            <img
              src={item.photo}
              alt={`${item.category} ${item.model}`}
              className="h-full w-full object-cover"
            />
            <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#1C1821] shadow-xs backdrop-blur-xs">
              {item.sku}
            </span>
          </div>

          <div className="flex flex-col justify-between gap-5 p-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold tracking-wider text-[#6E657A] uppercase">
                    Kategori {item.category}
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#1C1821]">
                    {item.model}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup detail"
                  className="rounded-xl p-1.5 text-[#8C8398] transition hover:bg-[#F4F0EA] hover:text-[#1C1821]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-col gap-2 rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#645D6E]">Berat Gramasi</span>
                  <strong className="text-[#1C1821]">{formatGram(item.weight)}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#645D6E]">Tarif Dasar</span>
                  <strong className="text-[#1C1821]">Rp {item.rate}.000 per gr</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#645D6E]">Ketersediaan Stok</span>
                  <strong className={outOfStock ? 'text-red-600' : 'text-emerald-700'}>
                    {outOfStock ? 'Habis' : `${item.stock} pcs`}
                  </strong>
                </div>
              </div>

              <div
                className={`flex items-start gap-2.5 rounded-2xl border p-3 text-xs ${
                  item.bisaDipotong
                    ? 'border-[#DECDE6] bg-[#FAF6FC] text-[#4A1259]'
                    : 'border-[#E8E2D9] bg-[#FAF8F5] text-[#645D6E]'
                }`}
              >
                <Scissors className="mt-0.5 h-4 w-4 shrink-0 text-[#4A1259]" />
                <span>
                  {item.bisaDipotong
                    ? 'Model rantai ini dapat dipotong per gram jika kebesaran, dan kasir akan menghitung ulang harga sesuai berat akhir.'
                    : 'Model ini tidak dapat dipotong. Layanan potong perhiasan hanya berlaku untuk Kalung dan Gelang model rantai.'}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#645D6E]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#4A1259]" />
                <span>Perhiasan perak dengan kalkulasi harga transparan standar Eropa Silver.</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#EFEAE2] pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-[#645D6E]">Total Harga</span>
                <span className="text-2xl font-extrabold tabular-nums text-[#4A1259]">
                  {formatRupiah(item.price)}
                </span>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-[#DFD8CE] bg-white py-2.5 text-sm font-semibold text-[#1C1821] transition hover:bg-[#FAF8F5]"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    onAddCart(item.sku);
                    onClose();
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#4A1259] py-2.5 text-sm font-semibold text-white transition hover:bg-[#3A0D47] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Keranjang</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
