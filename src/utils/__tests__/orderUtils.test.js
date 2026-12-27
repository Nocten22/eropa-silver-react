import { describe, expect, it } from 'vitest';
import { DEMO_USERS, INITIAL_CATALOG } from '../../data/seedData';
import {
  applyOrderVerification,
  applyPotongRecalculation,
  buildCheckoutResult,
  buildStandalonePotongResult,
  buildWalkInOrderResult,
  normalizeStoreData,
} from '../orderUtils';

describe('orderUtils', () => {
  it('creates Menunggu Bayar order without potongOrders when cart has no cuts', () => {
    const res = buildCheckoutResult({
      catalog: structuredClone(INITIAL_CATALOG),
      cart: [{ sku: 'CNC-01', qty: 1, cutWeight: 0 }],
      orders: [],
      potongOrders: [],
      session: DEMO_USERS.pelanggan,
      customerName: 'Paril',
      paymentMethod: 'QRIS Eropa Silver',
      todayIso: '2026-12-27',
    });
    expect(res.ok).toBe(true);
    expect(res.order.status).toBe('Menunggu Bayar');
    expect(res.order.channel).toBe('online');
    expect(res.potongOrders).toHaveLength(0);
  });

  it('creates Menunggu Hitung Ulang order + linked potongOrders when cart has 2 cut items, and only transitions to Menunggu Bayar after BOTH are recalculated', () => {
    const res = buildCheckoutResult({
      catalog: structuredClone(INITIAL_CATALOG),
      cart: [
        { sku: 'KLG-01', qty: 1, cutWeight: 0.6 },
        { sku: 'GLG-01', qty: 1, cutWeight: 0.3 },
      ],
      orders: [],
      potongOrders: [],
      session: DEMO_USERS.pelanggan,
      customerName: 'Paril',
      paymentMethod: 'Transfer BCA',
      todayIso: '2026-12-27',
    });

    expect(res.ok).toBe(true);
    expect(res.order.status).toBe('Menunggu Hitung Ulang');
    expect(res.potongOrders).toHaveLength(2);
    expect(
      res.potongOrders.every((p) => p.invoiceNo === res.order.invoiceNo && p.recalculated === false)
    ).toBe(true);

    // Recalculate 1st item only (actual cut 1.0 gr -> 4.6 gr * 30 = 138000)
    const firstCutOrder = res.potongOrders.find((p) => p.sku === 'KLG-01');
    const secondCutOrder = res.potongOrders.find((p) => p.sku === 'GLG-01');

    const step1 = applyPotongRecalculation({
      orders: res.orders,
      potongOrders: res.potongOrders,
      orderNo: firstCutOrder.orderNo,
      actualCutWeight: 1.0,
    });
    expect(step1.ok).toBe(true);
    expect(step1.transitionedToUnpaid).toBe(false);
    expect(step1.linkedOrder.status).toBe('Menunggu Hitung Ulang');

    // Recalculate 2nd item (actual cut 0.8 gr -> 3.5 gr * 30 = 105000)
    const step2 = applyPotongRecalculation({
      orders: step1.orders,
      potongOrders: step1.potongOrders,
      orderNo: secondCutOrder.orderNo,
      actualCutWeight: 0.8,
    });
    expect(step2.ok).toBe(true);
    expect(step2.transitionedToUnpaid).toBe(true);
    expect(step2.linkedOrder.status).toBe('Menunggu Bayar');
    expect(step2.linkedOrder.totalAmount).toBe(138000 + 105000);
    expect(step2.linkedOrder.totalWeight).toBe(8.1);
  });

  it('creates linked order and deducts 1 stock on standalone potong request, and rejects out-of-stock SKU', () => {
    const catalog = structuredClone(INITIAL_CATALOG);
    const res = buildStandalonePotongResult({
      catalog,
      orders: [],
      potongOrders: [],
      session: DEMO_USERS.pelanggan,
      sku: 'GLG-01',
      cutWeight: 0.8,
      sizeNote: '16 cm',
      notes: 'Pendekkan',
      todayIso: '2026-12-27',
    });
    expect(res.ok).toBe(true);
    expect(res.order.status).toBe('Menunggu Hitung Ulang');
    expect(res.potongOrder.invoiceNo).toBe(res.order.invoiceNo);
    expect(res.catalog.find((i) => i.sku === 'GLG-01').stock).toBe(9);

    const emptyStockCatalog = catalog.map((i) => (i.sku === 'GLG-01' ? { ...i, stock: 0 } : i));
    const fail = buildStandalonePotongResult({
      catalog: emptyStockCatalog,
      orders: [],
      potongOrders: [],
      session: DEMO_USERS.pelanggan,
      sku: 'GLG-01',
      cutWeight: 0.8,
      sizeNote: '16 cm',
      notes: '',
      todayIso: '2026-12-27',
    });
    expect(fail.ok).toBe(false);
  });

  it('creates completed walk-in POS order with immediate cut calculation and rejects over-stock qty', () => {
    const res = buildWalkInOrderResult({
      catalog: structuredClone(INITIAL_CATALOG),
      orders: [],
      items: [{ sku: 'KLG-02', qty: 1, cutWeight: 0.7 }],
      customerName: 'Budi Walk-in',
      paymentMethod: 'Tunai',
      todayIso: '2026-12-27',
    });
    expect(res.ok).toBe(true);
    expect(res.order.status).toBe('Selesai');
    expect(res.order.channel).toBe('walk-in');
    expect(res.order.totalWeight).toBe(2.5);
    expect(res.order.totalAmount).toBe(75000);
    expect(res.catalog.find((i) => i.sku === 'KLG-02').stock).toBe(11);

    const overStock = buildWalkInOrderResult({
      catalog: structuredClone(INITIAL_CATALOG),
      orders: [],
      items: [{ sku: 'KLG-02', qty: 99, cutWeight: 0 }],
      customerName: 'Budi',
      paymentMethod: 'Tunai',
      todayIso: '2026-12-27',
    });
    expect(overStock.ok).toBe(false);
  });

  it('normalizes legacy V2 localStorage data safely', () => {
    const legacy = {
      catalog: INITIAL_CATALOG,
      orders: [
        {
          invoiceNo: '#INV-OLD-1',
          date: '2026-11-01',
          items: [{ sku: 'KLG-01', weight: 5.6, qty: 1, price: 168000 }],
          totalAmount: 168000,
          status: 'Selesai',
        },
      ],
      potongOrders: [
        {
          orderNo: '#PTG-OLD-1',
          sku: 'KLG-01',
          initialWeight: 5.6,
          cutWeight: 0.6,
          finalWeight: 5.0,
          rate: 30,
          stageIndex: 2,
        },
      ],
      staff: [],
      cart: [],
    };
    const normalized = normalizeStoreData(legacy, '2026-12-27');
    expect(normalized.orders[0].channel).toBe('online');
    expect(normalized.potongOrders[0].recalculated).toBe(true);
    expect(normalized.potongOrders[0].itemIndex).toBeNull();
    expect(normalized.referenceDate).toBe('2026-12-27');
  });

  it('rejects recalculation when linked order is already Menunggu Verifikasi or Selesai', () => {
    const orders = [
      {
        invoiceNo: '#INV-LOCK-1',
        status: 'Menunggu Verifikasi',
        items: [{ sku: 'GLG-01', weight: 3.5, cutWeight: 0.8, qty: 1, price: 105000, recalculated: true }],
        totalWeight: 3.5,
        totalAmount: 105000,
      },
    ];
    const potongOrders = [
      {
        orderNo: '#PTG-LOCK-1',
        invoiceNo: '#INV-LOCK-1',
        itemIndex: 0,
        sku: 'GLG-01',
        initialWeight: 4.3,
        cutWeight: 0.8,
        finalWeight: 3.5,
        rate: 30,
        stageIndex: 2,
        recalculated: true,
      },
    ];
    const res = applyPotongRecalculation({
      orders,
      potongOrders,
      orderNo: '#PTG-LOCK-1',
      actualCutWeight: 1.5,
    });
    expect(res.ok).toBe(false);
  });

  it('matches legacy potongOrder without itemIndex against item at index >= 1 by SKU', () => {
    const orders = [
      {
        invoiceNo: '#INV-MULTI-1',
        status: 'Menunggu Hitung Ulang',
        items: [
          { sku: 'CNC-01', weight: 6.3, cutWeight: 0, qty: 1, price: 189000, recalculated: true },
          { sku: 'GLG-01', weight: 3.5, cutWeight: 0.8, qty: 1, price: 105000, recalculated: false },
        ],
        totalWeight: 9.8,
        totalAmount: 294000,
      },
    ];
    const potongOrders = [
      {
        orderNo: '#PTG-MULTI-1',
        invoiceNo: '#INV-MULTI-1',
        itemIndex: null,
        sku: 'GLG-01',
        initialWeight: 4.3,
        cutWeight: 0.8,
        finalWeight: 3.5,
        rate: 30,
        stageIndex: 0,
        recalculated: false,
      },
    ];
    const res = applyPotongRecalculation({
      orders,
      potongOrders,
      orderNo: '#PTG-MULTI-1',
      actualCutWeight: 1.3,
    });
    expect(res.ok).toBe(true);
    expect(res.transitionedToUnpaid).toBe(true);
    expect(res.linkedOrder.status).toBe('Menunggu Bayar');
    expect(res.linkedOrder.items[1].weight).toBe(3.0);
    expect(res.linkedOrder.totalAmount).toBe(189000 + 90000);
  });

  it('accepts valid max-cut weight without IEEE 754 float rejection (e.g. 4.1 - 3.6 = 0.5)', () => {
    const customCatalog = [
      {
        ...INITIAL_CATALOG[0],
        sku: 'KLG-FP',
        weight: 4.1,
        rate: 30,
        price: 123000,
        stock: 5,
        bisaDipotong: true,
      },
    ];
    const standalone = buildStandalonePotongResult({
      catalog: customCatalog,
      orders: [],
      potongOrders: [],
      session: DEMO_USERS.pelanggan,
      sku: 'KLG-FP',
      cutWeight: 3.6,
      sizeNote: 'Pendek',
      notes: '',
      todayIso: '2026-12-27',
    });
    expect(standalone.ok).toBe(true);
    expect(standalone.potongOrder.finalWeight).toBe(0.5);

    const recalc = applyPotongRecalculation({
      orders: standalone.orders,
      potongOrders: standalone.potongOrders,
      orderNo: standalone.potongOrder.orderNo,
      actualCutWeight: 3.6,
    });
    expect(recalc.ok).toBe(true);
    expect(recalc.updatedPotong.finalWeight).toBe(0.5);

    const walkIn = buildWalkInOrderResult({
      catalog: customCatalog,
      orders: [],
      items: [{ sku: 'KLG-FP', qty: 1, cutWeight: 3.6 }],
      customerName: 'Walk-in',
      paymentMethod: 'Tunai',
      todayIso: '2026-12-27',
    });
    expect(walkIn.ok).toBe(true);
    expect(walkIn.order.totalWeight).toBe(0.5);
  });

  it('rejects verifyOrder when target order status is Menunggu Hitung Ulang', () => {
    const orders = [
      { invoiceNo: '#INV-WAIT-1', status: 'Menunggu Hitung Ulang', paymentProof: null },
    ];
    const approveRes = applyOrderVerification({ orders, invoiceNo: '#INV-WAIT-1', approved: true });
    expect(approveRes.ok).toBe(false);
    const rejectRes = applyOrderVerification({ orders, invoiceNo: '#INV-WAIT-1', approved: false });
    expect(rejectRes.ok).toBe(false);
  });
});
