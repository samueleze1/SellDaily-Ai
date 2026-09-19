import { Product, Customer, Sale, BusinessProfile, BusinessAnalytics } from '../types';

export const DEMO_STORAGE_KEY = 'selldaily_is_demo_mode';
export const DEMO_BACKUP_KEY = 'selldaily_real_data_backup';

export const demoBusinessProfile: BusinessProfile = {
  id: 'biz_demo_sample',
  ownerId: 'demo_user',
  name: 'Zahra Luxury Wears (Demo)',
  ownerName: 'Zahra Bello (Demo)',
  category: 'Fashion & Luxury Apparel',
  description: 'Premium ready-to-wear African prints, luxury silk dresses, and handcrafted accessories.',
  tagline: 'Elegance woven into every thread',
  phone: '+234 803 123 4567',
  whatsappNumber: '+2348031234567',
  email: 'demo@zahraluxury.ng',
  location: 'Admiralty Way, Lekki Phase 1, Lagos',
  currency: '₦',
  currencyCode: 'NGN',
  logo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  instagram: 'zahraluxury_demo',
  storeSlug: 'zahra-demo',
  plan: 'pro',
  createdAt: new Date().toISOString(),
};

export const demoProducts: Product[] = [
  {
    id: 'demo_p1',
    businessId: 'biz_demo_sample',
    name: 'Silk Ankara Kimono Gown',
    description: 'Hand-tailored flowing Ankara silk kimono with matching belt and embroidered sleeves.',
    category: 'Traditional & Formal',
    price: 35000,
    costPrice: 20000,
    stock: 14,
    lowStockThreshold: 4,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80',
    sku: 'ZAH-KIM-01',
    status: 'in_stock',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: 'demo_p2',
    businessId: 'biz_demo_sample',
    name: 'Handcrafted Beaded Leather Tote',
    description: 'Genuine cowhide leather tote bag with authentic Yoruba beadwork detailing.',
    category: 'Bags & Accessories',
    price: 45000,
    costPrice: 27000,
    stock: 2, // Low stock demo!
    lowStockThreshold: 3,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=80',
    sku: 'ZAH-BAG-02',
    status: 'low_stock',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    id: 'demo_p3',
    businessId: 'biz_demo_sample',
    name: 'Emerald Green Pleated Midi Dress',
    description: 'Ultra-stretch breathable pleated fabric suitable for corporate and evening dinners.',
    category: 'Ready to Wear',
    price: 28000,
    costPrice: 15000,
    stock: 8,
    lowStockThreshold: 3,
    image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&auto=format&fit=crop&q=80',
    sku: 'ZAH-MID-03',
    status: 'in_stock',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'demo_p4',
    businessId: 'biz_demo_sample',
    name: '18K Gold Plated Choker Necklace',
    description: 'Hypoallergenic gold choker chain designed for everyday statement luxury.',
    category: 'Jewelry',
    price: 18500,
    costPrice: 9000,
    stock: 0, // Out of stock demo!
    lowStockThreshold: 2,
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
    sku: 'ZAH-JWL-04',
    status: 'out_of_stock',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
  },
  {
    id: 'demo_p5',
    businessId: 'biz_demo_sample',
    name: 'Champagne Satin Wrap Jumpsuit',
    description: 'Flattering high-waist satin jumpsuit with belt tie and side pockets.',
    category: 'Ready to Wear',
    price: 32000,
    costPrice: 18000,
    stock: 6,
    lowStockThreshold: 3,
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&auto=format&fit=crop&q=80',
    sku: 'ZAH-JMP-05',
    status: 'in_stock',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
];

export const demoCustomers: Customer[] = [
  {
    id: 'demo_c1',
    businessId: 'biz_demo_sample',
    name: 'Amina Al-Hassan',
    phone: '+234 812 345 6789',
    email: 'amina.alhassan@gmail.com',
    location: 'Victoria Island, Lagos',
    notes: 'Loves green shades and silk fabrics. VIP buyer for high-end events.',
    totalPurchases: 115000,
    orderCount: 3,
    lastPurchaseDate: new Date(Date.now() - 2 * 86400000).toISOString(),
    needsFollowUp: false,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: 'demo_c2',
    businessId: 'biz_demo_sample',
    name: 'Chidinma Eze',
    phone: '+234 809 876 5432',
    email: 'chidinma.eze@yahoo.com',
    location: 'Wuse 2, Abuja',
    notes: 'Bought Midi Dress 3 weeks ago. Inquired about matching gold jewelry.',
    totalPurchases: 28000,
    orderCount: 1,
    lastPurchaseDate: new Date(Date.now() - 21 * 86400000).toISOString(),
    needsFollowUp: true, // Needs follow-up demo!
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
  },
  {
    id: 'demo_c3',
    businessId: 'biz_demo_sample',
    name: 'Funke Akindele (Stylist)',
    phone: '+234 805 111 2233',
    email: 'funke.stylist@outlook.com',
    location: 'Ikeja GRA, Lagos',
    notes: 'Celebrity stylist, purchases in bulk for video shoots.',
    totalPurchases: 180000,
    orderCount: 5,
    lastPurchaseDate: new Date(Date.now() - 14 * 86400000).toISOString(),
    needsFollowUp: true, // Needs follow-up demo!
    createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
  },
];

export const demoSales: Sale[] = [
  {
    id: 'demo_s1',
    businessId: 'biz_demo_sample',
    customerId: 'demo_c1',
    customerName: 'Amina Al-Hassan',
    customerPhone: '+234 812 345 6789',
    items: [
      {
        productId: 'demo_p1',
        productName: 'Silk Ankara Kimono Gown',
        quantity: 2,
        unitPrice: 35000,
        unitCost: 20000,
      },
    ],
    quantity: 2,
    sellingPrice: 70000,
    costPrice: 40000,
    profit: 30000,
    paymentMethod: 'bank_transfer',
    status: 'completed',
    receiptNumber: 'REC-DEMO-001',
    notes: 'Delivered via GIGM Express to VI',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'demo_s2',
    businessId: 'biz_demo_sample',
    customerId: 'demo_c2',
    customerName: 'Chidinma Eze',
    customerPhone: '+234 809 876 5432',
    items: [
      {
        productId: 'demo_p3',
        productName: 'Emerald Green Pleated Midi Dress',
        quantity: 1,
        unitPrice: 28000,
        unitCost: 15000,
      },
    ],
    quantity: 1,
    sellingPrice: 28000,
    costPrice: 15000,
    profit: 13000,
    paymentMethod: 'pos',
    status: 'completed',
    receiptNumber: 'REC-DEMO-002',
    notes: 'Walk-in showroom checkout',
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: 'demo_s3',
    businessId: 'biz_demo_sample',
    customerId: 'demo_c3',
    customerName: 'Funke Akindele (Stylist)',
    customerPhone: '+234 805 111 2233',
    items: [
      {
        productId: 'demo_p5',
        productName: 'Champagne Satin Wrap Jumpsuit',
        quantity: 2,
        unitPrice: 32000,
        unitCost: 18000,
      },
      {
        productId: 'demo_p2',
        productName: 'Handcrafted Beaded Leather Tote',
        quantity: 1,
        unitPrice: 45000,
        unitCost: 27000,
      },
    ],
    quantity: 3,
    sellingPrice: 109000,
    costPrice: 63000,
    profit: 46000,
    paymentMethod: 'bank_transfer',
    status: 'completed',
    receiptNumber: 'REC-DEMO-003',
    notes: 'Direct WhatsApp order invoice',
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  {
    id: 'demo_s4',
    businessId: 'biz_demo_sample',
    customerId: 'walk_in',
    customerName: 'Showroom Walk-in',
    customerPhone: '+234 802 000 1122',
    items: [
      {
        productId: 'demo_p4',
        productName: '18K Gold Plated Choker Necklace',
        quantity: 1,
        unitPrice: 18500,
        unitCost: 9000,
      },
    ],
    quantity: 1,
    sellingPrice: 18500,
    costPrice: 9000,
    profit: 9500,
    paymentMethod: 'cash',
    status: 'completed',
    receiptNumber: 'REC-DEMO-004',
    notes: 'Cash payment confirmed at register',
    createdAt: new Date().toISOString(),
  },
];

export const demoAnalytics: BusinessAnalytics = {
  todaySales: 18500,
  yesterdaySales: 70000,
  todaySalesGrowth: 14.5,
  todayProfit: 9500,
  todayOrders: 1,
  totalCustomers: 3,
  aiRepliesGenerated: 28,
  averageOrderValue: 56375,
  grossMarginPercentage: 43,
  monthlySales: 225500,
  topSellingProducts: [
    { product: demoProducts[0], quantitySold: 2, revenue: 70000 },
    { product: demoProducts[4], quantitySold: 2, revenue: 64000 },
    { product: demoProducts[1], quantitySold: 1, revenue: 45000 },
  ],
  paymentMethodDistribution: [
    { method: 'bank_transfer', label: 'Bank Transfer', amount: 179000, count: 2 },
    { method: 'pos', label: 'POS Terminal', amount: 28000, count: 1 },
    { method: 'cash', label: 'Cash', amount: 18500, count: 1 },
  ],
  salesByDay: [
    { day: 'Sun', date: 'Mar 10', sales: 0, orders: 0, profit: 0 },
    { day: 'Mon', date: 'Mar 11', sales: 109000, orders: 1, profit: 46000 },
    { day: 'Tue', date: 'Mar 12', sales: 0, orders: 0, profit: 0 },
    { day: 'Wed', date: 'Mar 13', sales: 28000, orders: 1, profit: 13000 },
    { day: 'Thu', date: 'Mar 14', sales: 0, orders: 0, profit: 0 },
    { day: 'Fri', date: 'Mar 15', sales: 70000, orders: 1, profit: 30000 },
    { day: 'Sat', date: 'Mar 16', sales: 18500, orders: 1, profit: 9500 },
  ],
};

export const demoService = {
  isDemoMode(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(DEMO_STORAGE_KEY) === 'true';
  },

  setDemoMode(active: boolean) {
    if (typeof window === 'undefined') return;
    if (active) {
      localStorage.setItem(DEMO_STORAGE_KEY, 'true');
    } else {
      localStorage.removeItem(DEMO_STORAGE_KEY);
    }
  },

  enableDemoMode() {
    this.setDemoMode(true);
  },

  disableDemoMode() {
    this.setDemoMode(false);
  },

  backupCurrentData(data: {
    business: BusinessProfile;
    products: Product[];
    sales: Sale[];
    customers: Customer[];
    analytics?: BusinessAnalytics;
  }) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(DEMO_BACKUP_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Could not save real backup:', e);
    }
  },

  saveRealBackup(data: { business: BusinessProfile; products: Product[]; sales: Sale[]; customers: Customer[] }) {
    this.backupCurrentData(data);
  },

  getRealBackup(): {
    business: BusinessProfile;
    products: Product[];
    sales: Sale[];
    customers: Customer[];
    analytics?: BusinessAnalytics;
  } | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(DEMO_BACKUP_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('Could not parse real backup:', e);
    }
    return null;
  },

  restoreRealData(): {
    business: BusinessProfile;
    products: Product[];
    sales: Sale[];
    customers: Customer[];
    analytics?: BusinessAnalytics;
  } | null {
    const backup = this.getRealBackup();
    this.clearRealBackup();
    return backup;
  },

  resetDemoData() {
    this.setDemoMode(true);
  },

  clearRealBackup() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(DEMO_BACKUP_KEY);
  }
};
