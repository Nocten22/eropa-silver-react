import React from 'react';
import { Plus, Scissors, ShieldCheck, X } from 'lucide-react';
import { formatGram, formatRupiah } from '../data/seedData';

export default function ProductDetailModal({ item, onClose, onAddCart }) {
  if (!item) return null;

  const outOfStock = Number(item.stock) <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#2E2A40] bg-[#16151E] shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="relative h-72 bg-[#0F0E14] md:h-auto">
            <img
              src={item.photo}
              alt={`${item.category} ${item.model}`}
              className="h-full w-full object-cover"
            />
            <span className="absolute top-4 left-4 rounded-full bg-[#16151E]/85 px-3 py-1 text-xs font-bold text-[#E1BEE7] backdrop-blur-sm">
              {item.sku}
            </span>
          </div>

          <div className="flex flex-col justify-between gap-5 p-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold tracking-wider text-[#CE93D8] uppercase">
                    Kategori {item.category}
                  </span>
                  <h2 className="mt-1 text-xl font-extrabold text-white">{item.model}</h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup detail"
                  className="rounded-xl p-1.5 text-[#A7A0BA] transition hover:bg-[#252233] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-col gap-2 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#A7A0BA]">Berat Gramasi</span>
                  <strong className="text-white">{formatGram(item.weight)}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#A7A0BA]">Tarif Dasar</span>
                  <strong className="text-white">Rp {item.rate}.000 per gr</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#A7A0BA]">Ketersediaan Stok</span>
                  <strong className={outOfStock ? 'text-[#F87171]' : 'text-[#34D399]'}>
                    {outOfStock ? 'Habis' : `${item.stock} pcs`}
                  </strong>
                </div>
              </div>

              <div
                className={`flex items-start gap-2.5 rounded-2xl border p-3 text-xs ${
                  item.bisaDipotong
                    ? 'border-[#AB47BC]/45 bg-[#4A0E78]/25 text-[#F3E5F5]'
                    : 'border-[#2E2A40] bg-[#1D1B27] text-[#A7A0BA]'
                }`}
              >
                <Scissors className="mt-0.5 h-4 w-4 shrink-0 text-[#CE93D8]" />
                <span>
                  {item.bisaDipotong
                    ? 'Model rantai ini dapat dipotong per gram jika kebesaran, dan kasir akan menghitung ulang harga sesuai berat akhir.'
                    : 'Model ini tidak dapat dipotong. Layanan potong perhiasan hanya berlaku untuk Kalung dan Gelang model rantai.'}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#A7A0BA]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#CE93D8]" />
                <span>Perak murni 925 dengan kalkulasi harga transparan standar Eropa Silver.</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#2E2A40] pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-[#A7A0BA]">Total Harga</span>
                <span className="text-2xl font-extrabold text-[#E1BEE7]">{formatRupiah(item.price)}</span>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-[#2E2A40] bg-[#1D1B27] py-2.5 text-sm font-semibold text-[#F8F7FC] transition hover:bg-[#252233]"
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
                  className="purple-love-gradient flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-40"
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
