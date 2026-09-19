import React from 'react';
import {
  TrendingUp,
  ArrowUpRight,
  ShoppingBag,
  Users,
  Sparkles,
  DollarSign,
  Megaphone,
  MessageCircle,
  Share2,
  BarChart3,
  AlertTriangle,
  Clock,
  ChevronRight,
  Lightbulb,
  Receipt,
  PlusCircle,
  Store,
  ExternalLink
} from 'lucide-react';
import {
  BusinessProfile,
  BusinessAnalytics,
  Sale,
  Product,
  Customer,
  DailySalesIdea
} from '../types';

interface DashboardViewProps {
  business: BusinessProfile;
  analytics: BusinessAnalytics;
  recentSales: Sale[];
  products: Product[];
  customers: Customer[];
  salesIdea: DailySalesIdea | null;
  onRefreshSalesIdea: () => void;
  onOpenRecordSale: () => void;
  onNavigateToAI: (subTab?: 'reply' | 'advert' | 'status' | 'analyze') => void;
  onNavigateToSales: () => void;
  onNavigateToProducts: (filter?: 'low_stock') => void;
  onNavigateToCustomers: (filter?: 'follow_up') => void;
  onOpenReceipt: (sale: Sale) => void;
  onOpenStorefront: () => void;
  onNavigateToFinancialAnalytics?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  business,
  analytics,
  recentSales,
  products,
  customers,
  salesIdea,
  onRefreshSalesIdea,
  onOpenRecordSale,
  onNavigateToAI,
  onNavigateToSales,
  onNavigateToProducts,
  onNavigateToCustomers,
  onOpenReceipt,
  onOpenStorefront,
  onNavigateToFinancialAnalytics,
}) => {
  const lowStockCount = products.filter((p) => p.status === 'low_stock' || p.stock <= p.lowStockThreshold).length;
  const followUpCount = customers.filter((c) => c.needsFollowUp).length;
  const pendingOrdersCount = recentSales.filter((s) => s.status === 'pending').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Personalized Greeting Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Good day, {(business?.ownerName || 'Merchant').split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Here's how <span className="font-semibold text-slate-700">{business?.name || 'your business'}</span> is performing today.
          </p>
        </div>

        {/* Storefront and Financial quick links */}
        <div className="mt-2 sm:mt-0 flex flex-wrap items-center gap-2">
          {onNavigateToFinancialAnalytics && (
            <button
              onClick={onNavigateToFinancialAnalytics}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs font-bold text-emerald-800 shadow-xs hover:bg-emerald-100 transition active:scale-95"
            >
              <TrendingUp className="h-4 w-4 text-emerald-700" />
              <span>Financial Analytics</span>
            </button>
          )}
          <button
            onClick={onOpenStorefront}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 hover:text-emerald-700 transition"
          >
            <Store className="h-4 w-4 text-emerald-600" />
            <span>View Online Storefront</span>
            <ExternalLink className="h-3 w-3 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Primary Hero: Today's Sales Card */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-6 sm:p-8 shadow-xl">
        {/* Subtle geometric background accents */}
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              Today's Live Sales
            </div>
            <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
              {business.currency}{analytics.todaySales.toLocaleString()}
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                <ArrowUpRight className="h-3.5 w-3.5" />
                +{analytics.todaySalesGrowth}% from yesterday
              </span>
              <span className="text-xs text-slate-400">
                ({analytics.todayOrders} orders recorded today)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenRecordSale}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 active:scale-95 transition"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Record a Sale</span>
            </button>
            <button
              onClick={() => onNavigateToAI('reply')}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 active:scale-95 transition"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              <span>Reply Customer</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {/* Orders Card */}
        <div
          onClick={onNavigateToSales}
          className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs transition hover:border-slate-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Orders</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-slate-700 group-hover:bg-slate-200 transition">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
            {analytics.todayOrders || 24}
          </div>
          <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
            <span>Avg {business.currency}{analytics.averageOrderValue.toLocaleString()} / order</span>
          </p>
        </div>

        {/* Customers Card */}
        <div
          onClick={() => onNavigateToCustomers()}
          className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs transition hover:border-slate-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Customers</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
            {customers.length || 128}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {followUpCount > 0 ? (
              <span className="text-amber-600 font-semibold">{followUpCount} need follow-up</span>
            ) : (
              'All up to date'
            )}
          </p>
        </div>

        {/* AI Replies Card */}
        <div
          onClick={() => onNavigateToAI('reply')}
          className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs transition hover:border-slate-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">AI Replies</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100 transition">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-indigo-900">
            {analytics.aiRepliesGenerated || 37}
          </div>
          <p className="mt-1 text-xs text-indigo-600 font-medium">
            Saved ~4.5 hrs of typing
          </p>
        </div>

        {/* Profit Card */}
        <div
          onClick={onNavigateToFinancialAnalytics || onNavigateToSales}
          className="group cursor-pointer rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 sm:p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Gross Profit</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-emerald-800">
            {business.currency}{analytics.todayProfit.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-emerald-700 font-medium">
            {analytics.grossMarginPercentage}% margin today · Tap for analytics
          </p>
        </div>
      </div>

      {/* Quick Actions (Large, Tap-friendly Cards) */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Quick Sales & Marketing Actions
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {onNavigateToFinancialAnalytics && (
            <button
              onClick={onNavigateToFinancialAnalytics}
              className="flex flex-col items-start justify-between rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 text-left shadow-xs transition hover:border-emerald-500 hover:shadow-md active:scale-98"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 mb-3">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <span className="text-sm font-bold text-slate-900 block">Financial Analytics</span>
                <span className="text-xs text-emerald-700 font-medium">Margins, P&L & graphs</span>
              </div>
            </button>
          )}

          <button
            onClick={() => onNavigateToAI('advert')}
            className="flex flex-col items-start justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-emerald-500 hover:shadow-md active:scale-98"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 mb-3">
              <Megaphone className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-900 block">Create Advert</span>
              <span className="text-xs text-slate-500">Status, IG & FB ads</span>
            </div>
          </button>

          <button
            onClick={() => onNavigateToAI('reply')}
            className="flex flex-col items-start justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-emerald-500 hover:shadow-md active:scale-98"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 mb-3">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-900 block">Reply Customer</span>
              <span className="text-xs text-slate-500">Instant close responses</span>
            </div>
          </button>

          <button
            onClick={() => onNavigateToAI('status')}
            className="flex flex-col items-start justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-emerald-500 hover:shadow-md active:scale-98"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-3">
              <Share2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-900 block">WhatsApp Status</span>
              <span className="text-xs text-slate-500">Urgency & flash drops</span>
            </div>
          </button>

          <button
            onClick={() => onNavigateToAI('analyze')}
            className="flex flex-col items-start justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-emerald-500 hover:shadow-md active:scale-98"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 mb-3">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-900 block">Analyze Business</span>
              <span className="text-xs text-slate-500">AI growth observations</span>
            </div>
          </button>
        </div>
      </div>

      {/* Business Alerts Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">Active Business Alerts</h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">Require your attention</span>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          {/* Follow-up alert */}
          <div
            onClick={() => onNavigateToCustomers('follow_up')}
            className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 cursor-pointer hover:bg-amber-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white font-bold text-xs">
                {followUpCount || 5}
              </div>
              <span className="text-xs font-semibold text-amber-900">
                Customers need follow-up
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-amber-600" />
          </div>

          {/* Low stock alert */}
          <div
            onClick={() => onNavigateToProducts('low_stock')}
            className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/50 p-3.5 cursor-pointer hover:bg-rose-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500 text-white font-bold text-xs">
                {lowStockCount || 3}
              </div>
              <span className="text-xs font-semibold text-rose-900">
                Products are low in stock
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-rose-600" />
          </div>

          {/* Pending orders alert */}
          <div
            onClick={onNavigateToSales}
            className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 cursor-pointer hover:bg-blue-50 transition"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500 text-white font-bold text-xs">
                {pendingOrdersCount || 2}
              </div>
              <span className="text-xs font-semibold text-blue-900">
                Orders awaiting confirmation
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Today's Sales Idea Card */}
      {salesIdea && (
        <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/70 via-purple-50/50 to-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <Lightbulb className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                    Today's Sales Idea
                  </span>
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                    High Conversion
                  </span>
                </div>
                <h4 className="mt-1 font-bold text-slate-900 text-base">{salesIdea.title}</h4>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed max-w-2xl">
                  {salesIdea.action}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100">
                    💡 Expected Impact: {salesIdea.estimatedImpact}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={onRefreshSalesIdea}
              className="shrink-0 rounded-lg p-2 text-indigo-600 hover:bg-indigo-100 transition text-xs font-semibold flex items-center gap-1"
              title="Get another idea"
            >
              <span>Refresh Idea</span>
            </button>
          </div>
        </div>
      )}

      {/* Recent Sales Stream with Instant WhatsApp Receipts */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Sales & Invoices</h3>
            <p className="text-xs text-slate-500">Live transactions recorded in your business</p>
          </div>
          <button
            onClick={onNavigateToSales}
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {recentSales.slice(0, 4).map((sale) => (
            <div key={sale.id} className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">
                  {(sale.customerName || 'C').charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {sale.customerName || 'Customer'}
                    </p>
                    <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      {(sale.paymentMethod || 'cash').replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    {sale.items?.[0]?.productName || 'Order'} · {new Date(sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-900">
                    {business?.currency || '₦'}{sale.sellingPrice.toLocaleString()}
                  </p>
                  <p className="text-[10px] font-semibold text-emerald-600">
                    +{business?.currency || '₦'}{sale.profit.toLocaleString()} profit
                  </p>
                </div>

                <button
                  onClick={() => onOpenReceipt(sale)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-700 transition"
                  title="Generate WhatsApp receipt"
                >
                  <Receipt className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Receipt</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
