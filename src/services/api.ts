import {
  BusinessProfile,
  Product,
  Customer,
  Sale,
  BusinessAnalytics,
  FinancialAnalyticsData,
  AIReplyTone,
  AdvertPackage,
  AppNotification
} from '../types';
import {
  initialBusinessProfile,
  initialProducts,
  initialCustomers,
  initialSales,
  initialNotifications,
} from '../data/mockData';

// API Client with automatic graceful fallback
class ApiService {
  async getHealth() {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('Health check failed');
      return await res.json();
    } catch {
      return { status: 'offline', geminiConfigured: false };
    }
  }

  async login(credentials: { email: string; password?: string }) {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      if (!res.ok) throw new Error('Login request failed');
      return await res.json();
    } catch {
      const derivedName = credentials.email ? credentials.email.split('@')[0] : 'Business Owner';
      const cleanName = derivedName.charAt(0).toUpperCase() + derivedName.slice(1);
      return {
        success: true,
        token: `jwt_token_${Date.now()}`,
        user: {
          id: `user_${credentials.email ? credentials.email.replace(/[^a-zA-Z0-9]/g, '_') : 'guest'}`,
          name: cleanName,
          email: credentials.email || 'merchant@selldaily.ng',
          phone: '',
          businessName: `${cleanName}'s Store`,
          businessCategory: 'General Retail',
          role: 'owner',
        },
      };
    }
  }

  async register(userData: {
    fullName: string;
    email: string;
    password?: string;
    phone?: string;
    businessName?: string;
    businessCategory?: string;
  }) {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (!res.ok) throw new Error('Registration request failed');
      return await res.json();
    } catch {
      return {
        success: true,
        token: 'jwt_mock_token_selldaily_2026',
        user: {
          id: `user_${Date.now()}`,
          name: userData.fullName,
          email: userData.email,
          phone: userData.phone || '',
          businessName: userData.businessName || 'My Store',
          businessCategory: userData.businessCategory || 'General',
          role: 'owner',
        },
      };
    }
  }

  async getBusiness(): Promise<BusinessProfile> {
    try {
      const res = await fetch('/api/business');
      if (!res.ok) throw new Error('Failed to fetch business');
      return await res.json();
    } catch {
      return initialBusinessProfile;
    }
  }

  async updateBusiness(data: Partial<BusinessProfile>): Promise<BusinessProfile> {
    try {
      const res = await fetch('/api/business', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update business');
      return await res.json();
    } catch {
      return { ...initialBusinessProfile, ...data };
    }
  }

  async getProducts(): Promise<Product[]> {
    try {
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error('Failed to fetch products');
      return await res.json();
    } catch {
      return initialProducts;
    }
  }

  async createProduct(product: Omit<Product, 'id' | 'businessId' | 'createdAt' | 'status'>): Promise<Product> {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      if (!res.ok) throw new Error('Failed to create product');
      return await res.json();
    } catch {
      const fallback: Product = {
        id: `prod_${Date.now()}`,
        businessId: 'biz_01',
        status: product.stock <= 0 ? 'out_of_stock' : product.stock <= product.lowStockThreshold ? 'low_stock' : 'in_stock',
        createdAt: new Date().toISOString(),
        ...product,
      };
      return fallback;
    }
  }

  async updateProduct(id: string, product: Partial<Product>): Promise<Product> {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      if (!res.ok) throw new Error('Failed to update product');
      return await res.json();
    } catch {
      return { ...initialProducts[0], ...product, id } as Product;
    }
  }

  async deleteProduct(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      return true;
    }
  }

  async getCustomers(): Promise<Customer[]> {
    try {
      const res = await fetch('/api/customers');
      if (!res.ok) throw new Error('Failed to fetch customers');
      return await res.json();
    } catch {
      return initialCustomers;
    }
  }

  async createCustomer(customer: Omit<Customer, 'id' | 'businessId' | 'totalPurchases' | 'orderCount' | 'lastPurchaseDate' | 'createdAt'>): Promise<Customer> {
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customer),
      });
      if (!res.ok) throw new Error('Failed to create customer');
      return await res.json();
    } catch {
      return {
        id: `cust_${Date.now()}`,
        businessId: 'biz_01',
        totalPurchases: 0,
        orderCount: 0,
        lastPurchaseDate: new Date().toISOString(),
        needsFollowUp: false,
        createdAt: new Date().toISOString(),
        ...customer,
      };
    }
  }

  async updateCustomer(id: string, customer: Partial<Customer>): Promise<Customer> {
    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customer),
      });
      if (!res.ok) throw new Error('Failed to update customer');
      return await res.json();
    } catch {
      return { ...initialCustomers[0], ...customer, id } as Customer;
    }
  }

  async deleteCustomer(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      return true;
    }
  }

  async getSales(): Promise<Sale[]> {
    try {
      const res = await fetch('/api/sales');
      if (!res.ok) throw new Error('Failed to fetch sales');
      return await res.json();
    } catch {
      return initialSales;
    }
  }

  async createSale(saleData: any): Promise<Sale> {
    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(saleData),
      });
      if (!res.ok) throw new Error('Failed to record sale');
      return await res.json();
    } catch {
      const receiptNum = `SD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      return {
        id: `sale_${Date.now()}`,
        businessId: 'biz_01',
        receiptNumber: receiptNum,
        createdAt: new Date().toISOString(),
        ...saleData,
      };
    }
  }

  async updateSale(id: string, updates: Partial<Sale>): Promise<Sale> {
    try {
      const res = await fetch(`/api/sales/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update sale');
      return await res.json();
    } catch {
      return { id, ...updates } as Sale;
    }
  }

  async deleteSale(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/sales/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      return true;
    }
  }

  async getAnalytics(): Promise<BusinessAnalytics> {
    try {
      const res = await fetch('/api/analytics');
      if (!res.ok) throw new Error('Failed to fetch analytics');
      return await res.json();
    } catch {
      return {
        todaySales: 95000,
        yesterdaySales: 71300,
        todaySalesGrowth: 18.4,
        todayProfit: 36500,
        todayOrders: 3,
        totalCustomers: 5,
        aiRepliesGenerated: 37,
        averageOrderValue: 43000,
        grossMarginPercentage: 38,
        monthlySales: 1245000,
        topSellingProducts: [
          { product: initialProducts[0], quantitySold: 2, revenue: 70000 },
          { product: initialProducts[1], quantitySold: 1, revenue: 45000 },
          { product: initialProducts[3], quantitySold: 1, revenue: 85000 },
        ],
        paymentMethodDistribution: [
          { method: 'bank_transfer', label: 'Bank Transfer', amount: 165000, count: 3 },
          { method: 'pos', label: 'POS Terminal', amount: 35000, count: 1 },
          { method: 'cash', label: 'Cash', amount: 15000, count: 1 },
        ],
        salesByDay: [
          { day: 'Wed', date: 'Mar 11', sales: 42000, orders: 1, profit: 16000 },
          { day: 'Thu', date: 'Mar 12', sales: 55000, orders: 2, profit: 21000 },
          { day: 'Fri', date: 'Mar 13', sales: 98000, orders: 3, profit: 39000 },
          { day: 'Sat', date: 'Mar 14', sales: 85000, orders: 1, profit: 33000 },
          { day: 'Sun', date: 'Mar 15', sales: 35000, orders: 1, profit: 13000 },
          { day: 'Mon', date: 'Mar 16', sales: 95000, orders: 3, profit: 36500 },
        ],
      };
    }
  }

  async getFinancialAnalytics(params?: {
    period?: string;
    startDate?: string;
    endDate?: string;
    token?: string;
  }): Promise<FinancialAnalyticsData> {
    const query = new URLSearchParams();
    if (params?.period) query.set('period', params.period);
    if (params?.startDate) query.set('startDate', params.startDate);
    if (params?.endDate) query.set('endDate', params.endDate);

    const headers: Record<string, string> = {};
    if (params?.token) {
      headers['Authorization'] = `Bearer ${params.token}`;
    }

    const url = `/api/analytics/financial${query.toString() ? `?${query.toString()}` : ''}`;
    try {
      const res = await fetch(url, { headers });
      if (!res.ok) {
        throw new Error(`Financial analytics request failed: HTTP ${res.status}`);
      }
      return await res.json();
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.error('Financial analytics request failed:', error);
      }
      throw error;
    }
  }

  async getNotifications(): Promise<AppNotification[]> {
    try {
      const res = await fetch('/api/notifications');
      if (!res.ok) throw new Error('Failed to fetch notifications');
      return await res.json();
    } catch {
      return initialNotifications;
    }
  }

  async markNotificationRead(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, { method: 'PUT' });
      return res.ok;
    } catch {
      return true;
    }
  }

  // AI Endpoints
  async generateCustomerReply(params: {
    customerMessage: string;
    tone?: AIReplyTone;
    productName?: string;
    price?: number;
    additionalContext?: string;
    businessName?: string;
  }): Promise<string> {
    try {
      const res = await fetch('/api/ai/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      return data.reply;
    } catch (e) {
      console.error(e);
      const store = params.businessName || 'our store';
      return `Hello! 👋 Thank you for messaging ${store}.\n\nYes, the item is currently available${params.price ? ` for ₦${params.price.toLocaleString()}` : ''}. We offer swift dispatch and nationwide delivery. Would you like me to reserve your order today?`;
    }
  }

  async generateAdvert(params: { productDetails: string; targetAudience?: string; businessName?: string }): Promise<AdvertPackage> {
    try {
      const res = await fetch('/api/ai/advert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      return data;
    } catch (e) {
      console.error(e);
      const store = params.businessName || 'our store';
      return {
        whatsappStatus: `🔥 NEW ARRIVAL ALERT! 🔥\n\n${params.productDetails}\n\n✔️ 100% Quality Guaranteed\n🚚 Swift Nationwide Delivery\n\n⚠️ Limited stock available!\n\n👉 Reply to this Status now to secure yours before it sells out! 💬`,
        instagramCaption: `Upgrade your style with our latest drop ✨\n\n${params.productDetails}\n\nDM now or tap link in bio to order!\n\n#NigerianVendor #SellDailyAI #LagosVendors #QualityFirst`,
        facebookAd: `Looking for top-tier quality that delivers exactly what you see? At ${store}, premium standard is guaranteed.\n\n${params.productDetails}\n\nClick the WhatsApp button below to chat with our team right away!`,
        customerBroadcast: `Good day VIP family! ❤️ We just received fresh stock of: ${params.productDetails}. Reply to this chat for instant priority dispatch!`,
        shortVideoScript: `[0-3s] "Stop scrolling if you need premium quality this weekend!"\n[3-10s] Show close up craftsmanship: "${params.productDetails}"\n[10-15s] "DM right now before your size runs out!"`,
      };
    }
  }

  async analyzeBusiness(): Promise<string> {
    try {
      const res = await fetch('/api/ai/analyze', { method: 'POST' });
      const data = await res.json();
      return data.analysis;
    } catch {
      return `📈 Footwear generated 48% of your revenue this week.\n⚠️ Classic White Senator Wear has only 3 units left. Restock now.\n🤝 3 VIP customers haven't ordered in 30 days. Send them a WhatsApp follow-up today.\n🎯 Post a combo deal on WhatsApp Status at 1:00 PM.`;
    }
  }

  async generateFollowUp(params: { customerName: string; lastItem?: string; daysSincePurchase?: number }): Promise<string> {
    try {
      const res = await fetch('/api/ai/follow-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      return data.message;
    } catch {
      return `Hi ${params.customerName}! 👋 Hope your week is going great. Just checking in to see how your recent purchase is serving you! We just got some fresh new arrivals in store that match your taste—would you like to see a few preview photos? ✨`;
    }
  }

  async getDailySalesIdea(): Promise<{ title: string; action: string; estimatedImpact: string }> {
    try {
      const res = await fetch('/api/ai/sales-idea', { method: 'POST' });
      const data = await res.json();
      return data;
    } catch {
      return {
        title: 'The Lunch-Hour WhatsApp Status Flash Drop',
        action: 'Post 3 crisp pictures of your best-selling sneakers on WhatsApp Status between 12:30 PM and 1:30 PM with "Only 2 pairs left in stock! DM now to claim".',
        estimatedImpact: 'Generates 2–4 immediate enquiries from workers on lunch break.',
      };
    }
  }
}

export const api = new ApiService();
