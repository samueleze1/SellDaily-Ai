import { Sale, Product, Customer, BusinessAnalytics, PaymentMethod } from '../types';

export const emptyAnalytics: BusinessAnalytics = {
  todaySales: 0,
  yesterdaySales: 0,
  todaySalesGrowth: 0,
  todayProfit: 0,
  todayOrders: 0,
  totalCustomers: 0,
  aiRepliesGenerated: 0,
  averageOrderValue: 0,
  grossMarginPercentage: 0,
  monthlySales: 0,
  topSellingProducts: [],
  paymentMethodDistribution: [],
  salesByDay: [],
};

export function computeAnalytics(
  salesList: Sale[],
  productsList: Product[],
  customersList: Customer[]
): BusinessAnalytics {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 24 * 60 * 60 * 1000;

  let todaySales = 0;
  let yesterdaySales = 0;
  let todayProfit = 0;
  let todayOrders = 0;
  let totalSalesRevenue = 0;

  const productStatsMap: Record<string, { product: Product; quantitySold: number; revenue: number }> = {};
  const paymentMap: Record<PaymentMethod, { label: string; amount: number; count: number }> = {
    bank_transfer: { label: 'Bank Transfer', amount: 0, count: 0 },
    pos: { label: 'POS Terminal', amount: 0, count: 0 },
    cash: { label: 'Cash', amount: 0, count: 0 },
    card: { label: 'Card', amount: 0, count: 0 },
    other: { label: 'Other', amount: 0, count: 0 },
  };

  const dayMap: Record<string, { day: string; date: string; sales: number; orders: number; profit: number }> = {};

  // Initialize past 6 days
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const key = d.toISOString().split('T')[0];
    dayMap[key] = { day: dayName, date: dateStr, sales: 0, orders: 0, profit: 0 };
  }

  (salesList || []).forEach((sale) => {
    if (!sale || sale.status === 'cancelled') return;

    const amount = Number(sale.sellingPrice) || 0;
    const cost = Number(sale.costPrice) || 0;
    const profit = Number(sale.profit) || (amount - cost);
    totalSalesRevenue += amount;

    const saleDate = new Date(sale.createdAt);
    const saleTime = saleDate.getTime();
    const dateKey = !isNaN(saleTime) ? saleDate.toISOString().split('T')[0] : '';

    if (dateKey && dayMap[dateKey]) {
      dayMap[dateKey].sales += amount;
      dayMap[dateKey].orders += 1;
      dayMap[dateKey].profit += profit;
    }

    if (!isNaN(saleTime)) {
      if (saleTime >= todayStart) {
        todaySales += amount;
        todayProfit += profit;
        todayOrders += 1;
      } else if (saleTime >= yesterdayStart && saleTime < todayStart) {
        yesterdaySales += amount;
      }
    }

    // Payment distribution
    const method = (sale.paymentMethod || 'other') as PaymentMethod;
    if (paymentMap[method]) {
      paymentMap[method].amount += amount;
      paymentMap[method].count += 1;
    } else {
      paymentMap.other.amount += amount;
      paymentMap.other.count += 1;
    }

    // Product breakdown
    if (Array.isArray(sale.items) && sale.items.length > 0) {
      sale.items.forEach((item) => {
        const prod = (productsList || []).find((p) => p.id === item.productId);
        if (prod) {
          if (!productStatsMap[prod.id]) {
            productStatsMap[prod.id] = { product: prod, quantitySold: 0, revenue: 0 };
          }
          productStatsMap[prod.id].quantitySold += item.quantity || 1;
          const price = item.unitPrice || prod.price || 0;
          productStatsMap[prod.id].revenue += price * (item.quantity || 1);
        }
      });
    }
  });

  const todaySalesGrowth =
    yesterdaySales > 0 ? Math.round(((todaySales - yesterdaySales) / yesterdaySales) * 1000) / 10 : 0;
  const averageOrderValue = todayOrders > 0 ? Math.round(todaySales / todayOrders) : 0;
  const grossMarginPercentage =
    todaySales > 0 ? Math.round((todayProfit / todaySales) * 1000) / 10 : 0;

  const topSellingProducts = Object.values(productStatsMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const paymentMethodDistribution = Object.entries(paymentMap)
    .filter(([_, data]) => data.count > 0 || data.amount > 0)
    .map(([method, data]) => ({
      method: method as PaymentMethod,
      label: data.label,
      amount: data.amount,
      count: data.count,
    }));

  return {
    todaySales,
    yesterdaySales,
    todaySalesGrowth,
    todayProfit,
    todayOrders,
    totalCustomers: (customersList || []).length,
    aiRepliesGenerated: 14,
    averageOrderValue,
    grossMarginPercentage,
    monthlySales: totalSalesRevenue,
    topSellingProducts,
    paymentMethodDistribution,
    salesByDay: Object.values(dayMap),
  };
}
