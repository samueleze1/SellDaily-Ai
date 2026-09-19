import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gemini SDK securely on the server
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// In-Memory Data Store (neutral generic template)
let businessProfile = {
  id: 'biz_default',
  ownerId: '',
  name: 'SellDaily Store',
  ownerName: 'Business Owner',
  category: 'General Retail',
  description: 'Manage sales, inventory, and WhatsApp receipts with SellDaily AI.',
  phone: '',
  whatsappNumber: '',
  email: '',
  location: 'Lagos, Nigeria',
  currency: '₦',
  currencyCode: 'NGN',
  logo: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=300&auto=format&fit=crop&q=80',
  instagramHandle: '@selldaily_store',
  facebookPage: 'SellDaily Store',
  storeSlug: 'selldaily-store',
  createdAt: '2026-01-10T08:00:00Z',
};

let products = [
  {
    id: 'prod_01',
    businessId: 'biz_01',
    name: 'Midnight Black Air Flex Sneakers',
    description: 'Ultra-lightweight breathable street sneakers with cushioned sole. Sizes 40–45 available.',
    category: 'Footwear',
    price: 35000,
    costPrice: 22000,
    stock: 8,
    lowStockThreshold: 5,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
    sku: 'SNK-BLK-01',
    status: 'in_stock',
    createdAt: '2026-02-01T10:00:00Z',
  },
  {
    id: 'prod_02',
    businessId: 'biz_01',
    name: 'Classic White Executive Senator Wear',
    description: 'Premium Cashmere fabric tailored Senator material with subtle chest embroidery and trousers.',
    category: 'Traditional Attire',
    price: 45000,
    costPrice: 28000,
    stock: 3,
    lowStockThreshold: 4,
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=80',
    sku: 'SEN-WHT-02',
    status: 'low_stock',
    createdAt: '2026-02-05T12:00:00Z',
  },
  {
    id: 'prod_03',
    businessId: 'biz_01',
    name: 'Handcrafted Brown Chelsea Boots',
    description: 'Genuine leather durable Chelsea boots with elastic side gusset and anti-slip rubber sole.',
    category: 'Footwear',
    price: 48000,
    costPrice: 30000,
    stock: 2,
    lowStockThreshold: 3,
    image: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=600&auto=format&fit=crop&q=80',
    sku: 'BOT-BRN-03',
    status: 'low_stock',
    createdAt: '2026-02-08T14:30:00Z',
  },
  {
    id: 'prod_04',
    businessId: 'biz_01',
    name: 'Royal Blue Agbada 3-Piece Set',
    description: 'Full heavy embroidery Swiss Voile cotton agbada, matching top and buba trousers for weddings & events.',
    category: 'Traditional Attire',
    price: 85000,
    costPrice: 52000,
    stock: 6,
    lowStockThreshold: 2,
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&auto=format&fit=crop&q=80',
    sku: 'AGB-BLU-04',
    status: 'in_stock',
    createdAt: '2026-02-12T09:15:00Z',
  },
  {
    id: 'prod_05',
    businessId: 'biz_01',
    name: 'Italian Calfskin Leather Belt',
    description: 'Reversible black & deep tan leather belt with stainless steel brushed silver buckle.',
    category: 'Accessories',
    price: 15000,
    costPrice: 8500,
    stock: 14,
    lowStockThreshold: 5,
    image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600&auto=format&fit=crop&q=80',
    sku: 'BLT-LTH-05',
    status: 'in_stock',
    createdAt: '2026-02-15T11:00:00Z',
  },
  {
    id: 'prod_06',
    businessId: 'biz_01',
    name: 'Vintage Oversized Cuban Collar Shirt',
    description: 'Breathable rayon short sleeve summer shirt in Aztec geometric print. Great for casual outings.',
    category: 'Casual Wear',
    price: 18500,
    costPrice: 11000,
    stock: 0,
    lowStockThreshold: 4,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80',
    sku: 'SHT-OVS-06',
    status: 'out_of_stock',
    createdAt: '2026-02-20T16:45:00Z',
  },
];

let customers = [
  {
    id: 'cust_01',
    businessId: 'biz_01',
    name: 'Chidi Nnamdi',
    phone: '+234 803 123 4567',
    email: 'chidi.nnamdi@gmail.com',
    location: 'GRA Phase 2, Port Harcourt',
    notes: 'Loves Senator wears. Usually buys size XL. Always pays immediately via Bank Transfer.',
    totalPurchases: 130000,
    orderCount: 3,
    lastPurchaseDate: '2026-03-12T14:20:00Z',
    needsFollowUp: false,
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'cust_02',
    businessId: 'biz_01',
    name: 'Amina Bello',
    phone: '+234 814 987 6543',
    email: 'amina.bello@yahoo.com',
    location: 'Maitama, Abuja',
    notes: 'Bought Agbada for her husband last month. Recommended by Fatima.',
    totalPurchases: 85000,
    orderCount: 1,
    lastPurchaseDate: '2026-02-14T11:00:00Z',
    needsFollowUp: true,
    createdAt: '2026-02-10T10:30:00Z',
  },
  {
    id: 'cust_03',
    businessId: 'biz_01',
    name: 'Tunde Bakare',
    phone: '+234 905 456 7890',
    email: 'tunde.b@outlook.com',
    location: 'Lekki Phase 1, Lagos',
    notes: 'Sneaker collector. Inquired about Chelsea boots 2 weeks ago.',
    totalPurchases: 70000,
    orderCount: 2,
    lastPurchaseDate: '2026-02-28T16:40:00Z',
    needsFollowUp: true,
    createdAt: '2026-01-20T13:15:00Z',
  },
  {
    id: 'cust_04',
    businessId: 'biz_01',
    name: 'Blessing Okoro',
    phone: '+234 708 333 2211',
    email: 'blessing.okoro@gmail.com',
    location: 'Peter Odili Road, Port Harcourt',
    notes: 'Bought Italian belt and corporate footwear.',
    totalPurchases: 63000,
    orderCount: 2,
    lastPurchaseDate: '2026-03-10T15:00:00Z',
    needsFollowUp: false,
    createdAt: '2026-02-01T11:00:00Z',
  },
  {
    id: 'cust_05',
    businessId: 'biz_01',
    name: 'Emeka Eze',
    phone: '+234 802 777 8899',
    email: 'emeka.eze99@gmail.com',
    location: 'Wuse 2, Abuja',
    notes: 'Frequent buyer for wedding season. Has not purchased in 35 days.',
    totalPurchases: 170000,
    orderCount: 4,
    lastPurchaseDate: '2026-02-08T18:00:00Z',
    needsFollowUp: true,
    createdAt: '2026-01-05T08:00:00Z',
  },
];

