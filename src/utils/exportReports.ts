import { Sale, Customer, Product, BusinessProfile, BusinessAnalytics } from '../types';

/**
 * Trigger browser file download for generated text/CSV content
 */
function downloadFile(content: string, filename: string, mimeType = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export Sales as CSV
 */
export function exportSalesCSV(sales: Sale[], business: BusinessProfile, period = 'all') {
  const headers = [
    'Receipt Number',
    'Date',
    'Customer Name',
    'Customer Phone',
    'Items',
    'Quantity',
    'Selling Price (' + business.currency + ')',
    'Cost Price (' + business.currency + ')',
    'Gross Profit (' + business.currency + ')',
    'Payment Method',
    'Status'
  ];

  const rows = sales.map((sale) => {
    const itemsSummary = Array.isArray(sale.items) && sale.items.length > 0
      ? sale.items.map(i => `${i.productName} (x${i.quantity})`).join('; ')
      : 'General Item';
    const dateFormatted = new Date(sale.createdAt).toLocaleDateString('en-GB');

    return [
      `"${sale.receiptNumber || ''}"`,
      `"${dateFormatted}"`,
      `"${(sale.customerName || '').replace(/"/g, '""')}"`,
      `"${sale.customerPhone || ''}"`,
      `"${itemsSummary.replace(/"/g, '""')}"`,
      sale.quantity || 1,
      sale.sellingPrice || 0,
      sale.costPrice || 0,
      sale.profit || (sale.sellingPrice - sale.costPrice),
      `"${sale.paymentMethod || 'other'}"`,
      `"${sale.status || 'completed'}"`
    ];
  });

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const safeBusinessName = business.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  downloadFile(csvContent, `${safeBusinessName}-sales-report-${period}.csv`);
}

/**
 * Export Customers as CSV
 */
export function exportCustomersCSV(customers: Customer[], business: BusinessProfile) {
  const headers = [
    'Customer Name',
    'Phone Number',
    'Email',
    'Location',
    'Total Orders',
    'Total Spent (' + business.currency + ')',
    'Last Purchase Date',
    'Needs Follow-Up',
    'Notes'
  ];

  const rows = customers.map((c) => [
    `"${(c.name || '').replace(/"/g, '""')}"`,
    `"${c.phone || ''}"`,
    `"${c.email || ''}"`,
    `"${(c.location || '').replace(/"/g, '""')}"`,
    c.orderCount || 0,
    c.totalPurchases || 0,
    `"${c.lastPurchaseDate ? new Date(c.lastPurchaseDate).toLocaleDateString('en-GB') : 'N/A'}"`,
    c.needsFollowUp ? 'YES' : 'NO',
    `"${(c.notes || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const safeBusinessName = business.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  downloadFile(csvContent, `${safeBusinessName}-customers.csv`);
}

/**
 * Export Products Catalog as CSV
 */
export function exportProductsCSV(products: Product[], business: BusinessProfile) {
  const headers = [
    'SKU',
    'Product Name',
    'Category',
    'Selling Price (' + business.currency + ')',
    'Cost Price (' + business.currency + ')',
    'Unit Profit (' + business.currency + ')',
    'Margin %',
    'Stock Qty',
    'Low Stock Threshold',
    'Status'
  ];

  const rows = products.map((p) => {
    const unitProfit = (p.price || 0) - (p.costPrice || 0);
    const margin = p.price > 0 ? Math.round((unitProfit / p.price) * 100) : 0;
    return [
      `"${p.sku || ''}"`,
      `"${(p.name || '').replace(/"/g, '""')}"`,
      `"${(p.category || '').replace(/"/g, '""')}"`,
      p.price || 0,
      p.costPrice || 0,
      unitProfit,
      `${margin}%`,
      p.stock || 0,
      p.lowStockThreshold || 3,
      `"${p.status || 'in_stock'}"`
    ];
  });

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const safeBusinessName = business.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  downloadFile(csvContent, `${safeBusinessName}-products-catalog.csv`);
}

/**
 * Print Formal Sales Report
 */
