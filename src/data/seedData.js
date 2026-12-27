import { shiftIsoDate } from '../utils/dateUtils';

export const CATEGORIES = [
  { id: 'KALUNG', code: 'A', name: 'Kalung', order: 1, desc: 'Rangkaian kalung perak murni 925 (model rantai bisa dipotong per gram).' },
  { id: 'GELANG', code: 'B', name: 'Gelang', order: 2, desc: 'Gelang tangan perak berbagai model (model rantai bisa dipotong per gram).' },
  { id: 'ANTING', code: 'C', name: 'Anting', order: 3, desc: 'Anting dan giwang perak presisi siap pakai (tidak dapat dipotong).' },
  { id: 'CINCIN', code: 'D', name: 'Cincin', order: 4, desc: 'Cincin perak permata dan polos siap pakai (tidak dapat dipotong).' },
  { id: 'LIONTIN', code: 'E', name: 'Liontin', order: 5, desc: 'Liontin bandul kalung perak berkilau (tidak dapat dipotong).' },
];

// bisaDipotong: true HANYA untuk Kalung dan Gelang model Rantai (KLG-01, KLG-02, KLG-04, GLG-01)
export const INITIAL_CATALOG = [
  // A. Kalung (4 Model | 26,5 gr | Rp 795.000)
  { id: 1, sku: 'KLG-01', category: 'KALUNG', model: 'Model Italy', weight: 5.6, rate: 30, price: 168000, stock: 8, bisaDipotong: true, status: 'Tersedia', badge: 'Rantai', photo: '/images/jewelry/klg-01.jpeg' },
  { id: 2, sku: 'KLG-02', category: 'KALUNG', model: 'Model Rantai Nori', weight: 3.2, rate: 30, price: 96000, stock: 12, bisaDipotong: true, status: 'Tersedia', badge: 'Rantai', photo: '/images/jewelry/klg-02.jpeg' },
  { id: 3, sku: 'KLG-03', category: 'KALUNG', model: 'Model Tambang', weight: 10.0, rate: 30, price: 300000, stock: 5, bisaDipotong: false, status: 'Tersedia', badge: 'Premium', photo: '/images/jewelry/klg-03.jpg' },
  { id: 4, sku: 'KLG-04', category: 'KALUNG', model: 'Model Rantai Paper Klip', weight: 7.7, rate: 30, price: 231000, stock: 7, bisaDipotong: true, status: 'Tersedia', badge: 'Rantai', photo: '/images/jewelry/klg-04.jpeg' },

  // B. Gelang (4 Model | 46,4 gr | Rp 1.440.000)
  { id: 5, sku: 'GLG-01', category: 'GELANG', model: 'Model Rantai Stang', weight: 4.3, rate: 30, price: 129000, stock: 10, bisaDipotong: true, status: 'Tersedia', badge: 'Rantai', photo: '/images/jewelry/glg-01.jpg' },
  { id: 6, sku: 'GLG-02', category: 'GELANG', model: 'Model Keroncong', weight: 12.5, rate: 30, price: 375000, stock: 6, bisaDipotong: false, status: 'Tersedia', badge: 'Etnik', photo: '/images/jewelry/glg-02.jpg' },
  { id: 7, sku: 'GLG-03', category: 'GELANG', model: 'Model Bangkok', weight: 9.6, rate: 35, price: 336000, stock: 5, bisaDipotong: false, status: 'Tersedia', badge: 'Full Mata', photo: '/images/jewelry/glg-03.jpg' },
  { id: 8, sku: 'GLG-04', category: 'GELANG', model: 'Model Sisik Naga', weight: 20.0, rate: 30, price: 600000, stock: 4, bisaDipotong: false, status: 'Tersedia', badge: 'Eksklusif', photo: '/images/jewelry/glg-04.jpg' },

  // C. Anting (4 Model | 11,1 gr | Rp 344.000)
  { id: 9, sku: 'ANT-01', category: 'ANTING', model: 'Model Gipsi', weight: 3.2, rate: 30, price: 96000, stock: 14, bisaDipotong: false, status: 'Tersedia', badge: 'Klasik', photo: '/images/jewelry/ant-01.jpg' },
  { id: 10, sku: 'ANT-02', category: 'ANTING', model: 'Model Desi', weight: 2.4, rate: 30, price: 72000, stock: 15, bisaDipotong: false, status: 'Tersedia', badge: 'Anggun', photo: '/images/jewelry/ant-02.jpg' },
  { id: 11, sku: 'ANT-03', category: 'ANTING', model: 'Model Jepit', weight: 3.4, rate: 30, price: 102000, stock: 9, bisaDipotong: false, status: 'Tersedia', badge: 'Nyaman', photo: '/images/jewelry/ant-03.jpg' },
  { id: 12, sku: 'ANT-04', category: 'ANTING', model: 'Model Giwang', weight: 2.1, rate: 35, price: 74000, stock: 18, bisaDipotong: false, status: 'Tersedia', badge: 'Mata Kilau', photo: '/images/jewelry/ant-04.jpg' },

  // D. Cincin (3 Model | 11,9 gr | Rp 385.000)
  { id: 13, sku: 'CNC-01', category: 'CINCIN', model: 'Model Mojang', weight: 6.3, rate: 30, price: 189000, stock: 9, bisaDipotong: false, status: 'Tersedia', badge: 'Best Seller', photo: '/images/jewelry/cnc-01.jpg' },
  { id: 14, sku: 'CNC-02', category: 'CINCIN', model: 'Model Mata Satu 1', weight: 3.4, rate: 35, price: 119000, stock: 11, bisaDipotong: false, status: 'Tersedia', badge: 'Solitaire', photo: '/images/jewelry/cnc-02.jpg' },
  { id: 15, sku: 'CNC-03', category: 'CINCIN', model: 'Model Full Mata', weight: 2.2, rate: 35, price: 77000, stock: 13, bisaDipotong: false, status: 'Tersedia', badge: 'Luxury', photo: '/images/jewelry/cnc-03.jpg' },

  // E. Liontin (2 Model | 3,3 gr | Rp 104.000)
  { id: 16, sku: 'LNT-01', category: 'LIONTIN', model: 'Model Mata 1', weight: 1.0, rate: 35, price: 35000, stock: 20, bisaDipotong: false, status: 'Tersedia', badge: 'Minimalis', photo: '/images/jewelry/lnt-01.jpg' },
  { id: 17, sku: 'LNT-02', category: 'LIONTIN', model: 'Model Full Mata', weight: 2.3, rate: 30, price: 69000, stock: 14, bisaDipotong: false, status: 'Tersedia', badge: 'Berkilau', photo: '/images/jewelry/lnt-02.jpg' },
];

