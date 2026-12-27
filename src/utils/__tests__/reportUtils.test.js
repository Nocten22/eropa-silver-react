import { describe, expect, it } from 'vitest';
import { buildSalesExcelHtml, buildSalesReport, filterSalesOrders } from '../reportUtils';

const sampleOrders = [
  {
    invoiceNo: '#INV-1',
    customerName: 'Paril',
    date: '2026-12-20',
    channel: 'online',
    paymentMethod: 'Transfer BCA',
    status: 'Selesai',
    totalWeight: 10.0,
    totalAmount: 300000,
    items: [{ sku: 'KLG-03', name: 'Kalung Model Tambang', category: 'KALUNG', weight: 10.0, qty: 1, price: 300000 }],
  },
  {
    invoiceNo: '#INV-2',
    customerName: 'Pelanggan Walk-in',
    date: '2026-12-25',
    channel: 'walk-in',
    paymentMethod: 'Tunai',
    status: 'Selesai',
    totalWeight: 4.0,
    totalAmount: 140000,
    items: [{ sku: 'CNC-02', name: 'Cincin Model Mata Satu 1', category: 'CINCIN', weight: 2.0, qty: 2, price: 70000 }],
  },
  {
    invoiceNo: '#INV-3',
    customerName: 'Siti',
    date: '2026-12-26',
    channel: 'online',
    paymentMethod: 'Transfer Mandiri',
    status: 'Menunggu Bayar',
    totalWeight: 20.0,
    totalAmount: 600000,
    items: [{ sku: 'GLG-04', name: 'Gelang Model Sisik Naga', category: 'GELANG', weight: 20.0, qty: 1, price: 600000 }],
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
    const report = buildSalesReport(sampleOrders, {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    });
    expect(report.totalRevenue).toBe(440000);
    expect(report.orderCount).toBe(2);
    expect(report.totalWeightSold).toBe(14.0);
    expect(report.avgOrderValue).toBe(220000);
    expect(report.topCategory.id).toBe('KALUNG');
    expect(report.topCategory.totalRevenue).toBe(300000);
  });

  it('handles zero matching sales without NaN and returns null topCategory', () => {
    const empty = buildSalesReport(sampleOrders, {
      startDate: '2025-01-01',
      endDate: '2025-01-31',
    });
    expect(empty.totalRevenue).toBe(0);
    expect(empty.orderCount).toBe(0);
    expect(empty.avgOrderValue).toBe(0);
    expect(empty.topCategory).toBeNull();
  });

  it('generates Excel HTML containing summary and invoice numbers', () => {
    const report = buildSalesReport(sampleOrders, {});
    const html = buildSalesExcelHtml(report, {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      channel: 'ALL',
    });
    expect(html).toContain('LAPORAN PENJUALAN TOKO EROPA SILVER');
    expect(html).toContain('#INV-1');
    expect(html).toContain('#INV-2');
  });
});