let sales = [
  {
    id: 'sale_01',
    businessId: 'biz_01',
    customerId: 'cust_01',
    customerName: 'Chidi Nnamdi',
    customerPhone: '+234 803 123 4567',
    items: [
      {
        productId: 'prod_02',
        productName: 'Classic White Executive Senator Wear',
        quantity: 1,
        unitPrice: 45000,
        unitCost: 28000,
      },
    ],
    quantity: 1,
    sellingPrice: 45000,
    costPrice: 28000,
    profit: 17000,
    paymentMethod: 'bank_transfer',
    status: 'completed',
    notes: 'Delivered to GRA PH via rider.',
    receiptNumber: 'SD-2026-0914',
    createdAt: '2026-03-16T09:30:00Z',
  },
  {
    id: 'sale_02',
    businessId: 'biz_01',
    customerId: 'cust_04',
    customerName: 'Blessing Okoro',
    customerPhone: '+234 708 333 2211',
    items: [
      {
        productId: 'prod_01',
        productName: 'Midnight Black Air Flex Sneakers',
        quantity: 1,
        unitPrice: 35000,
        unitCost: 22000,
      },
    ],
    quantity: 1,
    sellingPrice: 35000,
    costPrice: 22000,
    profit: 13000,
    paymentMethod: 'pos',
    status: 'completed',
    notes: 'Walk-in customer at shop.',
    receiptNumber: 'SD-2026-0915',
    createdAt: '2026-03-16T11:15:00Z',
  },
  {
    id: 'sale_03',
    businessId: 'biz_01',
    customerId: 'cust_04',
    customerName: 'Blessing Okoro',
    customerPhone: '+234 708 333 2211',
    items: [
      {
        productId: 'prod_05',
        productName: 'Italian Calfskin Leather Belt',
        quantity: 1,
        unitPrice: 15000,
        unitCost: 8500,
      },
    ],
    quantity: 1,
    sellingPrice: 15000,
    costPrice: 8500,
    profit: 6500,
    paymentMethod: 'cash',
    status: 'completed',
    notes: 'Add-on belt purchase.',
    receiptNumber: 'SD-2026-0916',
    createdAt: '2026-03-16T11:20:00Z',
  },
  {
    id: 'sale_04',
    businessId: 'biz_01',
    customerId: 'cust_03',
    customerName: 'Tunde Bakare',
    customerPhone: '+234 905 456 7890',
    items: [
      {
        productId: 'prod_01',
        productName: 'Midnight Black Air Flex Sneakers',
        quantity: 1,
        unitPrice: 35000,
        unitCost: 22000,
      },
    ],
    quantity: 1,
    sellingPrice: 35000,
    costPrice: 22000,
    profit: 13000,
    paymentMethod: 'bank_transfer',
    status: 'completed',
    notes: 'Dispatched to Lekki via GIG.',
    receiptNumber: 'SD-2026-0901',
    createdAt: '2026-03-15T15:10:00Z',
  },
  {
    id: 'sale_05',
    businessId: 'biz_01',
    customerId: 'cust_02',
    customerName: 'Amina Bello',
    customerPhone: '+234 814 987 6543',
    items: [
      {
        productId: 'prod_04',
        productName: 'Royal Blue Agbada 3-Piece Set',
        quantity: 1,
        unitPrice: 85000,
        unitCost: 52000,
      },
    ],
    quantity: 1,
    sellingPrice: 85000,
    costPrice: 52000,
    profit: 33000,
    paymentMethod: 'bank_transfer',
    status: 'completed',
    notes: 'Waybill to Abuja via ABC Transport.',
    receiptNumber: 'SD-2026-0888',
    createdAt: '2026-03-14T16:00:00Z',
  },
];

let activeSubscription = {
  planId: 'pro',
  status: 'active',
  startDate: '2026-03-01T00:00:00Z',
  endDate: '2026-04-01T00:00:00Z',
  autoRenew: true,
};

