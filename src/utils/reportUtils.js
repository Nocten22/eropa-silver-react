import { CATEGORIES, formatGram, formatRupiah } from '../data/seedData';

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function filterSalesOrders(orders = [], { startDate = '', endDate = '', channel = 'ALL' } = {}) {
  return (orders || []).filter((ord) => {
    if (ord.status !== 'Selesai') return false;
    const ordChannel = ord.channel || 'online';
    if (channel && channel !== 'ALL' && ordChannel !== channel) return false;
    if (startDate && ord.date && ord.date < startDate) return false;
    if (endDate && ord.date && ord.date > endDate) return false;
    return true;
  });
}

export function buildSalesReport(orders = [], filters = {}) {
  const filtered = filterSalesOrders(orders, filters);
  const orderCount = filtered.length;
  const totalRevenue = Math.round(
    filtered.reduce((sum, ord) => sum + Number(ord.totalAmount || 0), 0)
  );
  const totalWeightSold =
    Math.round(filtered.reduce((sum, ord) => sum + Number(ord.totalWeight || 0), 0) * 100) / 100;
  const avgOrderValue = orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0;

  const catMap = new Map(
    CATEGORIES.map((cat) => [
      cat.id,
      {
        id: cat.id,
        name: cat.name,
        qtySold: 0,
        totalWeightSold: 0,
        totalRevenue: 0,
        pctRevenue: 0,
      },
    ])
  );

  filtered.forEach((ord) => {
    (ord.items || []).forEach((it) => {
      const catId = it.category || 'LAINNYA';
      if (!catMap.has(catId)) {
        catMap.set(catId, {
          id: catId,
          name: catId.charAt(0) + catId.slice(1).toLowerCase(),
          qtySold: 0,
          totalWeightSold: 0,
          totalRevenue: 0,
          pctRevenue: 0,
        });
      }
      const entry = catMap.get(catId);
      const qty = Number(it.qty || 1);
      entry.qtySold += qty;
      entry.totalWeightSold =
        Math.round((entry.totalWeightSold + Number(it.weight || 0) * qty) * 100) / 100;
      entry.totalRevenue = Math.round(entry.totalRevenue + Number(it.price || 0) * qty);
    });
  });

  const categories = Array.from(catMap.values())
    .map((entry) => ({
      ...entry,
      pctRevenue: totalRevenue > 0 ? Math.round((entry.totalRevenue / totalRevenue) * 100) : 0,
    }))
    .sort((a, b) => {
      if (b.totalRevenue !== a.totalRevenue) return b.totalRevenue - a.totalRevenue;
      return b.totalWeightSold - a.totalWeightSold;
    });

  const topCandidate = categories[0];
  const topCategory = topCandidate && topCandidate.totalRevenue > 0 ? topCandidate : null;

  return {
    orders: filtered,
    totalRevenue,
    orderCount,
    totalWeightSold,
    avgOrderValue,
    categories,
    topCategory,
  };
}

export function buildSalesExcelHtml(report, { startDate = '', endDate = '', channel = 'ALL' } = {}) {
  const periodLabel =
    startDate || endDate
      ? `${startDate || 'Awal'} s.d. ${endDate || 'Sekarang'}`
      : 'Semua Periode';
  const channelLabel =
    channel === 'walk-in' ? 'Walk-in (POS)' : channel === 'online' ? 'Online' : 'Semua Kanal';

  let html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="UTF-8"></head>
    <body>
    <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-family:Arial,sans-serif;">
      <tr><th colspan="6" style="background:#4A0E78;color:#FFFFFF;font-size:16pt;padding:12px;">LAPORAN PENJUALAN TOKO EROPA SILVER</th></tr>
      <tr><td colspan="6" style="background:#F3E5F5;font-weight:bold;">Periode: ${escapeHtml(periodLabel)} | Kanal: ${escapeHtml(channelLabel)}</td></tr>
      <tr>
        <td colspan="2"><strong>Total Omzet Lunas</strong></td>
        <td colspan="4">${formatRupiah(report.totalRevenue)}</td>
      </tr>
      <tr>
        <td colspan="2"><strong>Transaksi Selesai</strong></td>
        <td colspan="4">${report.orderCount} Nota (Rata-rata ${formatRupiah(report.avgOrderValue)})</td>
      </tr>
      <tr>
        <td colspan="2"><strong>Total Gramasi Terjual</strong></td>
        <td colspan="4">${formatGram(report.totalWeightSold)}</td>
      </tr>
      <tr><td colspan="6"></td></tr>
      <tr style="background:#E1BEE7;font-weight:bold;"><td colspan="6">RINGKASAN PENJUALAN PER KATEGORI</td></tr>
      <tr style="background:#1D1B27;color:#FFFFFF;font-weight:bold;">
        <th>Kategori</th><th>Qty Terjual</th><th>Berat Terjual</th><th>Porsi Omzet</th><th colspan="2">Total Omzet (Rp)</th>
      </tr>
  `;

  (report.categories || []).forEach((cat) => {
    html += `
      <tr>
        <td>${escapeHtml(cat.name)}</td>
        <td align="center">${cat.qtySold} pcs</td>
        <td align="center">${formatGram(cat.totalWeightSold)}</td>
        <td align="center">${cat.pctRevenue}%</td>
        <td colspan="2" align="right">${formatRupiah(cat.totalRevenue)}</td>
      </tr>
    `;
  });

  html += `
      <tr><td colspan="6"></td></tr>
      <tr style="background:#E1BEE7;font-weight:bold;"><td colspan="6">DAFTAR TRANSAKSI SELESAI</td></tr>
      <tr style="background:#1D1B27;color:#FFFFFF;font-weight:bold;">
        <th>No. Nota</th><th>Tanggal</th><th>Pelanggan</th><th>Kanal &amp; Bayar</th><th>Berat (gr)</th><th>Total (Rp)</th>
      </tr>
  `;

  (report.orders || []).forEach((ord) => {
    const ch = (ord.channel || 'online') === 'walk-in' ? 'Walk-in' : 'Online';
    html += `
      <tr>
        <td>${escapeHtml(ord.invoiceNo)}</td>
        <td align="center">${escapeHtml(ord.date)}</td>
        <td>${escapeHtml(ord.customerName)}</td>
        <td>${ch} (${escapeHtml(ord.paymentMethod || '-')})</td>
        <td align="center">${formatGram(ord.totalWeight)}</td>
        <td align="right">${formatRupiah(ord.totalAmount)}</td>
      </tr>
    `;
  });

  html += `
      <tr style="background:#4A0E78;color:#FFFFFF;font-weight:bold;">
        <td colspan="4">TOTAL PENJUALAN (${report.orderCount} Nota)</td>
        <td align="center">${formatGram(report.totalWeightSold)}</td>
        <td align="right">${formatRupiah(report.totalRevenue)}</td>
      </tr>
    </table></body></html>
  `;

  return html;
}
