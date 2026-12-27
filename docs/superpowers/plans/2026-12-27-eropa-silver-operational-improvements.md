# Eropa Silver Operational Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify the chain-cutting and payment workflow (pay after kasir recalculation), add Owner sales/revenue reporting with actual top-selling category metrics, add Kasir walk-in POS, SKU photo upload with compression, dynamic local dates, and a Vitest test suite.

**Architecture:** Extract pure business logic into focused modules under `src/utils/` (`dateUtils.js`, `orderUtils.js`, `reportUtils.js`, `imageUtils.js`) tested directly with Vitest. `StoreContext.jsx` orchestrates state and `localStorage` persistence with backward-compatible normalization for `EROPA_SILVER_REACT_DATA_V2`, while React pages (`PelangganDashboard`, `KasirDashboard`, `OwnerDashboard`, `LaporanPenjualanPage`) consume the context actions and helpers.

**Tech Stack:** React 19, Vite 6, Tailwind CSS 4, React Router 7, Lucide React, Vitest, JavaScript (ESM).

**Spec:** `docs/superpowers/specs/2026-12-27-eropa-silver-operational-improvements-design.md`

## Global Constraints

- Stay on React 19 + Vite 6 + Tailwind CSS 4 + React Router 7 + Lucide React in plain JavaScript (ESM); do not migrate to TypeScript.
- Client-side persistence only (`localStorage` / `sessionStorage`); no backend or external database.
- Pricing formula unchanged: `Math.round(weight * rate) * 1000` (rates `30` or `35`), minimum final weight after cut `0.5 gr`, cutting allowed only for `KALUNG` and `GELANG` with `bisaDipotong: true`.
- Preserve backward compatibility with existing `EROPA_SILVER_REACT_DATA_V2` payloads in `localStorage`.
- Maintain the *Purple Love* (`#6A1B9A`–`#E1BEE7`) + *Dark Obsidian Bento* (`#0F0E14`–`#2E2A40`) design system and Bahasa Indonesia UI copy.

## Review Focus

- Multi-item order with 2+ cuttable items: recalculating only one `potongOrder` updates its line item and invoice totals but keeps `order.status === 'Menunggu Hitung Ulang'` until all cut items on that invoice are recalculated (pinned in Task 2).
- Legacy `EROPA_SILVER_REACT_DATA_V2` payload missing `channel`, `invoiceNo`, `itemIndex`, or `recalculated`: `normalizeStoreData` fills safe defaults without throwing (pinned in Task 2).
- Out-of-stock SKU (`stock === 0`) or requested qty exceeding stock in standalone cut or walk-in POS: rejected cleanly without negative stock or partial order creation (pinned in Task 2).
- Empty sales report filter result (0 completed orders): returns `totalRevenue: 0`, `avgOrderValue: 0` (no `NaN`), `topCategory: null`, and empty `orders: []` (pinned in Task 3).
- Local timezone date formatting (WIB/UTC+7 near midnight): `getTodayIsoDate` uses local `getFullYear`/`getMonth`/`getDate`, never UTC `toISOString()` (pinned in Task 1).

---

### Task 1: Vitest Setup, Local Date Utilities, & Relative Seed Data

**Files:**
- Modify: `package.json`
- Create: `src/utils/dateUtils.js`
- Modify: `src/data/seedData.js`
- Test: `src/utils/__tests__/dateUtils.test.js`

**Interfaces:**
- Consumes: none.
- Produces:
  - `src/utils/dateUtils.js`:
    - `getTodayIsoDate(date?: Date) -> string` (`'YYYY-MM-DD'` in local time)
    - `shiftIsoDate(baseDate: Date | string, offsetDays: number) -> string` (`'YYYY-MM-DD'`)
    - `formatMonthYearId(date?: Date) -> string` (e.g. `'Des 2026'`)
    - `getMonthRangeIso(date?: Date) -> { start: string, end: string }`
    - `getLastNDaysRangeIso(days: number, date?: Date) -> { start: string, end: string }`
  - `src/data/seedData.js`:
    - `createInitialOrders(baseDate?: Date) -> Order[]`
    - `createInitialPotongOrders(baseDate?: Date) -> PotongOrder[]`
    - Preserves `INITIAL_ORDERS` and `INITIAL_POTONG_ORDERS` exports (generated from `new Date()`) with consistent `invoiceNo`, `itemIndex`, `recalculated`, and `channel` fields.