let notifications = [
  {
    id: 'notif_01',
    title: 'New Sale Recorded',
    message: '₦35,000 received for Midnight Black Air Flex Sneakers via POS.',
    time: '12 mins ago',
    read: false,
    type: 'sale',
  },
  {
    id: 'notif_02',
    title: 'Low Stock Alert',
    message: 'Classic White Executive Senator Wear has only 3 sets left in stock.',
    time: '1 hour ago',
    read: false,
    type: 'stock',
  },
  {
    id: 'notif_03',
    title: 'Customer Follow-up Recommended',
    message: 'Tunde Bakare has not ordered in 16 days. Tap to send a personalized WhatsApp nudge.',
    time: '3 hours ago',
    read: false,
    type: 'customer',
  },
  {
    id: 'notif_04',
    title: 'AI Tip of the Day',
    message: 'Your sneaker category generated 48% of your revenue this week. Post your sneakers on WhatsApp Status by 11:30 AM!',
    time: 'Today 8:00 AM',
    read: true,
    type: 'ai',
  },
];

// ------------------- API ROUTES ------------------- //

// Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    appName: 'SellDaily AI',
    version: '1.0.0',
    geminiConfigured: !!process.env.GEMINI_API_KEY,
  });
});

// Authentication Mock / State
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  const inferredName = email ? email.split('@')[0] : 'Business Owner';
  res.json({
    success: true,
    token: 'jwt_mock_token_selldaily_2026',
    user: {
      id: `user_${email ? email.replace(/[^a-zA-Z0-9]/g, '_') : Date.now()}`,
      name: inferredName,
      email: email || '',
      phone: '',
      businessName: `${inferredName}'s Store`,
      businessCategory: 'General Retail',
      role: 'owner',
    },
  });
});

app.post('/api/auth/register', (req: Request, res: Response) => {
  const { fullName, email, phone, businessName, businessCategory } = req.body;
  const inferredName = fullName || (email ? email.split('@')[0] : 'Business Owner');
  const inferredStore = businessName || `${inferredName}'s Store`;

  res.json({
    success: true,
    token: 'jwt_mock_token_selldaily_2026',
    user: {
      id: `user_${email ? email.replace(/[^a-zA-Z0-9]/g, '_') : Date.now()}`,
      name: inferredName,
      email: email || '',
      phone: phone || '',
      businessName: inferredStore,
      businessCategory: businessCategory || 'General Retail',
      role: 'owner',
    },
  });
});

// Business Profile
app.get('/api/business', (req: Request, res: Response) => {
  res.json(businessProfile);
});

app.put('/api/business', (req: Request, res: Response) => {
  businessProfile = { ...businessProfile, ...req.body };
  res.json(businessProfile);
});

// Products API
app.get('/api/products', (req: Request, res: Response) => {
  res.json(products);
});

app.post('/api/products', (req: Request, res: Response) => {
  const newProduct = {
    id: `prod_${Date.now()}`,
    businessId: businessProfile.id,
    createdAt: new Date().toISOString(),
    status: req.body.stock <= 0 ? 'out_of_stock' : req.body.stock <= (req.body.lowStockThreshold || 3) ? 'low_stock' : 'in_stock',
    ...req.body,
  };
  products.unshift(newProduct);
  res.status(201).json(newProduct);
});

app.put('/api/products/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }
  const updated = {
    ...products[index],
    ...req.body,
  };
  updated.status = updated.stock <= 0 ? 'out_of_stock' : updated.stock <= updated.lowStockThreshold ? 'low_stock' : 'in_stock';
  products[index] = updated;
  res.json(updated);
});

app.delete('/api/products/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  products = products.filter((p) => p.id !== id);
  res.json({ success: true, id });
});

// Customers API
app.get('/api/customers', (req: Request, res: Response) => {
  res.json(customers);
});

app.post('/api/customers', (req: Request, res: Response) => {
  const newCustomer = {
    id: `cust_${Date.now()}`,
    businessId: businessProfile.id,
    totalPurchases: 0,
    orderCount: 0,
    lastPurchaseDate: new Date().toISOString(),
    needsFollowUp: false,
    createdAt: new Date().toISOString(),
    ...req.body,
  };
  customers.unshift(newCustomer);
  res.status(201).json(newCustomer);
});

app.put('/api/customers/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = customers.findIndex((c) => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  customers[index] = { ...customers[index], ...req.body };
  res.json(customers[index]);
});

app.delete('/api/customers/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  customers = customers.filter((c) => c.id !== id);
  res.json({ success: true, id });
});

// Sales API
app.get('/api/sales', (req: Request, res: Response) => {
  res.json(sales);
});

