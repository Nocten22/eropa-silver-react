import { calculateCutPrice, formatGram } from '../data/seedData';

function formatCategoryName(category) {
  if (!category) return '';
  return category.charAt(0) + category.slice(1).toLowerCase();
}

function getYearMonthCode(isoDate) {
  if (typeof isoDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return `${isoDate.slice(2, 4)}${isoDate.slice(5, 7)}`;
  }
  const now = new Date();
  const yy = String(now.getFullYear()).slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  return `${yy}${mm}`;
}

function generateNextCode(prefix, existingCodes, todayIso) {
  const ym = getYearMonthCode(todayIso);
  const existingSet = new Set(existingCodes);
  let seq = existingCodes.length + 1;
  let candidate = `#${prefix}-${ym}-${String(seq).padStart(2, '0')}`;
  while (existingSet.has(candidate)) {
    seq += 1;
    candidate = `#${prefix}-${ym}-${String(seq).padStart(2, '0')}`;
  }
  return candidate;
}

function deductCatalogStock(catalog, purchasedBySku) {
  return catalog.map((item) => {
    const qtyBought = purchasedBySku.get(item.sku) || 0;
    if (qtyBought <= 0) return item;
    const nextStock = Math.max(0, Number(item.stock) - qtyBought);
    return {
      ...item,
      stock: nextStock,
      status: nextStock > 0 ? 'Tersedia' : 'Habis',
    };
  });
}

export function normalizeStoreData(rawData, fallbackDate) {
  if (!rawData || typeof rawData !== 'object') return rawData;

  const orders = Array.isArray(rawData.orders)
    ? rawData.orders.map((ord) => ({
        ...ord,
        channel: ord.channel || 'online',
        items: Array.isArray(ord.items)
          ? ord.items.map((it) => ({
              ...it,
              cutWeight: Number(it.cutWeight || 0),
              initialWeight: Number(it.initialWeight ?? it.weight ?? 0),
              qty: Number(it.qty || 1),
              recalculated:
                typeof it.recalculated === 'boolean'
                  ? it.recalculated
                  : Number(it.cutWeight || 0) <= 0 || ord.status !== 'Menunggu Hitung Ulang',
            }))
          : [],
      }))
    : [];

  const potongOrders = Array.isArray(rawData.potongOrders)
    ? rawData.potongOrders.map((po) => ({
        ...po,
        invoiceNo: po.invoiceNo || null,
        itemIndex: typeof po.itemIndex === 'number' ? po.itemIndex : null,
        qty: Number(po.qty || 1),
        recalculated:
          typeof po.recalculated === 'boolean' ? po.recalculated : Number(po.stageIndex || 0) >= 2,
      }))
    : [];

  return {
    ...rawData,
    referenceDate: fallbackDate || rawData.referenceDate,
    orders,
    potongOrders,
  };
}

