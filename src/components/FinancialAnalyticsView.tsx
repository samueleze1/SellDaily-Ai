import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  CreditCard,
  Calendar,
  RefreshCw,
  PlusCircle,
  AlertCircle,
  Package,
  Wallet,
  ArrowUpRight,
  PieChart,
  Download,
  Filter
} from 'lucide-react';
import {
  BusinessProfile,
  FinancialAnalyticsData,
  Sale,
  Product
} from '../types';
import { api } from '../services/api';

interface FinancialAnalyticsViewProps {
  business: BusinessProfile;
  sales: Sale[];
  products: Product[];
  onBackToDashboard: () => void;
  onOpenRecordSale: () => void;
  userToken?: string;
}

const defaultAnalyticsData: FinancialAnalyticsData = {
  totalRevenue: 0,
  totalCost: 0,
  totalProfit: 0,
  profitMargin: 0,
  totalSales: 0,
  totalOrders: 0,
  averageOrderValue: 0,
  dailyRevenue: [],
  monthlyRevenue: [],
  bestSellingProducts: [],
  paymentMethods: [
    { method: 'bank_transfer', label: 'Bank Transfer', amount: 0, count: 0, percentage: 0 },
    { method: 'pos', label: 'POS Terminal', amount: 0, count: 0, percentage: 0 },
    { method: 'cash', label: 'Cash', amount: 0, count: 0, percentage: 0 },
    { method: 'card', label: 'Card', amount: 0, count: 0, percentage: 0 },
    { method: 'other', label: 'Other', amount: 0, count: 0, percentage: 0 },
  ],
  expenseSummary: {
    totalProductCost: 0,
    grossProfit: 0,
    profitMargin: 0,
  },
  period: 'all',
};