export function createInitialOrders(baseDate = new Date()) {
  return [
    {
      invoiceNo: '#INV-2611-08',
      customerName: 'Dewi Lestari',
      customerEmail: 'dewi@pelanggan.id',
      channel: 'online',
      date: shiftIsoDate(baseDate, 0),
      items: [
        { sku: 'KLG-01', name: 'Kalung Model Italy', category: 'KALUNG', initialWeight: 5.6, cutWeight: 0.6, weight: 5.0, rate: 30, qty: 1, price: 150000, recalculated: false },
      ],
      totalWeight: 5.0,
      totalAmount: 150000,
      status: 'Menunggu Hitung Ulang',
      paymentProof: null,
      paymentProofPreview: null,
      paymentMethod: 'Transfer BRI',
    },
    {
      invoiceNo: '#INV-2611-07',
      customerName: 'Siti Rahmawati',
      customerEmail: 'siti@pelanggan.id',
      channel: 'online',
      date: shiftIsoDate(baseDate, -1),
      items: [
        { sku: 'KLG-04', name: 'Kalung Model Rantai Paper Klip', category: 'KALUNG', initialWeight: 7.7, cutWeight: 0.7, weight: 7.0, rate: 30, qty: 1, price: 210000, recalculated: false },
      ],
      totalWeight: 7.0,
      totalAmount: 210000,
      status: 'Menunggu Hitung Ulang',
      paymentProof: null,
      paymentProofPreview: null,
      paymentMethod: 'Transfer Mandiri',
    },
    {
      invoiceNo: '#INV-2611-05',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      channel: 'online',
      date: shiftIsoDate(baseDate, 0),
      items: [
        { sku: 'KLG-01', name: 'Kalung Model Italy', category: 'KALUNG', initialWeight: 5.6, cutWeight: 0, weight: 5.6, rate: 30, qty: 1, price: 168000, recalculated: true },
      ],
      totalWeight: 5.6,
      totalAmount: 168000,
      status: 'Menunggu Bayar',
      paymentProof: null,
      paymentProofPreview: null,
      paymentMethod: 'Transfer BCA',
    },
    {
      invoiceNo: '#INV-2611-04',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      channel: 'online',
      date: shiftIsoDate(baseDate, -1),
      items: [
        { sku: 'GLG-01', name: 'Gelang Model Rantai Stang', category: 'GELANG', initialWeight: 4.3, cutWeight: 0.8, weight: 3.5, rate: 30, qty: 1, price: 105000, recalculated: true },
      ],
      totalWeight: 3.5,
      totalAmount: 105000,
      status: 'Menunggu Verifikasi',
      paymentProof: 'bukti_trf_paril_261104.jpg',
      paymentProofPreview: '/images/jewelry/glg-01.jpg',
      paymentMethod: 'QRIS Eropa Silver',
    },
    {
      invoiceNo: '#INV-2611-03',
      customerName: 'Siti Rahmawati',
      customerEmail: 'siti@pelanggan.id',
      channel: 'online',
      date: shiftIsoDate(baseDate, -2),
      items: [
        { sku: 'KLG-03', name: 'Kalung Model Tambang', category: 'KALUNG', initialWeight: 10.0, cutWeight: 0, weight: 10.0, rate: 30, qty: 1, price: 300000, recalculated: true },
      ],
      totalWeight: 10.0,
      totalAmount: 300000,
      status: 'Menunggu Verifikasi',
      paymentProof: 'bukti_mandiri_siti.jpg',
      paymentProofPreview: null,
      paymentMethod: 'Transfer Mandiri',
    },
    {
      invoiceNo: '#INV-2611-06',
      customerName: 'Dewi Lestari',
      customerEmail: 'dewi@pelanggan.id',
      channel: 'online',
      date: shiftIsoDate(baseDate, 0),
      items: [
        { sku: 'ANT-04', name: 'Anting Model Giwang', category: 'ANTING', initialWeight: 2.1, cutWeight: 0, weight: 2.1, rate: 35, qty: 1, price: 74000, recalculated: true },
        { sku: 'CNC-02', name: 'Cincin Model Mata Satu 1', category: 'CINCIN', initialWeight: 3.4, cutWeight: 0, weight: 3.4, rate: 35, qty: 1, price: 119000, recalculated: true },
      ],
      totalWeight: 5.5,
      totalAmount: 193000,
      status: 'Menunggu Verifikasi',
      paymentProof: 'bukti_bri_dewi.jpg',
      paymentProofPreview: null,
      paymentMethod: 'Transfer BRI',
    },
    {
      invoiceNo: '#INV-2611-02',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      channel: 'online',
      date: shiftIsoDate(baseDate, -2),
      items: [
        { sku: 'GLG-04', name: 'Gelang Model Sisik Naga', category: 'GELANG', initialWeight: 20.0, cutWeight: 0, weight: 20.0, rate: 30, qty: 1, price: 600000, recalculated: true },
      ],
      totalWeight: 20.0,
      totalAmount: 600000,
      status: 'Selesai',
      paymentProof: 'bukti_lunas_02.jpg',
      paymentProofPreview: null,
      paymentMethod: 'Transfer BCA',
    },
    {
      invoiceNo: '#INV-2611-01',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      channel: 'online',
      date: shiftIsoDate(baseDate, -4),
      items: [
        { sku: 'LNT-01', name: 'Liontin Model Mata 1', category: 'LIONTIN', initialWeight: 1.0, cutWeight: 0, weight: 1.0, rate: 35, qty: 1, price: 35000, recalculated: true },
      ],
      totalWeight: 1.0,
      totalAmount: 35000,
      status: 'Selesai',
      paymentProof: 'bukti_lunas_01.jpg',
      paymentProofPreview: null,
      paymentMethod: 'QRIS Eropa Silver',
    },
    {
      invoiceNo: '#INV-2610-29',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      channel: 'online',
      date: shiftIsoDate(baseDate, -6),
      items: [
        { sku: 'CNC-01', name: 'Cincin Model Mojang', category: 'CINCIN', initialWeight: 6.3, cutWeight: 0, weight: 6.3, rate: 30, qty: 1, price: 189000, recalculated: true },
      ],
      totalWeight: 6.3,
      totalAmount: 189000,
      status: 'Selesai',
      paymentProof: 'bukti_lunas_29.jpg',
      paymentProofPreview: null,
      paymentMethod: 'Transfer BCA',
    },
    {
      invoiceNo: '#INV-2610-24',
      customerName: 'Pelanggan Walk-in',
      customerEmail: '',
      channel: 'walk-in',
      date: shiftIsoDate(baseDate, -9),
      items: [
        { sku: 'ANT-01', name: 'Anting Model Gipsi', category: 'ANTING', initialWeight: 3.2, cutWeight: 0, weight: 3.2, rate: 30, qty: 1, price: 96000, recalculated: true },
      ],
      totalWeight: 3.2,
      totalAmount: 96000,
      status: 'Selesai',
      paymentProof: 'tunai_kasir.jpg',
      paymentProofPreview: null,
      paymentMethod: 'Tunai',
    },
    {
      invoiceNo: '#INV-2610-18',
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      channel: 'online',
      date: shiftIsoDate(baseDate, -14),
      items: [
        { sku: 'GLG-01', name: 'Gelang Model Rantai Stang', category: 'GELANG', initialWeight: 4.3, cutWeight: 0, weight: 4.3, rate: 30, qty: 1, price: 129000, recalculated: true },
      ],
      totalWeight: 4.3,
      totalAmount: 129000,
      status: 'Selesai',
      paymentProof: 'bukti_lunas_18.jpg',
      paymentProofPreview: null,
      paymentMethod: 'QRIS Eropa Silver',
    },
  ];
}