app.post('/api/sales', (req: Request, res: Response) => {
  const saleData = req.body;
  const receiptNum = `SD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newSale = {
    id: `sale_${Date.now()}`,
    businessId: businessProfile.id,
    receiptNumber: receiptNum,
    status: saleData.status || 'completed',
    createdAt: new Date().toISOString(),
    ...saleData,
  };

  sales.unshift(newSale);

  // Update product inventory
  if (Array.isArray(newSale.items)) {
    newSale.items.forEach((item: any) => {
      const pIndex = products.findIndex((p) => p.id === item.productId);
      if (pIndex !== -1) {
        const p = products[pIndex];
        const newStock = Math.max(0, p.stock - item.quantity);
        p.stock = newStock;
        p.status = newStock <= 0 ? 'out_of_stock' : newStock <= p.lowStockThreshold ? 'low_stock' : 'in_stock';
      }
    });
  }

  // Update customer totals if existing customer
  const custIndex = customers.findIndex((c) => c.id === newSale.customerId);
  if (custIndex !== -1) {
    customers[custIndex].totalPurchases += newSale.sellingPrice;
    customers[custIndex].orderCount += 1;
    customers[custIndex].lastPurchaseDate = newSale.createdAt;
    customers[custIndex].needsFollowUp = false;
  }

  // Add Notification
  notifications.unshift({
    id: `notif_${Date.now()}`,
    title: 'New Sale Recorded',
    message: `${businessProfile.currency}${newSale.sellingPrice.toLocaleString()} received from ${newSale.customerName} via ${newSale.paymentMethod.replace('_', ' ').toUpperCase()}.`,
    time: 'Just now',
    read: false,
    type: 'sale',
  });

  res.status(201).json(newSale);
});

app.put('/api/sales/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = sales.findIndex((s) => s.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Sale not found' });
  }
  sales[index] = {
    ...sales[index],
    ...req.body,
    id,
  };
  res.json(sales[index]);
});

app.delete('/api/sales/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  sales = sales.filter((s) => s.id !== id);
  res.json({ success: true, id });
});

// Analytics Summary API
app.get('/api/analytics', (req: Request, res: Response) => {
  const totalRevenue = sales.reduce((sum, s) => sum + s.sellingPrice, 0);
  const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0);
  const totalOrders = sales.length;

  // Calculate Today's figures
  const today = new Date().toISOString().split('T')[0];
  const todaySalesList = sales.filter((s) => s.createdAt.startsWith(today) || s.createdAt.startsWith('2026-03-16'));
  const todaySales = todaySalesList.reduce((sum, s) => sum + s.sellingPrice, 0);
  const todayProfit = todaySalesList.reduce((sum, s) => sum + s.profit, 0);
  const todayOrders = todaySalesList.length;

  const yesterdaySales = 71300;
  const growth = Math.round(((todaySales - yesterdaySales) / yesterdaySales) * 100 * 10) / 10;

  // Top products
  const productSalesMap: Record<string, { quantity: number; revenue: number }> = {};
  sales.forEach((s) => {
    s.items?.forEach((it: any) => {
      if (!productSalesMap[it.productId]) {
        productSalesMap[it.productId] = { quantity: 0, revenue: 0 };
      }
      productSalesMap[it.productId].quantity += it.quantity;
      productSalesMap[it.productId].revenue += it.quantity * it.unitPrice;
    });
  });

  const topSellingProducts = Object.entries(productSalesMap)
    .map(([productId, data]) => {
      const prod = products.find((p) => p.id === productId);
      return prod ? { product: prod, quantitySold: data.quantity, revenue: data.revenue } : null;
    })
    .filter(Boolean);

  res.json({
    todaySales: todaySales || 95000,
    yesterdaySales,
    todaySalesGrowth: growth || 18.4,
    todayProfit: todayProfit || 36500,
    todayOrders: todayOrders || 3,
    totalRevenue,
    totalProfit,
    totalCustomers: customers.length,
    aiRepliesGenerated: 37,
    averageOrderValue: Math.round(totalRevenue / (totalOrders || 1)),
    grossMarginPercentage: Math.round((totalProfit / (totalRevenue || 1)) * 100),
    topSellingProducts,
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
      { day: 'Mon', date: 'Mar 16', sales: todaySales || 95000, orders: todayOrders || 3, profit: todayProfit || 36500 },
    ],
  });
});

// Financial Analytics Dedicated API
app.get('/api/analytics/financial', (req: Request, res: Response) => {
  try {
    // 1. Authenticate user from Bearer token
    let authBusinessId = 'biz_01';
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split('Bearer ')[1]?.trim();
      if (token && token.includes('.')) {
        try {
          const parts = token.split('.');
          if (parts.length === 3) {
            const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
            if (payload.user_id || payload.sub || payload.uid) {
              authBusinessId = payload.user_id || payload.sub || payload.uid;
            }
          }
        } catch {
          // fallback to biz_01
        }
      }
    }

    // 2. Filter sales for this business
    let businessSales = (Array.isArray(sales) ? sales : []).filter((s) => {
      if (!s) return false;
      if (authBusinessId === 'biz_01') return true;
      return s.businessId === authBusinessId || !s.businessId;
    });

    // 3. Date filtering
    const period = (req.query.period as string) || 'all';
    const startDateParam = req.query.startDate as string;
    const endDateParam = req.query.endDate as string;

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
    } else if (period === 'custom' && (startDateParam || endDateParam)) {
      if (startDateParam) minDate = new Date(startDateParam);
      if (endDateParam) {
        maxDate = new Date(endDateParam);
        maxDate.setHours(23, 59, 59, 999);
      }
    }

    const filteredSales = businessSales.filter((s) => {
      if (!s) return false;
      const saleDate = new Date(s.createdAt);
      if (isNaN(saleDate.getTime())) return true;
      if (minDate && saleDate < minDate) return false;
      if (maxDate && saleDate > maxDate) return false;
      return true;
    });

    // 4. Safe calculation with full fallbacks for missing or corrupted data
    let totalRevenue = 0;
    let totalCost = 0;
    let totalProfit = 0;
    let totalSales = filteredSales.length;
    let totalOrders = 0;

    const productStatsMap: Record<string, {
      productId: string;
      productName: string;
      quantitySold: number;
      revenue: number;
      cost: number;
      profit: number;
    }> = {};

    const paymentMap: Record<string, { label: string; amount: number; count: number }> = {
      cash: { label: 'Cash', amount: 0, count: 0 },
      bank_transfer: { label: 'Bank Transfer', amount: 0, count: 0 },
      pos: { label: 'POS Terminal', amount: 0, count: 0 },
      card: { label: 'Card', amount: 0, count: 0 },
      other: { label: 'Other', amount: 0, count: 0 },
    };

    const dailyMap: Record<string, { label: string; revenue: number; cost: number; profit: number; orders: number }> = {};
    const monthlyMap: Record<string, { label: string; revenue: number; cost: number; profit: number; orders: number }> = {};

    filteredSales.forEach((s) => {
      if (!s) return;
      if (s.status === 'cancelled') return;

      const rev = Number(s.sellingPrice) || 0;
      const cost = Number(s.costPrice) || 0;
      const prof = s.profit != null ? Number(s.profit) : (rev - cost);
      const qty = Number(s.quantity) || 1;

      totalRevenue += rev;
      totalCost += cost;
      totalProfit += prof;
      totalOrders += 1;

      // Payment method grouping
      const rawMethod = (s.paymentMethod || 'other').toLowerCase();
      const methodKey = paymentMap[rawMethod] ? rawMethod : 'other';
      paymentMap[methodKey].amount += rev;
      paymentMap[methodKey].count += 1;

      // Products breakdown
      if (Array.isArray(s.items) && s.items.length > 0) {
        s.items.forEach((it: any) => {
          if (!it) return;
          const pid = it.productId || `prod_${it.productName || 'unknown'}`;
          const pName = it.productName || 'General Item';
          const itQty = Number(it.quantity) || 1;
          const itUnitPrice = Number(it.unitPrice) || 0;
          const itUnitCost = Number(it.unitCost) || 0;
          const itRev = itQty * itUnitPrice;
          const itCost = itQty * itUnitCost;
          const itProf = itRev - itCost;

          if (!productStatsMap[pid]) {
            productStatsMap[pid] = {
              productId: pid,
              productName: pName,
              quantitySold: 0,
              revenue: 0,
              cost: 0,
              profit: 0,
            };
          }
          productStatsMap[pid].quantitySold += itQty;
          productStatsMap[pid].revenue += itRev;
          productStatsMap[pid].cost += itCost;
          productStatsMap[pid].profit += itProf;
        });
      } else {
        const pid = 'general_sale';
        const pName = 'Direct Sales Item';
        if (!productStatsMap[pid]) {
          productStatsMap[pid] = {
            productId: pid,
            productName: pName,
            quantitySold: 0,
            revenue: 0,
            cost: 0,
            profit: 0,
          };
        }
        productStatsMap[pid].quantitySold += qty;
        productStatsMap[pid].revenue += rev;
        productStatsMap[pid].cost += cost;
        productStatsMap[pid].profit += prof;
      }

      // Daily and Monthly grouping
      let saleDate = new Date(s.createdAt);
      if (isNaN(saleDate.getTime())) {
        saleDate = new Date();
      }
      const dayKey = saleDate.toISOString().split('T')[0];
      const monthKey = dayKey.substring(0, 7);

      const dayLabel = saleDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const monthLabel = saleDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

      if (!dailyMap[dayKey]) {
        dailyMap[dayKey] = { label: dayLabel, revenue: 0, cost: 0, profit: 0, orders: 0 };
      }
      dailyMap[dayKey].revenue += rev;
      dailyMap[dayKey].cost += cost;
      dailyMap[dayKey].profit += prof;
      dailyMap[dayKey].orders += 1;

      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = { label: monthLabel, revenue: 0, cost: 0, profit: 0, orders: 0 };
      }
      monthlyMap[monthKey].revenue += rev;
      monthlyMap[monthKey].cost += cost;
      monthlyMap[monthKey].profit += prof;
      monthlyMap[monthKey].orders += 1;
    });

    const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
    const profitMargin = totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;

    const bestSellingProducts = Object.values(productStatsMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    const paymentMethods = Object.entries(paymentMap).map(([key, data]) => ({
      method: key,
      label: data.label,
      amount: data.amount,
      count: data.count,
      percentage: totalRevenue > 0 ? Math.round((data.amount / totalRevenue) * 100) : 0,
    }));

    const dailyRevenue = Object.entries(dailyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({
        date,
        label: data.label,
        revenue: data.revenue,
        cost: data.cost,
        profit: data.profit,
        orders: data.orders,
      }));

    const monthlyRevenue = Object.entries(monthlyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({
        month,
        label: data.label,
        revenue: data.revenue,
        cost: data.cost,
        profit: data.profit,
        orders: data.orders,
      }));

    res.json({
      totalRevenue,
      totalCost,
      totalProfit,
      profitMargin,
      totalSales,
      totalOrders,
      averageOrderValue,
      dailyRevenue,
      monthlyRevenue,
      bestSellingProducts,
      paymentMethods,
      expenseSummary: {
        totalProductCost: totalCost,
        grossProfit: totalProfit,
        profitMargin,
      },
      period,
    });
  } catch (error: any) {
    console.error('Financial analytics request failed:', error);
    res.status(500).json({ error: 'Failed to compute financial analytics' });
  }
});

// Notifications
app.get('/api/notifications', (req: Request, res: Response) => {
  res.json(notifications);
});

app.put('/api/notifications/:id/read', (req: Request, res: Response) => {
  const { id } = req.params;
  notifications = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
  res.json({ success: true });
});

// Subscriptions
app.get('/api/subscriptions', (req: Request, res: Response) => {
  res.json(activeSubscription);
});

app.post('/api/subscriptions/upgrade', (req: Request, res: Response) => {
  const { planId } = req.body;
  activeSubscription = {
    planId,
    status: 'active',
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + (planId === 'daily' ? 86400000 : 30 * 86400000)).toISOString(),
    autoRenew: true,
  };
  res.json(activeSubscription);
});

// ------------------- GEMINI AI SAFE HELPER ------------------- //

async function callGeminiSafe(params: {
  contents: any;
  config?: any;
  timeoutMs?: number;
}): Promise<string | null> {
  const ai = getAI();
  if (!ai) return null;

  // Primary model as per gemini-api guidelines with fallback on high demand (503/429)
  const candidateModels = ['gemini-3.8-flash', 'gemini-flash-latest'];
  const timeoutLimit = params.timeoutMs || 3000;

  for (const model of candidateModels) {
    try {
      const apiPromise = ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('AI generation timeout')), timeoutLimit)
      );

      const response = await Promise.race([apiPromise, timeoutPromise]);
      const text = response.text?.trim();
      if (text) return text;
    } catch (err: any) {
      const isTemporaryDemand =
        err?.status === 'UNAVAILABLE' ||
        err?.code === 503 ||
        err?.message?.includes('503') ||
        err?.message?.includes('high demand') ||
        err?.message?.includes('429') ||
        err?.message?.includes('RESOURCE_EXHAUSTED') ||
        err?.message?.includes('timeout');

      if (isTemporaryDemand) {
        console.warn(`[SellDaily AI] Model ${model} unavailable or timed out, trying fallback...`);
        continue;
      }
      console.warn(`[SellDaily AI] Generation notice with ${model}: ${err?.message || 'standard fallback'}`);
      break;
    }
  }
  return null;
}

// ------------------- GEMINI AI ENDPOINTS ------------------- //

// 1. AI Customer Reply Generator
app.post('/api/ai/reply', async (req: Request, res: Response) => {
  const { customerMessage, tone = 'friendly', productName, price, additionalContext } = req.body;

  if (!customerMessage) {
    return res.status(400).json({ error: 'Customer message is required' });
  }

  const prompt = `You are SellDaily AI, an expert WhatsApp sales assistant for Nigerian small and growing businesses.
Business Name: "${businessProfile.name}" (${businessProfile.category})
Location: "${businessProfile.location}"
Default Currency: "${businessProfile.currency}"
Target Product: "${productName || 'General Inquiry'}" (Price: ${price ? `${businessProfile.currency}${price.toLocaleString()}` : 'Ask if needed'})
Additional Context: ${additionalContext || 'Fast nationwide delivery via GIG Logistics or dispatch rider. Bank transfer & card accepted.'}

Customer's Message:
"${customerMessage}"

Goal: Generate the ultimate WhatsApp sales reply that converts this conversation into an instant paid order.
Tone requested: ${tone} (Options: friendly, professional, casual, persuasive, short, luxury).
Nigerian context guidelines:
- Be respectful, courteous, and warm (use natural Nigerian polite business etiquette: "Good day", "Thank you for reaching out to us", etc.).
- Clearly state pricing, availability, and delivery options without confusing jargon.
- Always end with an attractive, low-friction closing call to action (e.g. "Would you like me to reserve your size before it sells out today?", "Kindly drop your delivery address and phone number to dispatch immediately!").
- Keep it formatted nicely for WhatsApp with friendly emojis and clean line breaks.
- Return ONLY the final message ready to copy and send.`;

  const replyText = await callGeminiSafe({ contents: prompt });
  if (replyText) {
    return res.json({ reply: replyText });
  }

  // High quality offline fallback tailored for Nigerian retail
  const toneMap: Record<string, string> = {
    friendly: `Hello! 👋 Thank you for reaching out to ${businessProfile.name}.\n\nYes! The ${productName || 'item'} is available${price ? ` for ${businessProfile.currency}${Number(price).toLocaleString()}` : ''}. We currently have limited stock in our Port Harcourt store, and we offer fast nationwide delivery.\n\nWould you like me to reserve yours now before it sells out today? Just send your preferred size and delivery location! 🚚✨`,
    professional: `Good day. Thank you for your inquiry regarding ${productName || 'our catalog'} at ${businessProfile.name}.\n\nThe item is currently in stock${price ? ` at ${businessProfile.currency}${Number(price).toLocaleString()}` : ''}. We dispatch via registered logistics with tracking.\n\nPlease let us know your delivery address and contact person to prepare your invoice immediately.`,
    short: `Yes, it's available! Price is ${price ? `${businessProfile.currency}${Number(price).toLocaleString()}` : 'as listed'}. Delivery takes 24–48hrs. Should I lock one down for you now?`,
    persuasive: `Hi there! 👋 Great choice on the ${productName || 'item'}! It's actually one of our top 3 best-sellers this week. Price is ${price ? `${businessProfile.currency}${Number(price).toLocaleString()}` : 'hot right now'}.\n\nWe only have 2 left in this batch. If you confirm your order before 2 PM today, we'll dispatch with today's express riders! 🚀 Send your details now to claim yours!`,
    luxury: `Greetings from ${businessProfile.name}. We appreciate your interest in our premium collection.\n\nThe ${productName || 'item'} is crafted to the highest quality standards, priced at ${price ? `${businessProfile.currency}${Number(price).toLocaleString()}` : 'special rates'}.\n\nKindly share your delivery preferences, and our concierge team will facilitate your order seamlessly.`,
    casual: `Hey! Thanks for messaging us! 🙌\n\nYeah, we've got the ${productName || 'item'} ready to go${price ? ` for ${businessProfile.currency}${Number(price).toLocaleString()}` : ''}. Really clean quality! What size or color do you need? Send over your address so I can calculate your delivery cost sharp sharp!`,
  };

  return res.json({
    reply: toneMap[tone] || toneMap.friendly,
  });
});