- [ ] **Step 1: Install Vitest and add test scripts to `package.json`**

Run: `npm install -D vitest`
Add `"test": "vitest run"` and `"test:watch": "vitest"` to `scripts` in `package.json`.

- [ ] **Step 2: Write the failing test in `src/utils/__tests__/dateUtils.test.js`**

```js
import { describe, expect, it } from 'vitest';
import {
  formatMonthYearId,
  getLastNDaysRangeIso,
  getMonthRangeIso,
  getTodayIsoDate,
  shiftIsoDate,
} from '../dateUtils';
import { createInitialOrders, createInitialPotongOrders } from '../../data/seedData';

describe('dateUtils', () => {
  it('formats local date as YYYY-MM-DD without UTC shift', () => {
    const localMidnight = new Date(2026, 11, 27, 0, 15, 0);
    expect(getTodayIsoDate(localMidnight)).toBe('2026-12-27');
  });

  it('shifts ISO dates by positive and negative days', () => {
    expect(shiftIsoDate(new Date(2026, 11, 27), -3)).toBe('2026-12-24');
    expect(shiftIsoDate('2026-12-01', -1)).toBe('2026-11-30');
  });

  it('formats Indonesian short month and year', () => {
    expect(formatMonthYearId(new Date(2026, 11, 27))).toBe('Des 2026');
    expect(formatMonthYearId(new Date(2026, 0, 5))).toBe('Jan 2026');
  });

  it('computes month range and last N days range', () => {
    const ref = new Date(2026, 11, 27);
    expect(getMonthRangeIso(ref)).toEqual({ start: '2026-12-01', end: '2026-12-27' });
    expect(getLastNDaysRangeIso(30, ref)).toEqual({ start: '2026-11-28', end: '2026-12-27' });
  });
});

describe('relative seedData factories', () => {
  it('generates orders and potongOrders relative to baseDate with valid links', () => {
    const ref = new Date(2026, 11, 27);
    const orders = createInitialOrders(ref);
    const potongOrders = createInitialPotongOrders(ref);

    expect(orders.some((o) => o.date === '2026-12-27')).toBe(true);
    expect(orders.every((o) => o.channel === 'online' || o.channel === 'walk-in')).toBe(true);
    expect(potongOrders.every((p) => typeof p.invoiceNo === 'string' && typeof p.recalculated === 'boolean')).toBe(true);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test -- src/utils/__tests__/dateUtils.test.js`
Expected: FAIL because `src/utils/dateUtils.js` does not exist yet.

- [ ] **Step 4: Implement `src/utils/dateUtils.js` and update `src/data/seedData.js`**

- In `src/utils/dateUtils.js`: implement `getTodayIsoDate`, `shiftIsoDate`, `formatMonthYearId` (Indonesian month abbreviations: `Jan, Feb, Mar, Apr, Mei, Jun, Jul, Agu, Sep, Okt, Nov, Des`), `getMonthRangeIso`, and `getLastNDaysRangeIso` using local `Date` components.
- In `src/data/seedData.js`: implement `createInitialOrders(baseDate = new Date())` and `createInitialPotongOrders(baseDate = new Date())` using `shiftIsoDate` so demo orders span the last ~15 days (populating both *"Bulan Ini"* and *"30 Hari Terakhir"*). Ensure every order has `channel: 'online'` and every `potongOrder` has `invoiceNo`, `itemIndex`, and `recalculated` (with `#PTG-2611-01` linked to `#INV-2611-04` as `recalculated: true`, and `#PTG-2611-02`/`#PTG-2611-03` linked to matching `'Menunggu Hitung Ulang'` orders or existing invoices cleanly). Keep `INITIAL_ORDERS = createInitialOrders()` and `INITIAL_POTONG_ORDERS = createInitialPotongOrders()`.

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- src/utils/__tests__/dateUtils.test.js`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json src/utils/dateUtils.js src/data/seedData.js src/utils/__tests__/dateUtils.test.js
git commit -m "feat: add Vitest, local date utilities, and relative seed data"
```