export const INITIAL_ORDERS = createInitialOrders();

export const POTONG_STAGES = [
  'Diajukan Potong',
  'Dipotong Kasir',
  'Harga Dihitung Ulang',
  'Siap Diambil',
];

export function createInitialPotongOrders(baseDate = new Date()) {
  return [
    {
      orderNo: '#PTG-2611-01',
      invoiceNo: '#INV-2611-04',
      itemIndex: 0,
      recalculated: true,
      customerName: 'Paril',
      customerEmail: 'paril@gmail.com',
      sku: 'GLG-01',
      category: 'GELANG',
      modelName: 'Gelang Model Rantai Stang',
      photo: '/images/jewelry/glg-01.jpg',
      sizeNote: 'Lingkar pergelangan 16 cm (kebesaran)',
      initialWeight: 4.3,
      cutWeight: 0.8,
      finalWeight: 3.5,
      rate: 30,
      qty: 1,
      initialPrice: 129000,
      finalPrice: 105000,
      stageIndex: 2,
      status: 'Aktif',
      handledBy: 'Rina Marlina (Kasir)',
      date: shiftIsoDate(baseDate, -1),
      notes: 'Potong 0,8 gr rantai gelang agar pas di pergelangan tangan.',
    },
    {
      orderNo: '#PTG-2611-02',
      invoiceNo: '#INV-2611-07',
      itemIndex: 0,
      recalculated: false,
      customerName: 'Siti Rahmawati',
      customerEmail: 'siti@pelanggan.id',
      sku: 'KLG-04',
      category: 'KALUNG',
      modelName: 'Kalung Model Rantai Paper Klip',
      photo: '/images/jewelry/klg-04.jpeg',
      sizeNote: 'Panjang kalung 45 cm',
      initialWeight: 7.7,
      cutWeight: 0.7,
      finalWeight: 7.0,
      rate: 30,
      qty: 1,
      initialPrice: 231000,
      finalPrice: 210000,
      stageIndex: 1,
      status: 'Aktif',
      handledBy: 'Rina Marlina (Kasir)',
      date: shiftIsoDate(baseDate, -1),
      notes: 'Potong rantai paper klip 0,7 gr dan hitung ulang harga per gram.',
    },
    {
      orderNo: '#PTG-2611-03',
      invoiceNo: '#INV-2611-08',
      itemIndex: 0,
      recalculated: false,
      customerName: 'Dewi Lestari',
      customerEmail: 'dewi@pelanggan.id',
      sku: 'KLG-01',
      category: 'KALUNG',
      modelName: 'Kalung Model Italy',
      photo: '/images/jewelry/klg-01.jpeg',
      sizeNote: 'Pendekkan 2 cm dekat pengait',
      initialWeight: 5.6,
      cutWeight: 0.6,
      finalWeight: 5.0,
      rate: 30,
      qty: 1,
      initialPrice: 168000,
      finalPrice: 150000,
      stageIndex: 0,
      status: 'Aktif',
      handledBy: 'Bagas Prasetyo (Kasir)',
      date: shiftIsoDate(baseDate, 0),
      notes: 'Kalung agak panjang, minta dipotong 0,6 gr.',
    },
  ];
}