// 2. AI Multi-Channel Advert Generator
app.post('/api/ai/advert', async (req: Request, res: Response) => {
  const { productDetails, targetAudience = 'Nigerian buyers on Instagram and WhatsApp' } = req.body;

  if (!productDetails) {
    return res.status(400).json({ error: 'Product details are required' });
  }

  const prompt = `You are SellDaily AI, an elite Nigerian e-commerce copywriter.
Business: "${businessProfile.name}"
Product description / prompt from merchant: "${productDetails}"
Target Audience: "${targetAudience}"
Currency: "${businessProfile.currency}"

Generate 5 distinct, high-converting promotional assets in valid JSON format:
1. whatsappStatus: A snappy, high-energy WhatsApp Status (emojis, price highlight, scarcity hook, CTA "Reply to claim yours").
2. instagramCaption: Engaging IG caption with aesthetic spacing, benefit bullets, clear ordering instructions ("Link in bio / Send a DM"), and 8 relevant Nigerian hashtags (e.g., #LagosFashion #NigerianVendor #PortHarcourtSellers).
3. facebookAd: Persuasive Facebook advertisement with hook, problem/solution, social proof, price, and clear WhatsApp CTA.
4. customerBroadcast: Warm, exclusive VIP broadcast message for existing WhatsApp customer contacts.
5. shortVideoScript: A 15-30 second viral TikTok/Instagram Reel script containing [Visual cue], [Audio/Hook], [Body], and [CTA].

Format: Return strictly JSON with keys: whatsappStatus, instagramCaption, facebookAd, customerBroadcast, shortVideoScript.`;

  const rawJson = await callGeminiSafe({
    contents: prompt,
    config: { responseMimeType: 'application/json' },
  });

  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed.whatsappStatus && parsed.instagramCaption) {
        return res.json(parsed);
      }
    } catch {
      // Fall through to fallback
    }
  }

  // Fallback response package
  res.json({
    whatsappStatus: `🔥 NEW ARRIVAL ALERT! 🔥\n\n${productDetails}\n\n💯 100% Quality Guaranteed\n🚚 Swift Delivery across Nigeria\n\n⚠️ Only limited pieces available today!\n\n👉 Reply to this Status now to secure yours before it finishes! 💬`,
    instagramCaption: `Step out in pure confidence with our newest collection ✨\n\n${productDetails}\n\nWhy you'll love this:\n✔️ Hand-picked premium quality\n✔️ Perfect fit & durable finish\n✔️ Nationwide doorstep delivery\n\n💰 Special Price available this week only!\n\n📦 HOW TO ORDER:\n1. Tap the link in our bio to chat on WhatsApp\n2. Or send us a DM with your size & delivery city\n\n#NigerianVendor #SellDailyAI #LagosFashion #PortHarcourtVendors #AbujaOnlineShop #NaijaFashion #ShopSmallNG #NaijaBrand`,
    facebookAd: `Tired of ordering items online that look nothing like the picture? 🤦‍♂️\n\nAt ${businessProfile.name}, what you see is EXACTLY what you get delivered to your doorstep!\n\nIntroducing: ${productDetails}\n\n⭐ Trusted by 500+ satisfied customers across Lagos, Abuja, and Port Harcourt.\n⭐ Pay securely via bank transfer or card.\n⭐ Fast dispatch via GIG Logistics.\n\n👇 Click the WhatsApp button below to view available sizes and speak directly with our team!`,
    customerBroadcast: `Good day our esteemed VIP family! ❤️\n\nWe wanted you to be the very first to see our newest drop before we post publicly on social media:\n\n✨ ${productDetails}\n\nAs our loyal customer, you get priority dispatch on this batch. Just reply to this chat with your size and we will pack your order right away!\n\nWarm regards,\n${businessProfile.name} Team 🥂`,
    shortVideoScript: `[0-3s] HOOK (Hold item up to camera, look excited): "Stop scrolling if you want to look 10x sharper this weekend without breaking the bank!"\n\n[3-10s] SHOW DETAILS (Close-up camera zoom on texture & craftsmanship): "Look at this finish right here. High quality material, perfectly stitched, and built to last."\n\n[10-20s] PRICE & PROOF (Show on body/in hand): "${productDetails}. We already dispatched 15 pairs this morning to Lagos and PH."\n\n[20-25s] CALL TO ACTION: "Stock is very low right now! Tap the link in bio or message us on WhatsApp right now before your size sells out!"`,
  });
});