---

### Task 2: Unified Order, Chain-Cut Sync, & Walk-in POS Logic

**Files:**
- Create: `src/utils/orderUtils.js`
- Test: `src/utils/__tests__/orderUtils.test.js`

**Interfaces:**
- Consumes: `calculateCutPrice` from `src/data/seedData.js`.
- Produces (`src/utils/orderUtils.js`):
  - `normalizeStoreData(rawData: object, fallbackDate: string) -> object`
  - `buildCheckoutResult({ catalog, cart, orders, potongOrders, session, customerName, paymentMethod, todayIso }) -> { ok: boolean, requireAuth?: boolean, message?: string, catalog?: CatalogItem[], orders?: Order[], potongOrders?: PotongOrder[], order?: Order, createdPotongCount?: number }`
  - `buildStandalonePotongResult({ catalog, orders, potongOrders, session, sku, cutWeight, sizeNote, notes, todayIso }) -> { ok: boolean, message?: string, catalog?: CatalogItem[], orders?: Order[], potongOrders?: PotongOrder[], order?: Order, potongOrder?: PotongOrder }`
  - `applyPotongRecalculation({ orders, potongOrders, orderNo, actualCutWeight }) -> { ok: boolean, message?: string, orders?: Order[], potongOrders?: PotongOrder[], updatedPotong?: PotongOrder, linkedOrder?: Order, transitionedToUnpaid?: boolean }`
  - `buildWalkInOrderResult({ catalog, orders, items, customerName, paymentMethod, todayIso }) -> { ok: boolean, message?: string, catalog?: CatalogItem[], orders?: Order[], order?: Order }`

- [ ] **Step 1: Write the failing test in `src/utils/__tests__/orderUtils.test.js`**

Cover all core flows and Review Focus cases:
```js
import { describe, expect, it } from 'vitest';
import { INITIAL_CATALOG, DEMO_USERS } from '../../data/seedData';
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
    expect(res.potongOrders.every((p) => p.invoiceNo === res.order.invoiceNo && p.recalculated === false)).toBe(true);

    // Recalculate 1st item only (actual cut 1.0 gr -> 4.6 gr * 30 = 138000)
    const step1 = applyPotongRecalculation({
      orders: res.orders,
      potongOrders: res.potongOrders,
      orderNo: res.potongOrders[0].orderNo,
      actualCutWeight: 1.0,
    });
    expect(step1.ok).toBe(true);
    expect(step1.transitionedToUnpaid).toBe(false);
    expect(step1.linkedOrder.status).toBe('Menunggu Hitung Ulang');

    // Recalculate 2nd item (actual cut 0.8 gr -> 3.5 gr * 30 = 105000)
    const step2 = applyPotongRecalculation({
      orders: step1.orders,
      potongOrders: step1.potongOrders,
      orderNo: res.potongOrders[1].orderNo,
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
      orders: [{ invoiceNo: '#INV-OLD-1', date: '2026-11-01', items: [{ sku: 'KLG-01', weight: 5.6, qty: 1, price: 168000 }], totalAmount: 168000, status: 'Selesai' }],
      potongOrders: [{ orderNo: '#PTG-OLD-1', sku: 'KLG-01', initialWeight: 5.6, cutWeight: 0.6, finalWeight: 5.0, rate: 30, stageIndex: 2 }],
      staff: [],
      cart: [],
    };
    const normalized = normalizeStoreData(legacy, '2026-12-27');
    expect(normalized.orders[0].channel).toBe('online');
    expect(normalized.potongOrders[0].recalculated).toBe(true);
    expect(normalized.referenceDate).toBe('2026-12-27');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/utils/__tests__/orderUtils.test.js`