export const INITIAL_POTONG_ORDERS = createInitialPotongOrders();

export const INITIAL_STAFF = [
  { id: 'KSR-01', name: 'Rina Marlina', role: 'Kasir Operasional Utama', shift: 'Pagi (08:00 s.d. 16:00)', status: 'Aktif', phone: '0812-3456-7890' },
  { id: 'KSR-02', name: 'Bagas Prasetyo', role: 'Kasir Verifikasi dan Potong Rantai', shift: 'Siang (13:00 s.d. 21:00)', status: 'Aktif', phone: '0813-9876-5432' },
  { id: 'KSR-03', name: 'Dina Kusuma', role: 'Kasir Stok dan Etalase', shift: 'Pagi (08:00 s.d. 16:00)', status: 'Aktif', phone: '0811-2233-4455' },
];

export const DEMO_USERS = {
  pelanggan: {
    id: '#ES-2601',
    name: 'Paril',
    fullName: 'Paril',
    role: 'pelanggan',
    roleLabel: 'Pelanggan Member',
    workspaceName: 'Member Eropa Silver',
    email: 'paril@gmail.com',
    dashboardPath: '/pelanggan',
  },
  kasir: {
    id: '#KSR-0104',
    name: 'Rina',
    fullName: 'Rina Marlina',
    role: 'kasir',
    roleLabel: 'Kasir Operasional',
    workspaceName: 'Meja Kasir Eropa Silver',
    email: 'rina.kasir@eropasilver.id',
    dashboardPath: '/kasir',
  },
  owner: {
    id: '#OWN-0001',
    name: 'Hendra',
    fullName: 'H. Hendra Wijaya',
    role: 'owner',
    roleLabel: 'Pemilik Toko',
    workspaceName: 'Executive Owner Suite',
    email: 'owner@eropasilver.id',
    dashboardPath: '/owner',
  },
};

