import React from 'react';
import { Plus, Scissors } from 'lucide-react';
import { formatGram, formatRupiah } from '../data/seedData';

export default function ProductCard({ item, onAddCart, onPreview, variant = 'light' }) {
  const outOfStock = Number(item.stock) <= 0;
  const isLight = variant === 'light';

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border transition ${
        isLight
          ? 'border-[#E8E2D9] bg-white hover:border-[#C5B5CE] hover:shadow-md'
          : 'border-[#2E2A40] bg-[#1D1B27] hover:border-[#AB47BC]/60'
      }`}
    >
      <button
        type="button"
        onClick={() => onPreview?.(item)}
        className={`relative aspect-[4/3] w-full overflow-hidden text-left ${
          isLight ? 'bg-[#F3EFE9]' : 'bg-[#13121A]'
        }`}
      >
        <img
          src={item.photo}
          alt={`${item.category} ${item.model}`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        {item.bisaDipotong && (
          <span
            className={`absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${
              isLight
                ? 'bg-[#1C1821]/80 text-white'
                : 'bg-[#16151E]/85 text-[#E1BEE7] border border-[#CE93D8]/35'
            }`}
          >
            <Scissors className="h-3 w-3" />
            <span>Bisa Dipotong</span>
          </span>
        )}
        {outOfStock && (
          <span className="absolute top-3 right-3 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white">
            Stok Habis
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span
              className={`font-semibold tracking-wider uppercase ${
                isLight ? 'text-[#7A7185]' : 'text-[#A7A0BA]'
              }`}
            >
              {item.sku} · {item.category}
            </span>
            <span
              className={`font-medium ${
                outOfStock
                  ? 'text-red-500'
                  : isLight
                    ? 'text-emerald-700'
                    : 'text-[#34D399]'
              }`}
            >
              {outOfStock ? 'Habis' : `Stok ${item.stock}`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onPreview?.(item)}
            className={`text-left text-base font-bold transition ${
              isLight
                ? 'text-[#1C1821] hover:text-[#4A1259]'
                : 'text-[#F8F7FC] hover:text-[#E1BEE7]'
            }`}
          >
            {item.model}
          </button>

          <p className={`text-xs ${isLight ? 'text-[#645D6E]' : 'text-[#A7A0BA]'}`}>
            {formatGram(item.weight)} · Rp {item.rate}.000/gr
          </p>
        </div>

        <div
          className={`flex items-center justify-between gap-3 border-t pt-3 ${
            isLight ? 'border-[#EFEAE2]' : 'border-[#2E2A40]'
          }`}
        >
          <span
            className={`text-lg font-extrabold tabular-nums ${
              isLight ? 'text-[#1C1821]' : 'text-[#E1BEE7]'
            }`}
          >
            {formatRupiah(item.price)}
          </span>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddCart(item.sku)}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
              isLight
                ? 'bg-[#4A1259] text-white hover:bg-[#3A0D47]'
                : 'purple-love-gradient text-white hover:brightness-110'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Keranjang</span>
          </button>
        </div>
      </div>
    </article>
  );
}