Expected: FAIL because `src/utils/orderUtils.js` does not exist.

- [ ] **Step 3: Implement `src/utils/orderUtils.js`**

Implement all 5 exported functions using pure immutable updates, invoice numbering based on `todayIso` (`#INV-YYMM-NN`) and `#PTG-YYMM-NN` (ensuring uniqueness against existing orders/potongOrders), stock validation (`stock >= qty`), and minimum `0.5 gr` validation via `calculateCutPrice`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/utils/__tests__/orderUtils.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/orderUtils.js src/utils/__tests__/orderUtils.test.js
git commit -m "feat: add pure order, chain-cut sync, and walk-in POS utilities"
```

---

### Task 3: Sales Report Aggregation, Actual Top-Selling Category, & Excel Export

**Files:**
- Create: `src/utils/reportUtils.js`
- Test: `src/utils/__tests__/reportUtils.test.js`

**Interfaces:**
- Consumes: `CATEGORIES`, `formatGram`, `formatRupiah` from `src/data/seedData.js`.
- Produces (`src/utils/reportUtils.js`):
  - `filterSalesOrders(orders: Order[], { startDate?: string, endDate?: string, channel?: 'ALL' | 'online' | 'walk-in' }) -> Order[]`
  - `buildSalesReport(orders: Order[], { startDate?: string, endDate?: string, channel?: 'ALL' | 'online' | 'walk-in' }) -> { orders: Order[], totalRevenue: number, orderCount: number, totalWeightSold: number, avgOrderValue: number, categories: Array<{ id, name, qtySold, totalWeightSold, totalRevenue, pctRevenue }>, topCategory: object | null }`
  - `buildSalesExcelHtml(report: object, { startDate?: string, endDate?: string, channel?: string }) -> string`

- [ ] **Step 1: Write the failing test in `src/utils/__tests__/reportUtils.test.js`**

```js
import { describe, expect, it } from 'vitest';
import { buildSalesExcelHtml, buildSalesReport, filterSalesOrders } from '../reportUtils';

const sampleOrders = [
  {
    invoiceNo: '#INV-1',
    date: '2026-12-20',
    channel: 'online',
    status: 'Selesai',
    totalWeight: 10.0,
    totalAmount: 300000,
    items: [{ sku: 'KLG-03', category: 'KALUNG', weight: 10.0, qty: 1, price: 300000 }],
  },
  {
    invoiceNo: '#INV-2',
    date: '2026-12-25',
    channel: 'walk-in',
    status: 'Selesai',
    totalWeight: 4.0,
    totalAmount: 140000,
    items: [{ sku: 'CNC-02', category: 'CINCIN', weight: 2.0, qty: 2, price: 70000 }],
  },
  {
    invoiceNo: '#INV-3',
    date: '2026-12-26',
    channel: 'online',
    status: 'Menunggu Bayar',
    totalWeight: 20.0,
    totalAmount: 600000,
    items: [{ sku: 'GLG-04', category: 'GELANG', weight: 20.0, qty: 1, price: 600000 }],
  },
];