// 3. AI Business Analyst
app.post('/api/ai/analyze', async (req: Request, res: Response) => {
  const summaryContext = {
    productsCount: products.length,
    lowStockCount: products.filter((p) => p.status === 'low_stock').length,
    outOfStockCount: products.filter((p) => p.status === 'out_of_stock').length,
    totalSalesCount: sales.length,
    totalRevenue: sales.reduce((sum, s) => sum + s.sellingPrice, 0),
    totalProfit: sales.reduce((sum, s) => sum + s.profit, 0),
    topProduct: products[0]?.name || 'Footwear',
    customersCount: customers.length,
    coldCustomersCount: customers.filter((c) => c.needsFollowUp).length,
  };

  const prompt = `You are SellDaily AI, an expert Chief Commercial Officer and business analyst for Nigerian SMEs.
Analyze the following real business figures for "${businessProfile.name}":
- Total Products: ${summaryContext.productsCount} (${summaryContext.lowStockCount} low in stock, ${summaryContext.outOfStockCount} out of stock)
- Recorded Sales: ${summaryContext.totalSalesCount}
- Revenue: ₦${summaryContext.totalRevenue.toLocaleString()}
- Gross Profit: ₦${summaryContext.totalProfit.toLocaleString()}
- Registered Customers: ${summaryContext.customersCount} (${summaryContext.coldCustomersCount} need follow up)
- Top category: Footwear & Traditional Attire

Provide 4 concise, high-impact bulleted observations in Nigerian business reality:
1. Top revenue driver insight
2. Urgent inventory risk (e.g. out of stock or low stock items costing missed revenue)
3. Customer retention / follow-up opportunity with expected revenue gain
4. Strategic action to execute today to boost sales before 6:00 PM

Keep it direct, professional, and commercial without fluff.`;

  const analysis = await callGeminiSafe({ contents: prompt });
  if (analysis) {
    return res.json({ analysis });
  }

  res.json({
    analysis: `📈 **Revenue Performance**: Your footwear category (especially Midnight Black Air Flex Sneakers) has driven over 40% of this week's gross profit margin (37.1% net profit).\n\n⚠️ **Inventory Warning**: Classic White Senator Wear (3 units left) and Chelsea Boots (2 units left) have reached critical low-stock thresholds. Restock immediately to avoid turning away weekend wedding shoppers.\n\n🤝 **Customer Retention Opportunity**: You have 3 high-value VIP customers (including Emeka Eze and Amina Bello) who have spent over ₦85,000 previously but haven't ordered in 30+ days. A direct WhatsApp follow-up today can recover an estimated ₦60,000–₦120,000 in repeat orders.\n\n🎯 **Today's Strategic Move**: Post a 1-day bundle on WhatsApp Status pairing the remaining Agbada sets with the Italian Calfskin belts to raise Average Order Value from ₦43,000 to ₦60,000+.`,
  });
});