export function buildCheckoutResult({
  catalog,
  cart,
  orders,
  potongOrders,
  session,
  customerName,
  paymentMethod,
  todayIso,
}) {
  if (!session) {
    return {
      ok: false,
      requireAuth: true,
      message: 'Silakan masuk terlebih dahulu untuk membuat pesanan.',
    };
  }

  const detailed = [];
  const purchasedBySku = new Map();

  for (const c of cart || []) {
    const prod = catalog.find((p) => p.sku === c.sku);
    if (!prod) continue;
    const qty = Math.max(1, Number(c.qty || 1));
    const totalRequested = (purchasedBySku.get(prod.sku) || 0) + qty;
    if (totalRequested > Number(prod.stock || 0)) {
      return {
        ok: false,
        message: `Stok ${prod.model} tidak mencukupi (tersedia ${prod.stock} pcs).`,
      };
    }
    purchasedBySku.set(prod.sku, totalRequested);

    const cutCalc = prod.bisaDipotong
      ? calculateCutPrice(prod.weight, c.cutWeight || 0, prod.rate)
      : {
          initialWeight: prod.weight,
          cutWeight: 0,
          finalWeight: prod.weight,
          initialPrice: prod.price,
          finalPrice: prod.price,
        };

    detailed.push({
      ...prod,
      qty,
      initialWeight: cutCalc.initialWeight,
      cutWeight: cutCalc.cutWeight,
      finalWeight: cutCalc.finalWeight,
      initialPrice: cutCalc.initialPrice,
      finalPrice: cutCalc.finalPrice,
    });
  }

  if (detailed.length === 0) {
    return { ok: false, message: 'Keranjang belanja masih kosong.' };
  }

  const hasCutItems = detailed.some((i) => i.cutWeight > 0);
  const totalWeight =
    Math.round(detailed.reduce((s, i) => s + i.finalWeight * i.qty, 0) * 100) / 100;
  const totalAmount = Math.round(detailed.reduce((s, i) => s + i.finalPrice * i.qty, 0));
  const invoiceNo = generateNextCode(
    'INV',
    orders.map((o) => o.invoiceNo),
    todayIso
  );
  const resolvedCustomerName = customerName?.trim() || session.fullName;

  const orderItems = detailed.map((i) => ({
    sku: i.sku,
    name: `${formatCategoryName(i.category)} ${i.model}`,
    category: i.category,
    initialWeight: i.initialWeight,
    cutWeight: i.cutWeight,
    weight: i.finalWeight,
    rate: i.rate,
    qty: i.qty,
    price: i.finalPrice,
    recalculated: i.cutWeight <= 0,
  }));

  const newOrder = {
    invoiceNo,
    customerName: resolvedCustomerName,
    customerEmail: session.email,
    channel: 'online',
    date: todayIso,
    items: orderItems,
    totalWeight,
    totalAmount,
    status: hasCutItems ? 'Menunggu Hitung Ulang' : 'Menunggu Bayar',
    paymentProof: null,
    paymentProofPreview: null,
    paymentMethod: paymentMethod || 'QRIS Eropa Silver',
  };

  const createdPotongOrders = [];
  const existingPotongNos = potongOrders.map((p) => p.orderNo);

  detailed.forEach((item, idx) => {
    if (item.cutWeight <= 0) return;
    const orderNo = generateNextCode(
      'PTG',
      [...existingPotongNos, ...createdPotongOrders.map((p) => p.orderNo)],
      todayIso
    );
    createdPotongOrders.push({
      orderNo,
      invoiceNo,
      itemIndex: idx,
      recalculated: false,
      customerName: resolvedCustomerName,
      customerEmail: session.email,
      sku: item.sku,
      category: item.category,
      modelName: `${formatCategoryName(item.category)} ${item.model}`,
      photo: item.photo,
      sizeNote: `Potong ${formatGram(item.cutWeight)} (dari Keranjang)`,
      initialWeight: item.initialWeight,
      cutWeight: item.cutWeight,
      finalWeight: item.finalWeight,
      rate: item.rate,
      qty: item.qty,
      initialPrice: item.initialPrice,
      finalPrice: item.finalPrice,
      stageIndex: 0,
      status: 'Aktif',
      handledBy: 'Rina Marlina (Kasir)',
      date: todayIso,
      notes: `Permintaan potong rantai terhubung ke nota ${invoiceNo}.`,
    });
  });

  return {
    ok: true,
    catalog: deductCatalogStock(catalog, purchasedBySku),
    orders: [newOrder, ...orders],
    potongOrders: [...createdPotongOrders, ...potongOrders],
    order: newOrder,
    createdPotongCount: createdPotongOrders.length,
  };
}

