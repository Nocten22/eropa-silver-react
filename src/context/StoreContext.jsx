import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CATEGORIES,
  DEMO_PASSWORDS,
  DEMO_USERS,
  INITIAL_CATALOG,
  INITIAL_STAFF,
  POTONG_STAGES,
  buildCatalogSummary,
  calculateCutPrice,
  calculateJewelryPrice,
  createInitialOrders,
  createInitialPotongOrders,
  formatGram,
  formatRupiah,
} from '../data/seedData';
import { getTodayIsoDate } from '../utils/dateUtils';
import {
  applyPotongRecalculation,
  buildCheckoutResult,
  buildStandalonePotongResult,
  buildWalkInOrderResult,
  normalizeStoreData,
} from '../utils/orderUtils';
import { buildSalesExcelHtml, buildSalesReport } from '../utils/reportUtils';
import { getDefaultPhotoForCategory } from '../utils/imageUtils';

const STORAGE_KEY = 'EROPA_SILVER_REACT_DATA_V2';
const SESSION_KEY = 'EROPA_SILVER_REACT_SESSION_V1';
const MEMBERS_KEY = 'EROPA_SILVER_REACT_MEMBERS_V1';

const StoreContext = createContext(null);

function createInitialData() {
  const today = new Date();
  return {
    referenceDate: getTodayIsoDate(today),
    catalog: structuredClone(INITIAL_CATALOG),
    orders: createInitialOrders(today),
    potongOrders: createInitialPotongOrders(today),
    staff: structuredClone(INITIAL_STAFF),
    cart: [
      { sku: 'KLG-02', qty: 1, cutWeight: 0 },
      { sku: 'CNC-01', qty: 1, cutWeight: 0 },
    ],
  };
}

function loadInitialData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.catalog) && Array.isArray(parsed.potongOrders)) {
        return normalizeStoreData(parsed, getTodayIsoDate());
      }
    }
  } catch (e) {
    console.warn('Fallback ke data awal:', e);
  }
  return createInitialData();
}

function loadInitialSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.role === 'admin') {
        return { ...DEMO_USERS.kasir };
      }
      return parsed;
    }
  } catch (e) {
    console.warn('Gagal membaca sesi:', e);
  }
  return null;
}

