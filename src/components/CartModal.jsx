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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#2E2A40] bg-[#16151E] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2E2A40] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#CE93D8]" />
            <h2 className="text-lg font-bold text-white">Keranjang Belanja Perhiasan</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="rounded-xl p-1.5 text-[#A7A0BA] transition hover:bg-[#252233] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {detailedCart.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <ShoppingBag className="h-10 w-10 text-[#726B87]" />
              <p className="text-base font-semibold text-white">Keranjang belanja masih kosong</p>
              <p className="text-xs text-[#A7A0BA]">
                Pilih perhiasan perak dari kategori Kalung, Gelang, Anting, Cincin, atau Liontin.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-3">
                {detailedCart.map((item) => (
                  <div
                    key={item.sku}
                    className="flex flex-col gap-3 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.photo}
                          alt={item.model}
                          className="h-14 w-14 rounded-xl object-cover"
                        />
                        <div>
                          <p className="text-sm font-bold text-white">{item.model}</p>
                          <p className="text-xs text-[#A7A0BA]">
                            {item.sku} ({item.category}) | {formatGram(item.finalWeight)} | Rp {item.rate}.000/gr
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 rounded-xl border border-[#2E2A40] bg-[#16151E] px-2 py-1">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.sku, -1)}
                            aria-label="Kurangi jumlah"
                            className="rounded-lg p-1 text-[#A7A0BA] hover:bg-[#252233] hover:text-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-5 text-center text-sm font-bold text-white">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.sku, 1)}
                            aria-label="Tambah jumlah"
                            className="rounded-lg p-1 text-[#A7A0BA] hover:bg-[#252233] hover:text-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="min-w-[100px] text-right">
                          <p className="text-sm font-bold text-[#E1BEE7]">
                            {formatRupiah(item.finalPrice * item.qty)}
                          </p>
                          <p className="text-[11px] text-[#726B87]">
                            {formatGram(item.finalWeight * item.qty)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.sku)}
                          aria-label="Hapus item"
                          className="rounded-xl p-2 text-[#F87171] transition hover:bg-[#252233]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {item.bisaDipotong && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#AB47BC]/35 bg-[#16151E] px-3.5 py-2.5 text-xs">
                        <div className="flex items-center gap-2 text-[#CE93D8]">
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
                            className="w-24 rounded-lg border border-[#2E2A40] bg-[#1D1B27] px-2.5 py-1 text-right font-bold text-white outline-none focus:border-[#AB47BC]"
                          />
                          <span className="text-[#A7A0BA]">gr</span>
                          {item.cutWeight > 0 && (
                            <span className="font-semibold text-[#34D399]">
                              Akhir {formatGram(item.finalWeight)}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#2E2A40] bg-[#1D1B27] p-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#A7A0BA]">Nama Pemesan</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={session?.fullName || 'Nama lengkap pemesan'}
                    className="rounded-xl border border-[#2E2A40] bg-[#16151E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#AB47BC]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-[#A7A0BA]">Metode Pembayaran</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="rounded-xl border border-[#2E2A40] bg-[#16151E] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#AB47BC]"
                  >
                    <option value="QRIS Eropa Silver">QRIS Eropa Silver</option>
                    <option value="Transfer BCA">Transfer Bank BCA</option>
                    <option value="Transfer Mandiri">Transfer Bank Mandiri</option>
                    <option value="Transfer BRI">Transfer Bank BRI</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#AB47BC]/50 bg-[#252233] px-5 py-4">
                <div>
                  <p className="text-xs font-medium text-[#CE93D8]">Total Berat Perak</p>
                  <p className="text-base font-bold text-white">{formatGram(totalWeight)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-[#CE93D8]">Total Tagihan</p>
                  <p className="text-2xl font-extrabold text-white">{formatRupiah(totalPrice)}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#2E2A40] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#2E2A40] bg-[#1D1B27] px-5 py-2.5 text-sm font-semibold text-[#F8F7FC] transition hover:bg-[#252233]"
          >
            Tutup
          </button>
          {detailedCart.length > 0 && (
            <button
              type="button"
              onClick={handleCheckout}
              className="purple-love-gradient rounded-xl px-6 py-2.5 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
            >
              Buat Pesanan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
