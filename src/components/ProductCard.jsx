import React from 'react';
import { Eye, Plus, Scissors } from 'lucide-react';
import { formatGram, formatRupiah } from '../data/seedData';

export default function ProductCard({ item, onAddCart, onPreview }) {
  const outOfStock = Number(item.stock) <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#2E2A40] bg-[#1D1B27] transition hover:border-[#AB47BC]/70 hover:shadow-xl">
      <div className="relative h-52 w-full overflow-hidden bg-[#13121A]">
        <img
          src={item.photo}
          alt={`${item.category} ${item.model}`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full border border-[#AB47BC]/40 bg-[#16151E]/85 px-2.5 py-1 text-[11px] font-bold text-[#E1BEE7] backdrop-blur-sm">
            {item.sku}
          </span>
          <span className="rounded-full border border-[#2E2A40] bg-[#16151E]/85 px-2.5 py-1 text-[11px] font-semibold text-[#D4D7DF] backdrop-blur-sm">
            {item.category}
          </span>
        </div>
        {item.bisaDipotong && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full border border-[#CE93D8]/50 bg-[#4A0E78]/90 px-2.5 py-1 text-[10px] font-bold text-[#F3E5F5] backdrop-blur-sm">
            <Scissors className="h-3 w-3" />
            <span>Bisa Dipotong</span>
          </span>
        )}
        {onPreview && (
          <button
            type="button"
            onClick={() => onPreview(item)}
            className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full border border-[#2E2A40] bg-[#16151E]/85 px-3 py-1.5 text-xs font-semibold text-[#F8F7FC] opacity-90 backdrop-blur-sm transition hover:border-[#CE93D8] hover:opacity-100"
          >
            <Eye className="h-3.5 w-3.5 text-[#CE93D8]" />
            <span>Detail</span>
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[#252233] px-2.5 py-0.5 text-[11px] font-semibold text-[#CE93D8]">
              {item.badge || 'Perak 925'}
            </span>
            <span className={`text-xs font-semibold ${outOfStock ? 'text-[#F87171]' : 'text-[#34D399]'}`}>
              {outOfStock ? 'Stok Habis' : `Stok ${item.stock} pcs`}
            </span>
          </div>

          <h3 className="text-base font-bold text-[#F8F7FC]">{item.model}</h3>

          <div className="flex items-center justify-between text-xs text-[#A7A0BA]">
            <span>Berat {formatGram(item.weight)}</span>
            <span>Tarif Rp {item.rate}.000 per gr</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#2E2A40] pt-3">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#726B87]">Harga Koleksi</span>
            <span className="text-lg font-extrabold text-[#E1BEE7]">{formatRupiah(item.price)}</span>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddCart(item.sku)}
            className="purple-love-gradient flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Keranjang</span>
          </button>
        </div>
      </div>
    </article>
  );
}