export function buildStandalonePotongResult({
  catalog,
  orders,
  potongOrders,
  session,
  sku,
  cutWeight,
  sizeNote,
  notes,
  todayIso,
}) {
  const product = catalog.find((p) => p.sku === sku);
  if (!product || !product.bisaDipotong) {
    return {
      ok: false,
      message: 'Hanya kategori Kalung dan Gelang dengan model Rantai yang dapat dipotong per gram.',
    };
  }

  if (Number(product.stock || 0) < 1) {
    return {
      ok: false,
      message: `Stok ${product.model} sedang habis.`,
    };
  }

  const cutNum = parseFloat(String(cutWeight).replace(',', '.')) || 0;
  const remainingWeight = Math.round((product.weight - cutNum) * 100) / 100;
  if (cutNum <= 0 || remainingWeight < 0.5) {
    return {
      ok: false,
      message: `Berat yang dipotong harus lebih dari 0 gr dan menyisakan minimal 0,50 gr dari berat awal ${formatGram(product.weight)}.`,
    };
  }

  const calc = calculateCutPrice(product.weight, cutNum, product.rate);
  const invoiceNo = generateNextCode(
    'INV',
    orders.map((o) => o.invoiceNo),
    todayIso
  );
  const orderNo = generateNextCode(
    'PTG',
    potongOrders.map((p) => p.orderNo),
    todayIso
  );

  const customerName = session?.fullName || 'Pelanggan';
  const customerEmail = session?.email || '';
  const modelName = `${formatCategoryName(product.category)} ${product.model}`;

  const newOrder = {
    invoiceNo,
    customerName,
    customerEmail,
    channel: 'online',
    date: todayIso,
    items: [
      {
        sku: product.sku,
        name: modelName,
        category: product.category,
        initialWeight: calc.initialWeight,
        cutWeight: calc.cutWeight,
        weight: calc.finalWeight,
        rate: calc.rate,
        qty: 1,
        price: calc.finalPrice,
        recalculated: false,
      },
    ],
    totalWeight: calc.finalWeight,
    totalAmount: calc.finalPrice,
    status: 'Menunggu Hitung Ulang',
    paymentProof: null,
    paymentProofPreview: null,
    paymentMethod: 'QRIS Eropa Silver',
  };

  const newPotongOrder = {
    orderNo,
    invoiceNo,
    itemIndex: 0,
    recalculated: false,
    customerName,
    customerEmail,
    sku: product.sku,
    category: product.category,
    modelName,
    photo: product.photo,
    sizeNote: sizeNote?.trim() || `Potong ${formatGram(calc.cutWeight)}`,
    initialWeight: calc.initialWeight,
    cutWeight: calc.cutWeight,
    finalWeight: calc.finalWeight,
    rate: calc.rate,
    qty: 1,
    initialPrice: calc.initialPrice,
    finalPrice: calc.finalPrice,
    stageIndex: 0,
    status: 'Aktif',
    handledBy: 'Rina Marlina (Kasir)',
    date: todayIso,
    notes: notes?.trim() || '',
  };

  const purchasedBySku = new Map([[product.sku, 1]]);

  return {
    ok: true,
    catalog: deductCatalogStock(catalog, purchasedBySku),
    orders: [newOrder, ...orders],
    potongOrders: [newPotongOrder, ...potongOrders],
    order: newOrder,
    potongOrder: newPotongOrder,
  };
}

export function applyPotongRecalculation({ orders, potongOrders, orderNo, actualCutWeight }) {
  const target = potongOrders.find((p) => p.orderNo === orderNo);
  if (!target) {
    return { ok: false, message: `Pesanan potong ${orderNo} tidak ditemukan.` };
  }

  if (target.invoiceNo) {
    const linked = orders.find((o) => o.invoiceNo === target.invoiceNo);
    if (linked && (linked.status === 'Menunggu Verifikasi' || linked.status === 'Selesai')) {
      return {
        ok: false,
        message: `Nota ${linked.invoiceNo} berstatus ${linked.status} sehingga harga tidak dapat diubah lagi.`,
      };
    }
  }

  const cutNum = Math.max(0, parseFloat(String(actualCutWeight).replace(',', '.')) || 0);
  const remainingWeight = Math.round((target.initialWeight - cutNum) * 100) / 100;
  if (remainingWeight < 0.5) {
    return {
      ok: false,
      message: `Sisa berat akhir setelah dipotong minimal 0,50 gr dari berat awal ${formatGram(target.initialWeight)}.`,
    };
  }

  const calc = calculateCutPrice(target.initialWeight, cutNum, target.rate);
  let updatedPotong = null;

  const nextPotongOrders = potongOrders.map((po) => {
    if (po.orderNo !== orderNo) return po;
    updatedPotong = {
      ...po,
      cutWeight: calc.cutWeight,
      finalWeight: calc.finalWeight,
      finalPrice: calc.finalPrice,
      stageIndex: Math.max(Number(po.stageIndex || 0), 2),
      recalculated: true,
    };
    return updatedPotong;
  });

  let linkedOrder = null;
  let transitionedToUnpaid = false;

  const nextOrders = orders.map((ord) => {
    if (!target.invoiceNo || ord.invoiceNo !== target.invoiceNo) return ord;

    const hasExactIndexMatch =
      typeof target.itemIndex === 'number' &&
      (ord.items || [])[target.itemIndex]?.sku === target.sku;
    let matched = false;
    const nextItems = (ord.items || []).map((item, idx) => {
      const matchByIndex = hasExactIndexMatch && idx === target.itemIndex;
      const matchBySku = !hasExactIndexMatch && !matched && item.sku === target.sku;
      if (!matchByIndex && !matchBySku) return item;
      matched = true;
      return {
        ...item,
        cutWeight: calc.cutWeight,
        weight: calc.finalWeight,
        price: calc.finalPrice,
        recalculated: true,
      };
    });

    const totalWeight =
      Math.round(nextItems.reduce((sum, it) => sum + Number(it.weight) * Number(it.qty || 1), 0) * 100) /
      100;
    const totalAmount = Math.round(
      nextItems.reduce((sum, it) => sum + Number(it.price) * Number(it.qty || 1), 0)
    );

    const allCutItemsDone = nextItems.every(
      (it) => Number(it.cutWeight || 0) <= 0 || it.recalculated === true
    );
    const shouldTransition = ord.status === 'Menunggu Hitung Ulang' && allCutItemsDone;
    if (shouldTransition) {
      transitionedToUnpaid = true;
    }

    linkedOrder = {
      ...ord,
      items: nextItems,
      totalWeight,
      totalAmount,
      status: shouldTransition ? 'Menunggu Bayar' : ord.status,
    };
    return linkedOrder;
  });

  return {
    ok: true,
    orders: nextOrders,
    potongOrders: nextPotongOrders,
    updatedPotong,
    linkedOrder,
    transitionedToUnpaid,
  };
}

