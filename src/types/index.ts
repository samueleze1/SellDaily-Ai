export type Currency = 'NGN' | 'USD' | 'GHS' | 'KES' | 'GBP';

export interface BusinessProfile {
  id: string;
  ownerId: string;
  name: string;
  ownerName: string;
  category: string;
  description: string;
  tagline?: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  location: string;
  currency: string; // e.g. '₦'
  currencyCode: Currency;
  logo: string;
  instagram?: string;
  instagramHandle?: string;
  facebookPage?: string;
  storeSlug: string;
  plan?: SubscriptionPlanId;
  createdAt: string;
}

export type ProductStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Product {
  id: string;
  businessId: string;
  name: string;
  description: string;
  category: string;
  price: number; // Selling price in NGN
  costPrice: number; // Cost price in NGN
  stock: number;
  lowStockThreshold: number;
  image: string;
  sku: string;
  status: ProductStatus;
  createdAt: string;
}

export interface Customer {
  id: string;
  businessId: string;
  name: string;
  phone: string;
  email?: string;
  location: string;
  notes?: string;
  totalPurchases: number;
  orderCount: number;
  lastPurchaseDate: string;
  needsFollowUp?: boolean;
  createdAt: string;
}

export type PaymentMethod = 'cash' | 'bank_transfer' | 'pos' | 'card' | 'other';
export type SaleStatus = 'completed' | 'pending' | 'cancelled';

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
}

export interface Sale {
  id: string;
  businessId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: SaleItem[];
  quantity: number;
  sellingPrice: number;
  costPrice: number;
  profit: number;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  notes?: string;
  receiptNumber: string;
  createdAt: string;
}

export type AIReplyTone = 'friendly' | 'professional' | 'casual' | 'persuasive' | 'short' | 'luxury';

export interface AdvertPackage {
  whatsappStatus: string;
  instagramCaption: string;
  facebookAd: string;
  customerBroadcast: string;
  shortVideoScript: string;
}

export interface BusinessAnalytics {
  todaySales: number;
  yesterdaySales: number;
  todaySalesGrowth: number;
  todayProfit: number;
  todayOrders: number;
  totalCustomers: number;
  aiRepliesGenerated: number;
  averageOrderValue: number;
  grossMarginPercentage: number;
  monthlySales?: number;
  topSellingProducts: {
    product: Product;
    quantitySold: number;
    revenue: number;
  }[];
  paymentMethodDistribution: {
    method: PaymentMethod;
    label: string;
    amount: number;
    count: number;
  }[];
  salesByDay: {
    day: string;
    date: string;
    sales: number;
    orders: number;
    profit: number;
  }[];
}

export interface BusinessAlert {
  id: string;
  type: 'followup' | 'low_stock' | 'pending_order' | 'insight';
  title: string;
  description: string;
  count: number;
  actionText: string;
  actionTab: 'sales' | 'products' | 'customers' | 'ai';
  severity: 'warning' | 'info' | 'critical';
}

export interface DailySalesIdea {
  id: string;
  title: string;
  action: string;
  category: 'whatsapp' | 'followup' | 'promotion' | 'pricing';
  estimatedImpact: string;
}

export type SubscriptionPlanId = 'free' | 'daily' | 'pro' | 'business';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: string;
  price: number;
  formattedPrice: string;
  period: string;
  description: string;
  popular?: boolean;
  features: string[];
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time?: string;
  createdAt?: string;
  read: boolean;
  type: 'sale' | 'stock' | 'ai' | 'customer' | 'system' | 'low_stock' | 'follow_up' | 'new_sale';
  actionUrl?: string;
}

export type BusinessNotification = AppNotification;

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName: string;
  businessCategory: string;
  role: 'owner' | 'staff';
  token?: string;
}

export interface DailyRevenueItem {
  date: string;
  label: string;
  revenue: number;
  cost: number;
  profit: number;
  orders: number;
}

export interface MonthlyRevenueItem {
  month: string;
  label: string;
  revenue: number;
  cost: number;
  profit: number;
  orders: number;
}

export interface BestSellingProductItem {
  productId: string;
  productName: string;
  quantitySold: number;
  revenue: number;
  cost: number;
  profit: number;
}

export interface PaymentMethodBreakdownItem {
  method: string;
  label: string;
  amount: number;
  count: number;
  percentage: number;
}

export interface FinancialAnalyticsData {
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number;
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  dailyRevenue: DailyRevenueItem[];
  monthlyRevenue: MonthlyRevenueItem[];
  bestSellingProducts: BestSellingProductItem[];
  paymentMethods: PaymentMethodBreakdownItem[];
  expenseSummary: {
    totalProductCost: number;
    grossProfit: number;
    profitMargin: number;
  };
  period?: string;
}
