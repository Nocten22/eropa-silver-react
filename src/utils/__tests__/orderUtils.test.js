import { describe, expect, it } from 'vitest';
import { DEMO_USERS, INITIAL_CATALOG } from '../../data/seedData';
import {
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
    expect(normalized.referenceDate).toBe('2026-12-27');
  });
});