function loadMembers() {
  try {
    const raw = localStorage.getItem(MEMBERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }) {
  const [data, setData] = useState(loadInitialData);
  const [session, setSession] = useState(loadInitialSession);
  const [members, setMembers] = useState(loadMembers);
  const [toasts, setToasts] = useState([]);

  const notify = (title, message, type = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Gagal menyimpan data:', e);
      if (e?.name === 'QuotaExceededError' || e?.code === 22) {
        notify(
          'Penyimpanan Penuh',
          'Ukuran foto/data melebihi batas browser. Gunakan foto lebih kecil atau reset data.',
          'warning'
        );
      }
    }
  }, [data]);

  useEffect(() => {
    try {
      if (session) {
        const serialized = JSON.stringify(session);
        sessionStorage.setItem(SESSION_KEY, serialized);
        localStorage.setItem(SESSION_KEY, serialized);
      } else {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(SESSION_KEY);
      }
    } catch (e) {
      console.error('Gagal menyimpan sesi:', e);
    }
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
    } catch (e) {
      console.error('Gagal menyimpan member:', e);
    }
  }, [members]);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const login = (email, password) => {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized || !password) {
      return { ok: false, message: 'Alamat email dan kata sandi wajib diisi.' };
    }

    if (normalized === 'rina.admin@eropasilver.id' || normalized === 'rina.kasir@eropasilver.id') {
      if (DEMO_PASSWORDS[normalized] !== password) {
        return { ok: false, message: 'Kata sandi tidak sesuai. Silakan periksa kembali.' };
      }
      setSession(DEMO_USERS.kasir);
      notify('Berhasil Masuk', `Selamat datang kembali, ${DEMO_USERS.kasir.fullName}.`);
      return { ok: true, account: DEMO_USERS.kasir };
    }

    const demoAcc = Object.values(DEMO_USERS).find((u) => u.email.toLowerCase() === normalized);
    if (demoAcc) {
      if (DEMO_PASSWORDS[normalized] !== password) {
        return { ok: false, message: 'Kata sandi tidak sesuai. Silakan periksa kembali.' };
      }
      setSession(demoAcc);
      notify('Berhasil Masuk', `Selamat datang kembali, ${demoAcc.fullName}.`);
      return { ok: true, account: demoAcc };
    }

    const foundMember = members.find((m) => m.user.email.toLowerCase() === normalized);
    if (!foundMember) {
      return { ok: false, message: 'Email belum terdaftar. Silakan daftar sebagai member terlebih dahulu.' };
    }
    if (foundMember.password !== password) {
      return { ok: false, message: 'Kata sandi tidak sesuai. Silakan periksa kembali.' };
    }
    setSession(foundMember.user);
    notify('Berhasil Masuk', `Selamat datang kembali, ${foundMember.user.fullName}.`);
    return { ok: true, account: foundMember.user };
  };

  const registerMember = ({ firstName, lastName, email, phone, password }) => {
    const normalized = String(email || '').trim().toLowerCase();
    const fullName = `${firstName || ''} ${lastName || ''}`.trim() || 'Pelanggan Baru';
    const userObj = {
      id: `#ES-${Math.floor(2600 + Math.random() * 900)}`,
      name: (firstName || fullName.split(' ')[0] || 'Member').trim(),
      fullName,
      phone: phone || '',
      role: 'pelanggan',
      roleLabel: 'Pelanggan Member',
      workspaceName: 'Member Eropa Silver',
      email: normalized || 'member@eropasilver.id',
      dashboardPath: '/pelanggan',
    };

    setMembers((prev) => [
      ...prev.filter((m) => m.user.email.toLowerCase() !== userObj.email.toLowerCase()),
      { user: userObj, password },
    ]);
    setSession(userObj);
    notify('Akun Berhasil Dibuat', `Selamat datang di Eropa Silver, ${fullName}.`);
    return { ok: true, account: userObj };
  };

  const logout = () => {
    setSession(null);
    notify('Sesi Berakhir', 'Anda telah keluar dari akun.', 'info');
  };

  const addToCart = (sku) => {
    const product = data.catalog.find((p) => p.sku === sku);
    if (!product) return;
    if (product.stock <= 0) {
      notify('Stok Habis', `${product.model} saat ini sedang kosong.`, 'warning');
      return;
    }

    const existing = data.cart.find((c) => c.sku === sku);
    if (existing && existing.qty >= product.stock) {
      notify('Batas Stok Tercapai', `Maksimal stok tersedia ${product.stock} pcs.`, 'warning');
      return;
    }

    setData((prev) => {
      const found = prev.cart.find((c) => c.sku === sku);
      const nextCart = found
        ? prev.cart.map((c) => (c.sku === sku ? { ...c, qty: c.qty + 1 } : c))
        : [...prev.cart, { sku, qty: 1, cutWeight: 0 }];
      return { ...prev, cart: nextCart };
    });
    notify('Masuk Keranjang', `${product.model} (${formatGram(product.weight)}) ditambahkan.`);
  };

  const updateCartQty = (sku, delta) => {
    const product = data.catalog.find((p) => p.sku === sku);
    setData((prev) => {
      const nextCart = prev.cart
        .map((c) => {
          if (c.sku !== sku) return c;
          const nextQty = c.qty + delta;
          if (product && nextQty > product.stock) return c;
          return { ...c, qty: nextQty };
        })
        .filter((c) => c.qty > 0);
      return { ...prev, cart: nextCart };
    });
  };

  const setCartItemCut = (sku, cutWeightVal) => {
    const product = data.catalog.find((p) => p.sku === sku);
    if (!product || !product.bisaDipotong) return;
    const calc = calculateCutPrice(product.weight, cutWeightVal, product.rate);
    setData((prev) => ({
      ...prev,
      cart: prev.cart.map((c) =>
        c.sku === sku ? { ...c, cutWeight: calc.cutWeight } : c
      ),
    }));
  };

  const removeFromCart = (sku) => {
    setData((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.sku !== sku),
    }));
  };

  const checkout = ({ customerName, paymentMethod }) => {
    const res = buildCheckoutResult({
      catalog: data.catalog,
      cart: data.cart,
      orders: data.orders,
      potongOrders: data.potongOrders,
      session,
      customerName,
      paymentMethod,
      todayIso: getTodayIsoDate(),
    });

    if (!res.ok) {
      if (res.requireAuth) {
        notify('Masuk Akun Diperlukan', res.message, 'warning');
      } else if (res.message) {
        notify('Checkout Gagal', res.message, 'warning');
      }
      return res;
    }

    setData((prev) => ({
      ...prev,
      catalog: res.catalog,
      orders: res.orders,
      potongOrders: res.potongOrders,
      cart: [],
    }));

    if (res.createdPotongCount > 0) {
      notify(
        'Pesanan Potong Rantai Dibuat',
        `Nota ${res.order.invoiceNo} masuk antrean hitung ulang kasir sebelum pembayaran.`
      );
    } else {
      notify(
        'Pesanan Berhasil Dibuat',
        `Nota ${res.order.invoiceNo} senilai ${formatRupiah(res.order.totalAmount)} siap dibayar.`
      );
    }
    return { ok: true, order: res.order };
  };

  const createWalkInOrder = ({ items, customerName, paymentMethod }) => {
    const res = buildWalkInOrderResult({
      catalog: data.catalog,
      orders: data.orders,
      items,
      customerName,
      paymentMethod,
      todayIso: getTodayIsoDate(),
    });

    if (!res.ok) {
      notify('Transaksi Walk-in Gagal', res.message || 'Periksa kembali item pesanan.', 'warning');
      return { ok: false, message: res.message };
    }

    setData((prev) => ({
      ...prev,
      catalog: res.catalog,
      orders: res.orders,
    }));

    notify(
      'Transaksi Walk-in Selesai',
      `Nota ${res.order.invoiceNo} senilai ${formatRupiah(res.order.totalAmount)} tercatat lunas.`
    );
    return { ok: true, order: res.order };
  };

  const uploadPaymentProof = (invoiceNo, { fileName, previewDataUrl, bankAccount }) => {
    const target = data.orders.find((o) => o.invoiceNo === invoiceNo);
    if (target && target.status === 'Menunggu Hitung Ulang') {
      notify(
        'Menunggu Hitung Ulang',
        `Nota ${invoiceNo} masih menunggu kasir memotong rantai dan menghitung ulang harga.`,
        'warning'
      );
      return;
    }

    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) =>
        ord.invoiceNo === invoiceNo
          ? {
              ...ord,
              status: 'Menunggu Verifikasi',
              paymentProof: fileName || `bukti_${invoiceNo.replace('#', '').toLowerCase()}.jpg`,
              paymentProofPreview: previewDataUrl || null,
              paymentMethod: bankAccount || ord.paymentMethod,
            }
          : ord
      ),
    }));
    notify('Bukti Pembayaran Terkirim', `Nota ${invoiceNo} masuk antrean verifikasi kasir.`);
  };

  const verifyOrder = (invoiceNo, approved = true) => {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) =>
        ord.invoiceNo === invoiceNo
          ? {
              ...ord,
              status: approved ? 'Selesai' : 'Menunggu Bayar',
              paymentProof: approved ? ord.paymentProof || 'verifikasi_kasir.jpg' : null,
            }
          : ord
      ),
    }));
    notify(
      approved ? 'Pembayaran Disetujui' : 'Bukti Ditolak',
      approved
        ? `Transaksi ${invoiceNo} telah diverifikasi lunas.`
        : `Nota ${invoiceNo} dikembalikan untuk unggah ulang bukti.`,
      approved ? 'success' : 'warning'
    );
  };

  const createPotongOrder = ({ sku, cutWeight, sizeNote, notes }) => {
    const res = buildStandalonePotongResult({
      catalog: data.catalog,
      orders: data.orders,
      potongOrders: data.potongOrders,
      session,
      sku,
      cutWeight,
      sizeNote,
      notes,
      todayIso: getTodayIsoDate(),
    });

    if (!res.ok) {
      notify('Pengajuan Potong Gagal', res.message, 'warning');
      return null;
    }

    setData((prev) => ({
      ...prev,
      catalog: res.catalog,
      orders: res.orders,
      potongOrders: res.potongOrders,
    }));

    notify(
      'Pengajuan Potong Rantai Dikirim',
      `Tiket ${res.potongOrder.orderNo} & Nota ${res.order.invoiceNo} diteruskan ke kasir untuk hitung ulang.`
    );
    return res.potongOrder;
  };

  const recalculatePotongOrder = (orderNo, actualCutWeight) => {
    const res = applyPotongRecalculation({
      orders: data.orders,
      potongOrders: data.potongOrders,
      orderNo,
      actualCutWeight,
    });

    if (!res.ok) {
      notify('Hitung Ulang Gagal', res.message, 'warning');
      return false;
    }

    setData((prev) => ({
      ...prev,
      orders: res.orders,
      potongOrders: res.potongOrders,
    }));

    const po = res.updatedPotong;
    const extra = res.transitionedToUnpaid
      ? ` Nota ${res.linkedOrder.invoiceNo} kini siap dibayar.`
      : '';
    notify(
      'Harga Dihitung Ulang',
      `${orderNo}: ${formatGram(po.finalWeight)} = ${formatRupiah(po.finalPrice)}.${extra}`
    );
    return true;
  };

  const updatePotongStage = (orderNo, stageIndex) => {
    const idx = Number(stageIndex);
    setData((prev) => ({
      ...prev,
      potongOrders: prev.potongOrders.map((po) =>
        po.orderNo === orderNo
          ? {
              ...po,
              stageIndex: idx,
              status: idx === POTONG_STAGES.length - 1 ? 'Selesai' : 'Aktif',
            }
          : po
      ),
    }));
    notify('Status Potong Diperbarui', `${orderNo} kini pada tahap ${POTONG_STAGES[idx]}.`);
  };

  const saveCatalogItem = ({ sku, category, model, weight, rate, stock, bisaDipotong, photo }) => {
    const calc = calculateJewelryPrice(weight, rate);
    const stockNum = Math.max(0, Number(stock ?? 5));
    const allowCut = Boolean(bisaDipotong) && (category === 'KALUNG' || category === 'GELANG');

    if (sku && sku !== 'NEW') {
      setData((prev) => ({
        ...prev,
        catalog: prev.catalog.map((item) =>
          item.sku === sku
            ? {
                ...item,
                category,
                model: model?.trim() || item.model,
                weight: calc.weight,
                rate: calc.rate,
                price: calc.finalPrice,
                stock: stockNum,
                bisaDipotong: allowCut,
                status: stockNum > 0 ? 'Tersedia' : 'Habis',
                photo: photo || item.photo || getDefaultPhotoForCategory(category),
              }
            : item
        ),
      }));
      notify('Katalog Diperbarui', `${sku} (${model}) diperbarui menjadi ${formatRupiah(calc.finalPrice)}.`);
      return sku;
    }

    const prefixMap = { KALUNG: 'KLG', GELANG: 'GLG', ANTING: 'ANT', CINCIN: 'CNC', LIONTIN: 'LNT' };
    const catCount = data.catalog.filter((i) => i.category === category).length + 1;
    const newSku = `${prefixMap[category] || 'SLV'}-${String(catCount).padStart(2, '0')}`;

    const newItem = {
      id: Date.now(),
      sku: newSku,
      category,
      model: model?.trim() || 'Model Baru',
      weight: calc.weight,
      rate: calc.rate,
      price: calc.finalPrice,
      stock: stockNum,
      bisaDipotong: allowCut,
      status: stockNum > 0 ? 'Tersedia' : 'Habis',
      badge: allowCut ? 'Rantai' : 'Baru',
      photo: photo || getDefaultPhotoForCategory(category),
    };

    setData((prev) => ({
      ...prev,
      catalog: [...prev.catalog, newItem],
    }));
    notify('Koleksi Ditambahkan', `${newSku} (${newItem.model}) senilai ${formatRupiah(calc.finalPrice)} disimpan.`);
    return newSku;
  };

  const deleteCatalogItem = (sku) => {
    setData((prev) => ({
      ...prev,
      catalog: prev.catalog.filter((item) => item.sku !== sku),
      cart: prev.cart.filter((c) => c.sku !== sku),
    }));
    notify('SKU Dihapus', `Produk ${sku} dihapus dari katalog.`, 'info');
  };

  const addStaff = ({ name, role, shift, phone }) => {
    if (!name?.trim()) return;
    const nextId = `KSR-${String(data.staff.length + 1).padStart(2, '0')}`;
    const newMember = {
      id: nextId,
      name: name.trim(),
      role: role?.trim() || 'Kasir Operasional',
      shift: shift || 'Pagi (08:00 s.d. 16:00)',
      status: 'Aktif',
      phone: phone?.trim() || '0812-0000-0000',
    };
    setData((prev) => ({
      ...prev,
      staff: [...prev.staff, newMember],
    }));
    notify('Personel Ditambahkan', `${newMember.name} (${nextId}) ditambahkan ke tim kasir.`);
  };

  const toggleStaffStatus = (id) => {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.map((st) =>
        st.id === id ? { ...st, status: st.status === 'Aktif' ? 'Nonaktif' : 'Aktif' } : st
      ),
    }));
  };

  const removeStaff = (id) => {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.filter((st) => st.id !== id),
    }));
    notify('Personel Dihapus', `Data staf ${id} telah dihapus.`, 'info');
  };

  const resetDemoData = () => {
    const fresh = createInitialData();
    setData(fresh);
    notify('Data Direset', 'Katalog dan transaksi dikembalikan ke data master awal.');
  };

  const summary = useMemo(() => buildCatalogSummary(data.catalog), [data.catalog]);

  const triggerExcelDownload = (htmlContent, fileName) => {
    const blob = new Blob([htmlContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('Ekspor Berhasil', `${fileName} sedang diunduh.`);
  };

  const exportCatalogExcel = (printDate = data.referenceDate) => {
    let rowsHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8"></head>
      <body>
      <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-family:Arial,sans-serif;">
        <tr><th colspan="6" style="background:#4A0E78;color:#FFFFFF;font-size:16pt;padding:12px;">DAFTAR HARGA PERHIASAN TOKO EROPA SILVER</th></tr>
        <tr><td colspan="6" style="background:#F3E5F5;font-weight:bold;">Tanggal Cetak: ${printDate}</td></tr>
        <tr><td colspan="6"></td></tr>
    `;
    summary.categories.forEach((cat, idx) => {
      rowsHtml += `
        <tr style="background:#E1BEE7;font-weight:bold;"><td colspan="6">${cat.code}. KATEGORI ${idx + 1}: ${cat.id}</td></tr>
        <tr style="background:#1D1B27;color:#FFFFFF;font-weight:bold;">
          <th>No</th><th>Kode SKU</th><th>Model</th><th>Berat (gr)</th><th>Harga/gram</th><th>Jumlah (Rp)</th>
        </tr>
      `;
      cat.items.forEach((item, i) => {
        rowsHtml += `
          <tr>
            <td align="center">${i + 1}</td>
            <td>${item.sku}</td>
            <td>${item.model}</td>
            <td align="center">${formatGram(item.weight, false)}</td>
            <td align="center">${item.rate}</td>
            <td align="right">${formatRupiah(item.price)}</td>
          </tr>
        `;
      });
      rowsHtml += `
        <tr style="background:#F9FAFB;font-weight:bold;">
          <td colspan="3">Subtotal ${cat.name} (${cat.modelCount} Model)</td>
          <td align="center">${formatGram(cat.totalWeight)}</td>
          <td></td>
          <td align="right">${formatRupiah(cat.totalValue)}</td>
        </tr>
        <tr><td colspan="6"></td></tr>
      `;
    });
    rowsHtml += `
      <tr style="background:#4A0E78;color:#FFFFFF;font-weight:bold;">
        <td colspan="3">TOTAL KESELURUHAN (${summary.totalModels} Model)</td>
        <td align="center">${formatGram(summary.totalWeight)}</td>
        <td></td>
        <td align="right">${formatRupiah(summary.totalValue)}</td>
      </tr>
      </table></body></html>
    `;

    triggerExcelDownload(rowsHtml, `Daftar_Harga_Eropa_Silver_${printDate}.xls`);
  };

  const exportSalesExcel = ({ startDate = '', endDate = '', channel = 'ALL' } = {}) => {
    const report = buildSalesReport(data.orders, { startDate, endDate, channel });
    const html = buildSalesExcelHtml(report, { startDate, endDate, channel });
    const suffix = startDate || endDate ? `${startDate || 'awal'}_${endDate || getTodayIsoDate()}` : getTodayIsoDate();
    triggerExcelDownload(html, `Laporan_Penjualan_Eropa_Silver_${suffix}.xls`);
  };

  const cartItemsCount = useMemo(
    () => (data.cart || []).reduce((sum, c) => sum + Number(c.qty || 1), 0),
    [data.cart]
  );

  const value = {
    data,
    summary,
    session,
    toasts,
    cartItemsCount,
    categories: CATEGORIES,
    potongStages: POTONG_STAGES,
    notify,
    dismissToast,
    login,
    registerMember,
    logout,
    addToCart,
    updateCartQty,
    setCartItemCut,
    removeFromCart,
    checkout,
    createWalkInOrder,
    uploadPaymentProof,
    verifyOrder,
    createPotongOrder,
    recalculatePotongOrder,
    updatePotongStage,
    saveCatalogItem,
    deleteCatalogItem,
    addStaff,
    toggleStaffStatus,
    removeStaff,
    resetDemoData,
    exportCatalogExcel,
    exportSalesExcel,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore harus digunakan di dalam StoreProvider');
  return ctx;
}