export function printSalesReport(
  sales: Sale[],
  analytics: BusinessAnalytics,
  business: BusinessProfile,
  period = 'All-Time'
) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to generate print receipts and reports.');
    return;
  }

  const totalRevenue = sales.reduce((acc, s) => acc + (Number(s.sellingPrice) || 0), 0);
  const totalProfit = sales.reduce((acc, s) => acc + (s.profit != null ? Number(s.profit) : (Number(s.sellingPrice) - Number(s.costPrice))), 0);
  const totalCost = sales.reduce((acc, s) => acc + (Number(s.costPrice) || 0), 0);
  const profitMargin = totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Sales Audit Report — ${business.name}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; padding: 32px; max-width: 900px; margin: 0 auto; }
          .header { border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
          .title { font-size: 24px; font-weight: 800; color: #0f172a; margin: 0; }
          .subtitle { font-size: 13px; color: #64748b; margin-top: 4px; }
          .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
          .kpi-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; }
          .kpi-label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; }
          .kpi-val { font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th { text-align: left; padding: 10px; background: #0f172a; color: #fff; font-weight: 600; text-transform: uppercase; font-size: 10px; }
          td { padding: 10px; border-bottom: 1px solid #e2e8f0; }
          tr:nth-child(even) td { background: #f8fafc; }
          .text-right { text-align: right; }
          .footer { margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 11px; color: #94a3b8; display: flex; justify-content: space-between; }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="title">${business.name}</h1>
            <div class="subtitle">Official Sales & Revenue Performance Report · Filter: ${period}</div>
            <div class="subtitle">Location: ${business.location} | WhatsApp: ${business.whatsappNumber}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; font-weight: bold; color: #059669;">CONFIRMED MERCHANT STATEMENT</div>
            <div style="font-size: 11px; color: #64748b;">Generated: ${new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
          </div>
        </div>

        <div class="kpis">
          <div class="kpi-card">
            <div class="kpi-label">Total Revenue</div>
            <div class="kpi-val">${business.currency}${totalRevenue.toLocaleString()}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Total Profit</div>
            <div class="kpi-val" style="color: #059669;">${business.currency}${totalProfit.toLocaleString()}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Inventory Cost</div>
            <div class="kpi-val">${business.currency}${totalCost.toLocaleString()}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Gross Margin</div>
            <div class="kpi-val">${profitMargin}%</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Receipt</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Payment</th>
              <th class="text-right">Selling Price</th>
              <th class="text-right">Cost</th>
              <th class="text-right">Profit</th>
            </tr>
          </thead>
          <tbody>
            ${sales.map((s) => `
              <tr>
                <td><strong>#${s.receiptNumber || s.id.slice(-6)}</strong></td>
                <td>${new Date(s.createdAt).toLocaleDateString('en-GB')}</td>
                <td>${s.customerName || 'Walk-in'} (${s.customerPhone || 'N/A'})</td>
                <td><span style="text-transform: capitalize;">${s.paymentMethod || 'cash'}</span></td>
                <td class="text-right">${business.currency}${Number(s.sellingPrice || 0).toLocaleString()}</td>
                <td class="text-right">${business.currency}${Number(s.costPrice || 0).toLocaleString()}</td>
                <td class="text-right" style="color: #059669; font-weight: bold;">+${business.currency}${Number(s.profit != null ? s.profit : (s.sellingPrice - s.costPrice)).toLocaleString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <span>Generated by SellDaily AI — Your AI Sales & Retail Operations Engine</span>
          <span>Merchant ID: ${business.id}</span>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

/**
 * Download Comprehensive JSON / Text Business Summary
 */
export function downloadBusinessSummary(
  business: BusinessProfile,
  analytics: BusinessAnalytics,
  sales: Sale[],
  products: Product[],
  customers: Customer[]
) {
  const summary = {
    business: {
      id: business.id,
      name: business.name,
      owner: business.ownerName,
      category: business.category,
      whatsapp: business.whatsappNumber,
      location: business.location,
      currency: business.currency,
      plan: business.plan || 'free',
    },
    performance: {
      totalRevenue: sales.reduce((a, b) => a + (Number(b.sellingPrice) || 0), 0),
      totalProfit: sales.reduce((a, b) => a + (b.profit != null ? Number(b.profit) : (Number(b.sellingPrice) - Number(b.costPrice))), 0),
      totalSalesCount: sales.length,
      productsCount: products.length,
      customersCount: customers.length,
      todaySales: analytics.todaySales,
      todayProfit: analytics.todayProfit,
    },
    topProducts: products.slice(0, 5).map(p => ({ name: p.name, price: p.price, stock: p.stock })),
    exportedAt: new Date().toISOString(),
  };

  const jsonStr = JSON.stringify(summary, null, 2);
  const safeName = business.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  downloadFile(jsonStr, `${safeName}-summary-backup.json`, 'application/json;charset=utf-8;');
}