export const FinancialAnalyticsView: React.FC<FinancialAnalyticsViewProps> = ({
  business,
  sales,
  products,
  onBackToDashboard,
  onOpenRecordSale,
  userToken,
}) => {
  const [period, setPeriod] = useState<'all' | 'today' | 'week' | 'month' | 'year' | 'custom'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [trendView, setTrendView] = useState<'daily' | 'monthly'>('daily');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<FinancialAnalyticsData>(defaultAnalyticsData);

  // Compute fallback analytics from client-side sales array if API fails or is offline
  const computeClientAnalytics = useCallback((): FinancialAnalyticsData => {
    const activeSales = (Array.isArray(sales) ? sales : []).filter((s) => s && s.status !== 'cancelled');

    // Date filtering
    const now = new Date();
    let minDate: Date | null = null;
    let maxDate: Date | null = null;

    if (period === 'today') {
      minDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (period === 'week') {
      minDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'month') {
      minDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (period === 'year') {
      minDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
    } else if (period === 'custom') {
      if (startDate) minDate = new Date(startDate);
      if (endDate) {
        maxDate = new Date(endDate);
        maxDate.setHours(23, 59, 59, 999);
      }
    }

    const filtered = activeSales.filter((s) => {
      if (!s) return false;
      const sDate = new Date(s.createdAt);
      if (isNaN(sDate.getTime())) return true;
      if (minDate && sDate < minDate) return false;
      if (maxDate && sDate > maxDate) return false;
      return true;
    });

    let totalRevenue = 0;
    let totalCost = 0;
    let totalProfit = 0;
    let totalOrders = 0;

    const prodMap: Record<string, { productId: string; productName: string; quantitySold: number; revenue: number; cost: number; profit: number }> = {};
    const paymentMap: Record<string, { label: string; amount: number; count: number }> = {
      cash: { label: 'Cash', amount: 0, count: 0 },
      bank_transfer: { label: 'Bank Transfer', amount: 0, count: 0 },
      pos: { label: 'POS Terminal', amount: 0, count: 0 },
      card: { label: 'Card', amount: 0, count: 0 },
      other: { label: 'Other', amount: 0, count: 0 },
    };
    const dailyMap: Record<string, { label: string; revenue: number; cost: number; profit: number; orders: number }> = {};
    const monthlyMap: Record<string, { label: string; revenue: number; cost: number; profit: number; orders: number }> = {};

    filtered.forEach((s) => {
      const rev = Number(s.sellingPrice) || 0;
      const cost = Number(s.costPrice) || 0;
      const prof = s.profit != null ? Number(s.profit) : (rev - cost);
      const qty = Number(s.quantity) || 1;

      totalRevenue += rev;
      totalCost += cost;
      totalProfit += prof;
      totalOrders += 1;

      const rawMethod = (s.paymentMethod || 'other').toLowerCase();
      const methodKey = paymentMap[rawMethod] ? rawMethod : 'other';
      paymentMap[methodKey].amount += rev;
      paymentMap[methodKey].count += 1;

      if (Array.isArray(s.items) && s.items.length > 0) {
        s.items.forEach((it) => {
          const pid = it.productId || `prod_${it.productName || 'unknown'}`;
          const pName = it.productName || 'General Item';
          const itQty = Number(it.quantity) || 1;
          const itUnitPrice = Number(it.unitPrice) || 0;
          const itUnitCost = Number(it.unitCost) || 0;
          const itRev = itQty * itUnitPrice;
          const itCost = itQty * itUnitCost;

          if (!prodMap[pid]) {
            prodMap[pid] = { productId: pid, productName: pName, quantitySold: 0, revenue: 0, cost: 0, profit: 0 };
          }
          prodMap[pid].quantitySold += itQty;
          prodMap[pid].revenue += itRev;
          prodMap[pid].cost += itCost;
          prodMap[pid].profit += (itRev - itCost);
        });
      } else {
        const pid = 'general_sale';
        const pName = 'Direct Sales Item';
        if (!prodMap[pid]) {
          prodMap[pid] = { productId: pid, productName: pName, quantitySold: 0, revenue: 0, cost: 0, profit: 0 };
        }
        prodMap[pid].quantitySold += qty;
        prodMap[pid].revenue += rev;
        prodMap[pid].cost += cost;
        prodMap[pid].profit += prof;
      }

      let sDate = new Date(s.createdAt);
      if (isNaN(sDate.getTime())) sDate = new Date();
      const dKey = sDate.toISOString().split('T')[0];
      const mKey = dKey.substring(0, 7);

      const dLabel = sDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const mLabel = sDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

      if (!dailyMap[dKey]) dailyMap[dKey] = { label: dLabel, revenue: 0, cost: 0, profit: 0, orders: 0 };
      dailyMap[dKey].revenue += rev;
      dailyMap[dKey].cost += cost;
      dailyMap[dKey].profit += prof;
      dailyMap[dKey].orders += 1;

      if (!monthlyMap[mKey]) monthlyMap[mKey] = { label: mLabel, revenue: 0, cost: 0, profit: 0, orders: 0 };
      monthlyMap[mKey].revenue += rev;
      monthlyMap[mKey].cost += cost;
      monthlyMap[mKey].profit += prof;
      monthlyMap[mKey].orders += 1;
    });

    const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
    const profitMargin = totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;

    return {
      totalRevenue,
      totalCost,
      totalProfit,
      profitMargin,
      totalSales: filtered.length,
      totalOrders,
      averageOrderValue,
      dailyRevenue: Object.entries(dailyMap).sort(([a], [b]) => a.localeCompare(b)).map(([date, d]) => ({
        date,
        label: d.label,
        revenue: d.revenue,
        cost: d.cost,
        profit: d.profit,
        orders: d.orders,
      })),
      monthlyRevenue: Object.entries(monthlyMap).sort(([a], [b]) => a.localeCompare(b)).map(([month, d]) => ({
        month,
        label: d.label,
        revenue: d.revenue,
        cost: d.cost,
        profit: d.profit,
        orders: d.orders,
      })),
      bestSellingProducts: Object.values(prodMap).sort((a, b) => b.revenue - a.revenue).slice(0, 10),
      paymentMethods: Object.entries(paymentMap).map(([key, d]) => ({
        method: key,
        label: d.label,
        amount: d.amount,
        count: d.count,
        percentage: totalRevenue > 0 ? Math.round((d.amount / totalRevenue) * 100) : 0,
      })),
      expenseSummary: {
        totalProductCost: totalCost,
        grossProfit: totalProfit,
        profitMargin,
      },
      period,
    };
  }, [sales, period, startDate, endDate]);

  const loadFinancialAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getFinancialAnalytics({
        period,
        startDate: period === 'custom' ? startDate : undefined,
        endDate: period === 'custom' ? endDate : undefined,
        token: userToken,
      });

      // Validate received data structure safely
      if (data && typeof data.totalRevenue === 'number') {
        setAnalytics({
          ...defaultAnalyticsData,
          ...data,
          dailyRevenue: Array.isArray(data.dailyRevenue) ? data.dailyRevenue : [],
          monthlyRevenue: Array.isArray(data.monthlyRevenue) ? data.monthlyRevenue : [],
          bestSellingProducts: Array.isArray(data.bestSellingProducts) ? data.bestSellingProducts : [],
          paymentMethods: Array.isArray(data.paymentMethods) ? data.paymentMethods : defaultAnalyticsData.paymentMethods,
        });
      } else {
        // Fallback to client calculations
        setAnalytics(computeClientAnalytics());
      }
    } catch (err: any) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('Financial analytics request failed:', err);
      }
      // If network fails, gracefully fallback to client compute if sales exist, else show error
      if (sales && sales.length > 0) {
        setAnalytics(computeClientAnalytics());
      } else {
        setError("We couldn't load your financial analytics. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [period, startDate, endDate, userToken, computeClientAnalytics, sales]);

  useEffect(() => {
    loadFinancialAnalytics();
  }, [loadFinancialAnalytics]);

  const hasData = analytics.totalRevenue > 0 || analytics.totalOrders > 0;
  const currency = business.currency || '₦';

  // Calculate highest revenue point for trend chart normalization
  const trendList = trendView === 'daily' ? analytics.dailyRevenue : analytics.monthlyRevenue;
  const maxTrendRevenue = Math.max(...trendList.map((t) => t.revenue), 1000);

  // CSV Export
  const handleExportCSV = () => {
    const rows: string[][] = [
      ['Date', 'Orders', 'Revenue', 'Cost', 'Profit'],
      ...trendList.map((t) => [
        t.label,
        String(t.orders),
        String(t.revenue),
        String(t.cost),
        String(t.profit),
      ]),
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `selldaily-financial-report-${period}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToDashboard}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 hover:text-slate-900 transition active:scale-95"
            title="Back to Dashboard"
            aria-label="Back to Dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                Financial Analytics
              </h1>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                Live
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Real-time revenue, gross profit, margins, and payment breakdown
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadFinancialAnalytics}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition active:scale-95 disabled:opacity-60"
            title="Refresh analytics data"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
            <span>Refresh</span>
          </button>
          {hasData && (
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition active:scale-95"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              <span>Export CSV</span>
            </button>
          )}
        </div>
      </div>

      {/* Date Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
        <div className="flex items-center gap-1.5 px-2 text-xs font-bold text-slate-400">
          <Calendar className="h-3.5 w-3.5" />
          <span>Period:</span>
        </div>
        {[
          { id: 'all', label: 'All Time' },
          { id: 'today', label: 'Today' },
          { id: 'week', label: 'This Week' },
          { id: 'month', label: 'This Month' },
          { id: 'year', label: 'This Year' },
          { id: 'custom', label: 'Custom Range' },
        ].map((t) => {
          const active = period === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setPeriod(t.id as any)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          );
        })}

        {period === 'custom' && (
          <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0 pl-2 w-full sm:w-auto">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700"
              placeholder="Start Date"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-700"
              placeholder="End Date"
            />
          </div>
        )}
      </div>

      {/* 1. LOADING STATE */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-4">
            <RefreshCw className="h-7 w-7 animate-spin" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Loading financial analytics...</h3>
          <p className="mt-1 text-xs text-slate-500 max-w-sm">
            Calculating revenue, profit margins, cost breakdowns, and live retail order statistics.
          </p>
        </div>
      )}

      {/* 2. ERROR STATE */}
      {!isLoading && error && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-rose-200 bg-rose-50/50 p-10 text-center shadow-xs">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 mb-4">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-rose-900">We couldn't load your financial analytics. Please try again.</h3>
          <p className="mt-1 text-xs text-rose-700 max-w-sm">
            An issue occurred while retrieving the database financial records. Please check your network or try again.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <button
              onClick={loadFinancialAnalytics}
              className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-rose-700 active:scale-95 transition"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Try Again</span>
            </button>
            <button
              onClick={onBackToDashboard}
              className="rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-semibold text-rose-800 hover:bg-rose-50 transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* 3. EMPTY STATE */}
      {!isLoading && !error && !hasData && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 mb-4">
            <TrendingUp className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No financial data available yet.</h3>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-md">
            Record your first sale to see your analytics, profit margins, cost comparisons, and payment breakdown.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onOpenRecordSale}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500 active:scale-95 transition"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Record Sale</span>
            </button>
            <button
              onClick={onBackToDashboard}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* 4. ACTIVE FINANCIAL ANALYTICS DASHBOARD */}
      {!isLoading && !error && hasData && (
        <div className="space-y-6">
          {/* Financial Overview Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
            {/* Total Revenue */}
            <div className="col-span-2 sm:col-span-1 lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-bold uppercase tracking-wider">Total Revenue</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {currency}{analytics.totalRevenue.toLocaleString()}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Gross sales receipts recorded
              </p>
            </div>

            {/* Total Profit */}
            <div className="col-span-2 sm:col-span-1 lg:col-span-2 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5 shadow-xs">
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-xs font-bold uppercase tracking-wider">Total Profit</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <DollarSign className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-emerald-900 tracking-tight">
                {currency}{analytics.totalProfit.toLocaleString()}
              </div>
              <p className="mt-1 text-xs text-emerald-700 font-semibold">
                {analytics.profitMargin}% overall margin
              </p>
            </div>

            {/* Total Cost */}
            <div className="col-span-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Cost</span>
              <div className="mt-2 text-xl font-black text-slate-900">
                {currency}{analytics.totalCost.toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-400">Product inventory cost</span>
            </div>

            {/* Total Orders */}
            <div className="col-span-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Orders</span>
              <div className="mt-2 text-xl font-black text-slate-900">
                {analytics.totalOrders.toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-400">Avg {currency}{analytics.averageOrderValue.toLocaleString()} / order</span>
            </div>
          </div>

          {/* Revenue Trend Visualizer */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">Revenue & Profit Trend</h2>
                <p className="text-xs text-slate-500">Chronological trajectory of gross sales and net margins</p>
              </div>
              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                <button
                  onClick={() => setTrendView('daily')}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    trendView === 'daily' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Daily
                </button>
                <button
                  onClick={() => setTrendView('monthly')}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    trendView === 'monthly' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            {/* Responsive Visual Bar Chart */}
            {trendList.length > 0 ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {trendList.slice(-7).map((item, idx) => {
                    const revHeight = Math.max(Math.round((item.revenue / maxTrendRevenue) * 100), 8);
                    return (
                      <div
                        key={idx}
                        className="flex flex-col items-center justify-end rounded-2xl border border-slate-100 bg-slate-50/70 p-3 text-center transition hover:border-emerald-300 hover:bg-emerald-50/30"
                      >
                        <span className="text-xs font-bold text-slate-900 mb-1">
                          {currency}{item.revenue.toLocaleString()}
                        </span>
                        {/* Bar graphic */}
                        <div className="w-full bg-slate-200 h-28 rounded-xl flex items-end overflow-hidden p-1">
                          <div
                            style={{ height: `${revHeight}%` }}
                            className="w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 transition-all"
                            title={`Revenue: ${currency}${item.revenue.toLocaleString()} | Profit: ${currency}${item.profit.toLocaleString()}`}
                          />
                        </div>
                        <span className="mt-2 text-[11px] font-bold text-slate-600 block">
                          {item.label}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          {item.orders} {item.orders === 1 ? 'order' : 'orders'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">No trend intervals for this date range.</p>
            )}
          </div>

          {/* 2-Column: Best-Selling Products & Payment Methods Breakdown */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Best-Selling Products */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900">Best-Selling Products</h3>
                </div>
                <span className="text-xs text-slate-400">By Revenue</span>
              </div>

              {analytics.bestSellingProducts.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {analytics.bestSellingProducts.map((p, idx) => (
                    <div key={idx} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-extrabold text-slate-600">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-slate-900">{p.productName || 'Product'}</p>
                          <span className="text-[11px] text-slate-500">
                            {p.quantitySold} units sold
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                          {currency}{p.revenue.toLocaleString()}
                        </div>
                        <span className="text-[10px] font-semibold text-emerald-600">
                          +{currency}{p.profit.toLocaleString()} profit
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 py-6 text-center">No product sales breakdown available.</p>
              )}
            </div>

            {/* Payment Method Distribution */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-slate-900">Payment Methods Breakdown</h3>
                </div>
                <span className="text-xs text-slate-400">Total volume</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                {analytics.paymentMethods.map((pm) => {
                  const colors: Record<string, { bg: string; text: string; dot: string }> = {
                    bank_transfer: { bg: 'bg-emerald-50', text: 'text-emerald-800', dot: 'bg-emerald-500' },
                    pos: { bg: 'bg-indigo-50', text: 'text-indigo-800', dot: 'bg-indigo-500' },
                    cash: { bg: 'bg-amber-50', text: 'text-amber-800', dot: 'bg-amber-500' },
                    card: { bg: 'bg-blue-50', text: 'text-blue-800', dot: 'bg-blue-500' },
                    other: { bg: 'bg-slate-50', text: 'text-slate-800', dot: 'bg-slate-500' },
                  };
                  const color = colors[pm.method] || colors.other;

                  return (
                    <div key={pm.method} className={`rounded-2xl border border-slate-100 p-4 ${color.bg}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className={`h-2.5 w-2.5 rounded-full ${color.dot}`} />
                          <span className="text-xs font-bold text-slate-700">{pm.label}</span>
                        </div>
                        <span className="text-xs font-extrabold text-slate-900">{pm.percentage}%</span>
                      </div>
                      <div className="mt-2 text-lg font-black text-slate-900">
                        {currency}{pm.amount.toLocaleString()}
                      </div>
                      <span className="text-[10px] text-slate-500">{pm.count} transactions</span>
                    </div>
                  );
                })}
              </div>

              {/* Expense & Cost Summary Card */}
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                  Expense & Cost Summary
                </span>
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-slate-600">Product Inventory Cost:</span>
                  <span className="font-bold text-slate-900">{currency}{analytics.expenseSummary.totalProductCost.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1">
                  <span className="text-slate-600">Gross Margin:</span>
                  <span className="font-bold text-emerald-700">{analytics.expenseSummary.profitMargin}%</span>
                </div>
                <div className="flex items-center justify-between text-xs py-1 border-t border-slate-200 mt-1 pt-1">
                  <span className="text-slate-900 font-bold">Net Profit Take-Home:</span>
                  <span className="font-extrabold text-emerald-800">{currency}{analytics.expenseSummary.grossProfit.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