export const DEMO_PASSWORDS = {
  'paril@gmail.com': 'eropasilver2026',
  'rina.kasir@eropasilver.id': 'eropasilver2026',
  'rina.admin@eropasilver.id': 'eropasilver2026',
  'owner@eropasilver.id': 'eropasilver2026',
};

export function calculateJewelryPrice(weightGr, ratePerGram) {
  const w = parseFloat(String(weightGr).replace(',', '.')) || 0;
  const r = parseFloat(ratePerGram) || 30;
  const exactRupiah = Math.round(w * r * 1000);
  const roundedThousands = Math.round(w * r) * 1000;
  return {
    weight: Math.round(w * 100) / 100,
    rate: r,
    rawPrice: exactRupiah,
    finalPrice: roundedThousands,
    isRounded: exactRupiah !== roundedThousands,
  };
}

export function calculateCutPrice(initialWeightGr, cutWeightGr, ratePerGram) {
  const initW = Math.round((parseFloat(String(initialWeightGr).replace(',', '.')) || 0) * 100) / 100;
  const rawCut = Math.max(0, Math.round((parseFloat(String(cutWeightGr).replace(',', '.')) || 0) * 100) / 100);
  const maxAllowedCut = Math.max(0, Math.round((initW - 0.5) * 100) / 100);
  const remaining = Math.round((initW - rawCut) * 100) / 100;
  const isValidCut = rawCut === 0 || (rawCut > 0 && remaining >= 0.5);
  const safeCut = Math.min(rawCut, maxAllowedCut);
  const finalWeight = Math.round((initW - safeCut) * 100) / 100;
  const initCalc = calculateJewelryPrice(initW, ratePerGram);
  const finalCalc = calculateJewelryPrice(finalWeight, ratePerGram);

  return {
    initialWeight: initW,
    cutWeight: safeCut,
    finalWeight,
    rate: initCalc.rate,
    initialPrice: initCalc.finalPrice,
    finalPrice: finalCalc.finalPrice,
    maxAllowedCut,
    isValidCut,
  };
}