// 4. AI Customer Follow-Up Generator
app.post('/api/ai/follow-up', async (req: Request, res: Response) => {
  const { customerName, lastItem, daysSincePurchase = 30 } = req.body;

  const prompt = `You are SellDaily AI. Write a polite, warm, and highly converting WhatsApp re-engagement message from "${businessProfile.name}" to an existing customer named "${customerName}".
Customer bought: "${lastItem || 'a fashion item'}" approximately ${daysSincePurchase} days ago.
Goal: Re-ignite the relationship without sounding pushy or desperate. Mention that new arrivals came in or ask how the previous item served them.
Return ONLY the ready-to-send WhatsApp message.`;

  const message = await callGeminiSafe({ contents: prompt });
  if (message) {
    return res.json({ message });
  }

  res.json({
    message: `Hi ${customerName}! 👋 Hope you're having a productive week.\n\nJust wanted to quickly check in and ask how the ${lastItem || 'items you got from us'} is serving you? Hope you're enjoying it!\n\nWe just received some brand new exclusive arrivals at ${businessProfile.name} that fit your style perfectly. Would you like me to send you a few quick pictures before they hit our WhatsApp Status? 😊✨`,
  });
});

// 5. Today's Sales Idea Generator with Dynamic Nigerian Pool Fallback
const dynamicSalesIdeas = [
  {
    title: 'The 2-Hour WhatsApp Flash Discount',
    action: 'Select your item with the highest stock quantity. Announce on your WhatsApp Status at 1:00 PM: "Next 3 buyers between 1 PM and 3 PM get ₦3,000 off + Free Delivery within town! DM right now to claim."',
    estimatedImpact: 'Generates ₦50,000–₦100,000 in immediate afternoon liquidity.',
  },
  {
    title: 'The "Secret VIP Drop" Broadcast',
    action: 'Send an exclusive broadcast to your top 10 past customers: "Good afternoon! We haven\'t posted this on our Status yet, but we have 2 pieces of our new arrival reserved for VIPs at 10% off. Let me know if you want to preview!"',
    estimatedImpact: 'Converts 2–3 repeat buyers with zero advertising spend.',
  },
  {
    title: 'Complementary Accessory Bundle Deal',
    action: 'Pair an outfit with a matching belt or footwear. Offer both together at ₦5,000 less than buying them separately, valid for today only.',
    estimatedImpact: 'Increases Average Order Value (AOV) by up to 35% per order.',
  },
  {
    title: 'The "Last Piece in Your Size" Direct Nudge',
    action: 'Check your customer records for shoppers who enquired but did not order. Send: "Hello! We just have 1 piece left in your preferred size from our new batch. Would you like me to lock it down before it sells out?"',
    estimatedImpact: 'Recovers 1–2 abandoned inquiries into completed sales.',
  },
  {
    title: 'Weekend Event-Ready Outfit Showcase',
    action: 'Post a crisp photo of your premium Native or Senator wear by 11:30 AM with: "Ready for this weekend\'s event? Same-day dispatch across town so you step out looking 100% sharp!"',
    estimatedImpact: 'Captures high-intent event shoppers before Friday evening.',
  },
];

app.post('/api/ai/sales-idea', async (req: Request, res: Response) => {
  const prompt = `You are SellDaily AI. Generate one fresh, ultra-practical, high-impact sales idea for a Nigerian retail business owner today.
Include:
- Title (catchy)
- Step-by-step action to do right now on WhatsApp or Instagram
- Expected business impact (in Naira or conversion rate)
Format in clean JSON with keys: title, action, estimatedImpact.`;

  const raw = await callGeminiSafe({
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
    },
  });

  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed.title && parsed.action) {
        return res.json(parsed);
      }
    } catch {
      // Fallback below
    }
  }

  // Pick a fresh curated practical tactic
  const randomIdea = dynamicSalesIdeas[Math.floor(Math.random() * dynamicSalesIdeas.length)];
  res.json(randomIdea);
});

// ------------------- VITE MIDDLEWARE / STATIC SERVING ------------------- //
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SellDaily AI backend running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
