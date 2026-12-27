import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Scissors, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateCutPrice, formatGram, formatRupiah } from '../data/seedData';

export default function CartModal({ open, onClose, onOrderCreated }) {
  const { data, session, updateCartQty, setCartItemCut, removeFromCart, checkout } = useStore();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(session?.fullName || '');
  const [paymentMethod, setPaymentMethod] = useState('QRIS Eropa Silver');

  if (!open) return null;

  const detailedCart = (data.cart || [])
    .map((c) => {
      const prod = data.catalog.find((p) => p.sku === c.sku);
      if (!prod) return null;
      const cutCalc = prod.bisaDipotong
        ? calculateCutPrice(prod.weight, c.cutWeight || 0, prod.rate)
        : {
            initialWeight: prod.weight,
            cutWeight: 0,
            finalWeight: prod.weight,
            finalPrice: prod.price,
            maxAllowedCut: 0,
          };
      return {
        ...prod,
        qty: c.qty,
        cutWeight: cutCalc.cutWeight,
        finalWeight: cutCalc.finalWeight,
        finalPrice: cutCalc.finalPrice,
        maxAllowedCut: cutCalc.maxAllowedCut,
      };
    })
    .filter(Boolean);

  const totalWeight = detailedCart.reduce((sum, i) => sum + i.finalWeight * i.qty, 0);
  const totalPrice = detailedCart.reduce((sum, i) => sum + i.finalPrice * i.qty, 0);

  const handleCheckout = () => {
    const res = checkout({
      customerName: customerName || session?.fullName || 'Pelanggan',
      paymentMethod,
    });
    if (res.requireAuth) {
      onClose();
      navigate('/login');
      return;
    }
    if (res.ok && res.order) {
      onClose();
      onOrderCreated?.(res.order);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E8E2D9] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#4A1259]" />
            <h2 className="font-serif text-xl font-semibold text-[#1C1821]">
              Keranjang Belanja Perhiasan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="rounded-xl p-1.5 text-[#8C8398] transition hover:bg-[#F4F0EA] hover:text-[#1C1821]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {detailedCart.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <ShoppingBag className="h-10 w-10 text-[#9C92A8]" />
              <p className="text-base font-semibold text-[#1C1821]">Keranjang belanja masih kosong</p>
              <p className="text-xs text-[#645D6E]">
                Pilih perhiasan perak dari kategori Kalung, Gelang, Anting, Cincin, atau Liontin.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-3">
                {detailedCart.map((item) => (
                  <div
                    key={item.sku}
                    className="flex flex-col gap-3 rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.photo}
                          alt={item.model}
                          className="h-14 w-14 rounded-xl border border-[#E8E2D9] object-cover"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#1C1821]">{item.model}</p>
                          <p className="text-xs text-[#645D6E]">
                            {item.sku} ({item.category}) | {formatGram(item.finalWeight)} | Rp {item.rate}.000/gr
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 rounded-xl border border-[#DFD8CE] bg-white px-2 py-1">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.sku, -1)}
                            aria-label="Kurangi jumlah"
                            className="rounded-lg p-1 text-[#645D6E] hover:bg-[#F4F0EA] hover:text-[#1C1821]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-5 text-center text-sm font-bold text-[#1C1821]">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.sku, 1)}
                            aria-label="Tambah jumlah"
                            className="rounded-lg p-1 text-[#645D6E] hover:bg-[#F4F0EA] hover:text-[#1C1821]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="min-w-[100px] text-right">
                          <p className="text-sm font-bold tabular-nums text-[#4A1259]">
                            {formatRupiah(item.finalPrice * item.qty)}
                          </p>
                          <p className="text-[11px] text-[#7A7185]">
                            {formatGram(item.finalWeight * item.qty)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.sku)}
                          aria-label="Hapus item"
                          className="rounded-xl p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {item.bisaDipotong && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DECDE6] bg-white px-3.5 py-2.5 text-xs">
                        <div className="flex items-center gap-2 text-[#4A1259]">
                          <Scissors className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Potong Rantai (opsional, maks {formatGram(item.maxAllowedCut)}):
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            max={item.maxAllowedCut}
                            value={item.cutWeight}
                            onChange={(e) => setCartItemCut(item.sku, e.target.value)}
                            className="w-24 rounded-lg border border-[#DFD8CE] bg-[#FAF8F5] px-2.5 py-1 text-right font-bold text-[#1C1821] outline-none focus:border-[#4A1259] focus:bg-white"
                          />
                          <span className="text-[#645D6E]">gr</span>
                          {item.cutWeight > 0 && (
                            <span className="font-semibold text-emerald-700">
                              Akhir {formatGram(item.finalWeight)}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E8E2D9] bg-[#FAF8F5] p-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A4354]">Nama Pemesan</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={session?.fullName || 'Nama lengkap pemesan'}
                    className="rounded-xl border border-[#DFD8CE] bg-white px-3.5 py-2.5 text-sm text-[#1C1821] outline-none focus:border-[#4A1259]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#4A4354]">Metode Pembayaran</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="rounded-xl border border-[#DFD8CE] bg-white px-3.5 py-2.5 text-sm text-[#1C1821] outline-none focus:border-[#4A1259]"
                  >
                    <option value="QRIS Eropa Silver">QRIS Eropa Silver</option>
                    <option value="Transfer BCA">Transfer Bank BCA</option>
                    <option value="Transfer Mandiri">Transfer Bank Mandiri</option>
                    <option value="Transfer BRI">Transfer Bank BRI</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DECDE6] bg-[#FAF6FC] px-5 py-4">
                <div>
                  <p className="text-xs font-medium text-[#645D6E]">Total Berat Perak</p>
                  <p className="text-base font-bold text-[#1C1821]">{formatGram(totalWeight)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-[#645D6E]">Total Tagihan</p>
                  <p className="text-2xl font-extrabold tabular-nums text-[#4A1259]">
                    {formatRupiah(totalPrice)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E8E2D9] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#DFD8CE] bg-white px-5 py-2.5 text-sm font-semibold text-[#1C1821] transition hover:bg-[#FAF8F5]"
          >
            Tutup
          </button>
          {detailedCart.length > 0 && (
            <button
              type="button"
              onClick={handleCheckout}
              className="rounded-xl bg-[#4A1259] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3A0D47]"
            >
              Buat Pesanan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