export function formatRupiah(amount, withPrefix = true) {
  const num = Math.round(Number(amount) || 0);
  const formatted = num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return withPrefix ? `Rp ${formatted}` : formatted;
}

export function formatGram(weight, withUnit = true, forceOneDecimal = true) {
  const num = Number(String(weight).replace(',', '.')) || 0;
  let str;
  if (forceOneDecimal) {
    const rounded2 = Math.round(num * 100) / 100;
    const isTwoDec = Math.round(rounded2 * 10) !== rounded2 * 10;
    str = isTwoDec ? rounded2.toFixed(2) : rounded2.toFixed(1);
  } else {
    str = String(Math.round(num * 100) / 100);
  }
  str = str.replace('.', ',');
  return withUnit ? `${str} gr` : str;
}

export function buildCatalogSummary(catalogList) {
  const byCategory = CATEGORIES.map((cat) => {
    const catItems = catalogList.filter((item) => item.category === cat.id);
    const totalWeight = catItems.reduce((sum, i) => sum + Number(i.weight), 0);
    const totalValue = catItems.reduce((sum, i) => sum + Number(i.price), 0);
    const totalStock = catItems.reduce((sum, i) => sum + Number(i.stock || 0), 0);
    return {
      ...cat,
      items: catItems,
      modelCount: catItems.length,
      totalWeight: Math.round(totalWeight * 100) / 100,
      totalValue: Math.round(totalValue),
      totalStock,
    };
  });

  const totalModels = catalogList.length;
  const totalWeight = Math.round(catalogList.reduce((sum, i) => sum + Number(i.weight), 0) * 100) / 100;
  const totalValue = Math.round(catalogList.reduce((sum, i) => sum + Number(i.price), 0));

  return {
    categories: byCategory,
    totalModels,
    totalWeight,
    totalValue,
  };
}