export function buildWalkInOrderResult({
  catalog,
  orders,
  items,
  customerName,
  paymentMethod,
  todayIso,
}) {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, message: 'Pilih minimal satu perhiasan untuk transaksi walk-in.' };
  }

  const purchasedBySku = new Map();
  const detailed = [];

  for (const row of items) {
    const prod = catalog.find((p) => p.sku === row.sku);
    if (!prod) {
      return { ok: false, message: `Produk ${row.sku} tidak ditemukan di katalog.` };
    }
    const qty = Math.max(1, Number(row.qty || 1));
    const totalRequested = (purchasedBySku.get(prod.sku) || 0) + qty;
    if (totalRequested > Number(prod.stock || 0)) {
      return {
        ok: false,
        message: `Stok ${prod.model} tidak mencukupi (tersedia ${prod.stock} pcs).`,
      };
    }
    purchasedBySku.set(prod.sku, totalRequested);

    const cutNum = prod.bisaDipotong
      ? Math.max(0, parseFloat(String(row.cutWeight || 0).replace(',', '.')) || 0)
      : 0;
    const remainingWeight = Math.round((prod.weight - cutNum) * 100) / 100;
    if (cutNum > 0 && remainingWeight < 0.5) {
      return {
        ok: false,
        message: `Potongan ${prod.model} terlalu besar; sisa minimal 0,50 gr.`,
      };
    }

    const cutCalc = prod.bisaDipotong
      ? calculateCutPrice(prod.weight, cutNum, prod.rate)
      : {
          initialWeight: prod.weight,
          cutWeight: 0,
          finalWeight: prod.weight,
          finalPrice: prod.price,
        };

    detailed.push({
      sku: prod.sku,
      name: `${formatCategoryName(prod.category)} ${prod.model}`,
      category: prod.category,
      initialWeight: cutCalc.initialWeight,
      cutWeight: cutCalc.cutWeight,
      weight: cutCalc.finalWeight,
      rate: prod.rate,
      qty,
      price: cutCalc.finalPrice,
      recalculated: true,
    });
  }

  const totalWeight =
    Math.round(detailed.reduce((sum, i) => sum + i.weight * i.qty, 0) * 100) / 100;
  const totalAmount = Math.round(detailed.reduce((sum, i) => sum + i.price * i.qty, 0));
  const invoiceNo = generateNextCode(
    'INV',
    orders.map((o) => o.invoiceNo),
    todayIso
  );

  const newOrder = {
    invoiceNo,
    customerName: customerName?.trim() || 'Pelanggan Walk-in',
    customerEmail: '',
    channel: 'walk-in',
    date: todayIso,
    items: detailed,
    totalWeight,
    totalAmount,
    status: 'Selesai',
    paymentProof: 'kasir_walkin',
    paymentProofPreview: null,
    paymentMethod: paymentMethod || 'Tunai',
  };

  return {
    ok: true,
    catalog: deductCatalogStock(catalog, purchasedBySku),
    orders: [newOrder, ...orders],
    order: newOrder,
  };
}

export function applyOrderVerification({ orders, invoiceNo, approved = true }) {
  const target = (orders || []).find((o) => o.invoiceNo === invoiceNo);
  if (!target) {
    return { ok: false, message: `Nota ${invoiceNo} tidak ditemukan.` };
  }
  if (target.status === 'Menunggu Hitung Ulang') {
    return {
      ok: false,
      message: `Nota ${invoiceNo} masih menunggu hitung ulang potong rantai sebelum verifikasi pembayaran.`,
    };
  }

  const nextOrders = orders.map((ord) =>
    ord.invoiceNo === invoiceNo
      ? {
          ...ord,
          status: approved ? 'Selesai' : 'Menunggu Bayar',
          paymentProof: approved ? ord.paymentProof || 'verifikasi_kasir.jpg' : null,
        }
      : ord
  );

  return {
    ok: true,
    orders: nextOrders,
  };
}