describe('reportUtils', () => {
  it('filters only completed orders by date range and channel', () => {
    const filtered = filterSalesOrders(sampleOrders, {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      channel: 'ALL',
    });
    expect(filtered.map((o) => o.invoiceNo)).toEqual(['#INV-1', '#INV-2']);

    const walkInOnly = filterSalesOrders(sampleOrders, { channel: 'walk-in' });
    expect(walkInOnly.map((o) => o.invoiceNo)).toEqual(['#INV-2']);
  });

  it('computes KPIs and actual top-selling category from completed sales', () => {
    const report = buildSalesReport(sampleOrders, { startDate: '2026-12-01', endDate: '2026-12-31' });
    expect(report.totalRevenue).toBe(440000);
    expect(report.orderCount).toBe(2);
    expect(report.totalWeightSold).toBe(14.0);
    expect(report.avgOrderValue).toBe(220000);
    expect(report.topCategory.id).toBe('KALUNG');
    expect(report.topCategory.totalRevenue).toBe(300000);
  });

  it('handles zero matching sales without NaN and returns null topCategory', () => {
    const empty = buildSalesReport(sampleOrders, { startDate: '2025-01-01', endDate: '2025-01-31' });
    expect(empty.totalRevenue).toBe(0);
    expect(empty.orderCount).toBe(0);
    expect(empty.avgOrderValue).toBe(0);
    expect(empty.topCategory).toBeNull();
  });

  it('generates Excel HTML containing summary and invoice numbers', () => {
    const report = buildSalesReport(sampleOrders, {});
    const html = buildSalesExcelHtml(report, { startDate: '2026-12-01', endDate: '2026-12-31', channel: 'ALL' });
    expect(html).toContain('LAPORAN PENJUALAN TOKO EROPA SILVER');
    expect(html).toContain('#INV-1');
    expect(html).toContain('#INV-2');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/utils/__tests__/reportUtils.test.js`
Expected: FAIL because `src/utils/reportUtils.js` does not exist.

- [ ] **Step 3: Implement `src/utils/reportUtils.js`**

Implement `filterSalesOrders`, `buildSalesReport`, and `buildSalesExcelHtml`. Rank `topCategory` by `totalRevenue` desc, tie-breaking by `totalWeightSold` desc; only return a `topCategory` when `totalRevenue > 0`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- src/utils/__tests__/reportUtils.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/reportUtils.js src/utils/__tests__/reportUtils.test.js
git commit -m "feat: add sales report aggregation and Excel export utilities"
```

---

### Task 4: Image Compression Helper & `StoreContext` Integration

**Files:**
- Create: `src/utils/imageUtils.js`
- Test: `src/utils/__tests__/imageUtils.test.js`
- Modify: `src/context/StoreContext.jsx`

**Interfaces:**
- Consumes: `dateUtils.js`, `orderUtils.js`, `reportUtils.js`.
- Produces:
  - `src/utils/imageUtils.js`:
    - `DEFAULT_CATEGORY_PHOTOS` map and `getDefaultPhotoForCategory(category: string) -> string`
    - `computeScaledDimensions(width: number, height: number, maxSize?: number) -> { width: number, height: number }`
    - `compressImageFile(file: File, options?: { maxSize?: number, quality?: number }) -> Promise<string>`
  - `src/context/StoreContext.jsx` additions/updates in context `value`:
    - `createWalkInOrder({ items, customerName, paymentMethod }) -> { ok, order? }`
    - `exportSalesExcel({ startDate, endDate, channel }) -> void`
    - `saveCatalogItem({ sku, category, model, weight, rate, stock, bisaDipotong, photo }) -> string`
    - `checkout`, `createPotongOrder`, `recalculatePotongOrder` now delegate to `orderUtils.js`
    - `localStorage.setItem` catches `QuotaExceededError` and notifies the user with a warning toast.

- [ ] **Step 1: Write the failing test in `src/utils/__tests__/imageUtils.test.js`**

```js
import { describe, expect, it } from 'vitest';
import { computeScaledDimensions, getDefaultPhotoForCategory } from '../imageUtils';

describe('imageUtils', () => {
  it('scales landscape and portrait dimensions proportionally within maxSize', () => {
    expect(computeScaledDimensions(1200, 600, 600)).toEqual({ width: 600, height: 300 });
    expect(computeScaledDimensions(400, 1000, 600)).toEqual({ width: 240, height: 600 });
    expect(computeScaledDimensions(300, 200, 600)).toEqual({ width: 300, height: 200 });
  });

  it('returns default category photo with fallback', () => {
    expect(getDefaultPhotoForCategory('GELANG')).toBe('/images/jewelry/glg-01.jpg');
    expect(getDefaultPhotoForCategory('UNKNOWN')).toBe('/images/jewelry/klg-01.jpeg');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/utils/__tests__/imageUtils.test.js`
Expected: FAIL because `src/utils/imageUtils.js` does not exist.

- [ ] **Step 3: Implement `src/utils/imageUtils.js` and update `src/context/StoreContext.jsx`**

- In `src/utils/imageUtils.js`: implement `getDefaultPhotoForCategory`, `computeScaledDimensions`, and `compressImageFile` (reads `File` with `FileReader`, draws onto an offscreen `canvas` at scaled dimensions, exports `canvas.toDataURL('image/jpeg', quality)`).
- In `src/context/StoreContext.jsx`:
  - Use `getTodayIsoDate()` for `referenceDate` and `createInitialOrders()` / `createInitialPotongOrders()` in `createInitialData()`.
  - Pass loaded `localStorage` data through `normalizeStoreData(parsed, getTodayIsoDate())`.
  - Wire `checkout`, `createPotongOrder`, `recalculatePotongOrder`, and new `createWalkInOrder` to `orderUtils.js`.
  - Update `saveCatalogItem` to accept optional `photo` (keep existing photo on edit if not provided; use `getDefaultPhotoForCategory(category)` on new SKU if not provided).
  - Add `exportSalesExcel({ startDate, endDate, channel })` using `buildSalesReport` + `buildSalesExcelHtml`.
  - In the `localStorage.setItem` effect, detect `QuotaExceededError` and call `notify('Penyimpanan Penuh', 'Ukuran foto/data melebihi batas browser. Gunakan foto lebih kecil atau reset data.', 'warning')`.

- [ ] **Step 4: Run all tests and production build**

Run: `npm test && npm run build`
Expected: All unit tests PASS and Vite build succeeds with 0 errors.

- [ ] **Step 5: Commit**

```bash
git add src/utils/imageUtils.js src/utils/__tests__/imageUtils.test.js src/context/StoreContext.jsx
git commit -m "feat: integrate orderUtils, image compression, and sales export into StoreContext"
```

---

### Task 5: Customer & Shared UI Updates (Opsi 1 Status + Dynamic Dates)

**Files:**
- Modify: `src/components/BentoShell.jsx`
- Modify: `src/components/ReceiptModal.jsx`
- Modify: `src/pages/PelangganDashboard.jsx`

**Interfaces:**
- Consumes: `formatMonthYearId` from `src/utils/dateUtils.js`, updated `order.status` (`'Menunggu Hitung Ulang'`), `order.channel`, `potongOrder.invoiceNo` from `StoreContext`.
- Produces: Customer-facing UI reflecting Opsi 1 (cannot pay while `'Menunggu Hitung Ulang'`), dynamic month badges everywhere, and clear receipt channel/status display.

- [ ] **Step 1: Update `src/components/BentoShell.jsx`**

Replace hardcoded `'Nov 2026'` badge with `formatMonthYearId()`.

- [ ] **Step 2: Update `src/components/ReceiptModal.jsx`**

Display channel label (`Transaksi Walk-in` vs `Pesanan Online`) when `order.channel` is present, and show an informational note on the receipt if `order.status === 'Menunggu Hitung Ulang'` stating that the total is an estimate pending kasir recalculation.

- [ ] **Step 3: Update `src/pages/PelangganDashboard.jsx`**

- Replace hardcoded `'Nov 2026'` badge with `formatMonthYearId()`.
- Separate `recalculatingOrders = myOrders.filter((o) => o.status === 'Menunggu Hitung Ulang')` and include them in the "Tagihan Menunggu Tindakan" card with a distinct badge (`Menunggu Hitung Ulang`) and NO *Bayar* button (only *Menunggu Bayar* shows the *Bayar* button).
- Update status badge styling in both Dashboard recent orders and the `riwayat` table to style `'Menunggu Hitung Ulang'` cleanly (e.g., `bg-sky-500/15 text-sky-300`), ensuring *Bayar Tagihan* only appears for `'Menunggu Bayar'`.
- In *Pelacak Potong Perhiasan*, show the linked `activePotongOrder.invoiceNo` if present, and when `createPotongOrder` succeeds, navigate back to `dashboard` (or show toast mentioning the linked invoice).

- [ ] **Step 4: Verify build and tests**

Run: `npm test && npm run build`
Expected: PASS and 0 build errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/BentoShell.jsx src/components/ReceiptModal.jsx src/pages/PelangganDashboard.jsx
git commit -m "feat: update customer dashboard, BentoShell, and receipt for linked cut status and dynamic dates"
```

---

### Task 6: Kasir Dashboard — Walk-in POS, SKU Photo Upload, & Linked Cut Queue

**Files:**
- Modify: `src/pages/KasirDashboard.jsx`

**Interfaces:**
- Consumes: `createWalkInOrder`, `saveCatalogItem` (with `photo`), `recalculatePotongOrder`, `notify` from `StoreContext`; `compressImageFile`, `getDefaultPhotoForCategory` from `src/utils/imageUtils.js`; `calculateCutPrice` from `src/data/seedData.js`.
- Produces: Complete Kasir operational workspace with Walk-in POS tab, compressed photo upload on SKU form, and linked `invoiceNo` visibility in Cut Queue & Verification.

- [ ] **Step 1: Add SKU Photo Upload to `KasirDashboard.jsx` Calculator/Editor Form**

- Add `calcPhoto` state (loaded from `found.photo` when editing, or `''` for new SKU).
- Add a compact photo preview thumbnail + `<input type="file" accept="image/*" />` that compresses via `compressImageFile(file)` and sets `calcPhoto`, plus a *Reset Foto Default* button.
- Pass `photo: calcPhoto || undefined` into `saveCatalogItem(...)`.

- [ ] **Step 2: Add *Kasir POS (Walk-in)* Navigation & Workspace to `KasirDashboard.jsx`**

- Add nav item `{ id: 'pos', label: 'Kasir POS (Walk-in)', icon: ShoppingCart }` under `OPERASIONAL`.
- Build a 2-column Bento layout for `activeNav === 'pos'`:
  - Left: searchable/filterable list of in-stock catalog items (`stock > 0`) with "+ Tambah" button.
  - Right: active POS cart (`posItems`), qty +/- controls bounded by stock, inline optional *Potong Rantai (gr)* input for `bisaDipotong` items with live recalculated final weight & price, customer name input (default `'Pelanggan Walk-in'`), payment method selector (`Tunai`, `QRIS Eropa Silver`, `Transfer BCA`, `Transfer Mandiri`, `Transfer BRI`), total weight & amount summary, and **Selesaikan & Cetak Nota** button that calls `createWalkInOrder`, clears `posItems`, and opens `ReceiptModal`.

- [ ] **Step 3: Update Cut Queue & Verification Table in `KasirDashboard.jsx`**

- In both overview cut queue and full `potong` table, show linked `po.invoiceNo` badge (if present) and whether it has been recalculated (`Sudah Dihitung Ulang` vs `Perlu Hitung Ulang`).
- In `verifikasi` table & overview pending queue, treat `'Menunggu Hitung Ulang'` clearly with its own badge and do NOT show the *Setujui* payment button until the order has moved past `'Menunggu Hitung Ulang'`.

- [ ] **Step 4: Verify build and tests**

Run: `npm test && npm run build`
Expected: PASS and 0 build errors.

- [ ] **Step 5: Commit**

```bash
git add src/pages/KasirDashboard.jsx
git commit -m "feat: add Kasir walk-in POS, SKU photo upload, and linked cut queue UI"
```

---

### Task 7: Owner Sales Report, Actual Top Category, & Printable `/laporan-penjualan`

**Files:**
- Create: `src/pages/LaporanPenjualanPage.jsx`
- Modify: `src/pages/OwnerDashboard.jsx`
- Modify: `src/pages/LaporanHargaPage.jsx`
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes: `buildSalesReport` from `src/utils/reportUtils.js`, `getTodayIsoDate`, `getMonthRangeIso`, `getLastNDaysRangeIso` from `src/utils/dateUtils.js`, `exportSalesExcel` from `StoreContext`, `ReceiptModal`.
- Produces:
  - Route `/laporan-penjualan` (`RequireRole allowedRoles={['owner', 'kasir']}`) with print PDF & Excel export.
  - Accurate *"Kategori Terlaris"* KPI in `OwnerDashboard` based on completed sales.
  - Interactive *Laporan Penjualan & Omzet* view inside `OwnerDashboard`.

- [ ] **Step 1: Create `src/pages/LaporanPenjualanPage.jsx`**

- Read `start`, `end`, `channel`, and `autoprint` from `useSearchParams()`.
- Compute report with `buildSalesReport(data.orders, { startDate, endDate, channel })`.
- Render a print-ready white sheet (matching `LaporanHargaPage.jsx` styling with `.no-print` toolbar, `.print-sheet`, official header, period & channel metadata, 4 summary metrics, category sales table, transaction list table, and signature footer).
- Provide *Unduh Excel (`.xls`)* (`exportSalesExcel`) and *Cetak atau Simpan PDF* (`window.print()`).

- [ ] **Step 2: Register `/laporan-penjualan` in `src/App.jsx` and update `src/pages/LaporanHargaPage.jsx`**

- Add `/laporan-penjualan` route wrapped in `<RequireRole allowedRoles={['owner', 'kasir']}>` in `src/App.jsx`.
- Replace hardcoded `'2026-11-06'` fallback in `src/pages/LaporanHargaPage.jsx` with `getTodayIsoDate()`.

- [ ] **Step 3: Upgrade `src/pages/OwnerDashboard.jsx`**

- Replace hardcoded `'2026-11-06'` with `getTodayIsoDate()`.
- Compute overall actual sales report (`buildSalesReport(data.orders, {})`) so the *"Kategori Terlaris"* KPI card displays the top-selling category by actual completed sales revenue & weight (or `"Belum ada"` if none).
- Add nav item `{ id: 'penjualan', label: 'Laporan Penjualan', icon: TrendingUp }` under `EKSEKUTIF` (or `MANAJEMEN`).
- Implement `activeNav === 'penjualan'` section with:
  - Date range inputs (`salesStart`, `salesEnd`, initialized with `getMonthRangeIso()`), quick preset buttons (*Bulan Ini*, *30 Hari Terakhir*, *Semua Data*), and channel filter (`ALL`, `online`, `walk-in`).
  - 4 summary KPI cards: *Omzet Lunas*, *Transaksi Selesai*, *Gramasi Terjual*, *Rata-rata per Nota*.
  - Category sales breakdown bars + table.
  - Filtered completed transactions table with *Nota* button opening `ReceiptModal`.
  - Action buttons: *Cetak / Simpan PDF* (links to `/laporan-penjualan?start=...&end=...&channel=...&autoprint=1`) and *Unduh Excel (`.xls`)* (`exportSalesExcel`).

- [ ] **Step 4: Run full test suite and production build**

Run: `npm test && npm run build`
Expected: All Vitest tests PASS and `vite build` succeeds cleanly.

- [ ] **Step 5: Commit**

```bash
git add src/App.jsx src/pages/LaporanHargaPage.jsx src/pages/LaporanPenjualanPage.jsx src/pages/OwnerDashboard.jsx
git commit -m "feat: add Owner sales report, printable sales page, and actual top-selling category KPI"
```
