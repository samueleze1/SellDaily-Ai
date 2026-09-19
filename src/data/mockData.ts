import {
  BusinessProfile,
  Product,
  Customer,
  Sale,
  SubscriptionPlan,
  AppNotification,
  DailySalesIdea
} from '../types';

export const initialBusinessProfile: BusinessProfile = {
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

export const initialProducts: Product[] = [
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
    createdAt: '2026-02-01T10:00:00Z'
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
    createdAt: '2026-02-05T12:00:00Z'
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
    createdAt: '2026-02-08T14:30:00Z'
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
    createdAt: '2026-02-12T09:15:00Z'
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
    createdAt: '2026-02-15T11:00:00Z'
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
    createdAt: '2026-02-20T16:45:00Z'
  }
];

export const initialCustomers: Customer[] = [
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
    createdAt: '2026-01-15T09:00:00Z'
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
    createdAt: '2026-02-10T10:30:00Z'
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
    createdAt: '2026-01-20T13:15:00Z'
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
    createdAt: '2026-02-01T11:00:00Z'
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
    createdAt: '2026-01-05T08:00:00Z'
  }
];

export const initialSales: Sale[] = [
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
        unitCost: 28000
      }
    ],
    quantity: 1,
    sellingPrice: 45000,
    costPrice: 28000,
    profit: 17000,
    paymentMethod: 'bank_transfer',
    status: 'completed',
    notes: 'Delivered to GRA PH via rider.',
    receiptNumber: 'SD-2026-0914',
    createdAt: '2026-03-16T09:30:00Z'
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
        unitCost: 22000
      }
    ],
    quantity: 1,
    sellingPrice: 35000,
    costPrice: 22000,
    profit: 13000,
    paymentMethod: 'pos',
    status: 'completed',
    notes: 'Walk-in customer at shop.',
    receiptNumber: 'SD-2026-0915',
    createdAt: '2026-03-16T11:15:00Z'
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
        unitCost: 8500
      }
    ],
    quantity: 1,
    sellingPrice: 15000,
    costPrice: 8500,
    profit: 6500,
    paymentMethod: 'cash',
    status: 'completed',
    notes: 'Add-on belt purchase.',
    receiptNumber: 'SD-2026-0916',
    createdAt: '2026-03-16T11:20:00Z'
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
        unitCost: 22000
      }
    ],
    quantity: 1,
    sellingPrice: 35000,
    costPrice: 22000,
    profit: 13000,
    paymentMethod: 'bank_transfer',
    status: 'completed',
    notes: 'Dispatched to Lekki via GIG.',
    receiptNumber: 'SD-2026-0901',
    createdAt: '2026-03-15T15:10:00Z'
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
        unitCost: 52000
      }
    ],
    quantity: 1,
    sellingPrice: 85000,
    costPrice: 52000,
    profit: 33000,
    paymentMethod: 'bank_transfer',
    status: 'completed',
    notes: 'Waybill to Abuja via ABC Transport.',
    receiptNumber: 'SD-2026-0888',
    createdAt: '2026-03-14T16:00:00Z'
  }
];

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free Starter',
    price: 0,
    formattedPrice: '₦0',
    period: 'forever',
    description: 'Essential tools for new merchants testing online sales.',
    features: [
      'Basic business profile & catalog (up to 5 products)',
      'Record up to 15 sales / month',
      'Standard customer list',
      '3 free AI customer replies daily',
      'WhatsApp sales receipt sharing'
    ]
  },
  {
    id: 'daily',
    name: 'Daily Power Pass',
    price: 100,
    formattedPrice: '₦100',
    period: 'per day',
    popular: true,
    description: 'Pay only on the days you actively sell & advertise on WhatsApp.',
    features: [
      'Unlimited AI customer replies for 24 hours',
      'Unlimited AI Advert & WhatsApp Status generation',
      'Unlimited product catalog',
      'Customer re-engagement follow-up tools',
      'Fast Paystack / USSD ₦100 instant recharge'
    ]
  },
  {
    id: 'pro',
    name: 'Pro Merchant',
    price: 1500,
    formattedPrice: '₦1,500',
    period: 'per month',
    description: 'The standard choice for active Instagram & WhatsApp vendors.',
    features: [
      'Everything in Daily Pass without daily renewal',
      'AI Business Analyst & Inventory warning engine',
      'Unlimited products, sales, and customers',
      'Mini Storefront (e.g. sell-daily.com/store/your-name)',
      'Export sales data to Excel / PDF receipts',
      'Automated customer follow-up alerts'
    ]
  },
  {
    id: 'business',
    name: 'Business Growth',
    price: 10000,
    formattedPrice: '₦10,000',
    period: 'per month',
    description: 'For growing retail shops, boutiques, and multi-staff teams.',
    features: [
      'Multiple staff log-ins with role permissions',
      'Advanced multi-channel marketing campaigns',
      'Priority WhatsApp Business API access (when ready)',
      'Dedicated VIP support agent on WhatsApp',
      'Multi-branch inventory synchronization'
    ]
  }
];

export const initialNotifications: AppNotification[] = [
  {
    id: 'notif_01',
    title: 'New Sale Recorded',
    message: '₦35,000 received for Midnight Black Air Flex Sneakers via POS.',
    time: '12 mins ago',
    read: false,
    type: 'sale'
  },
  {
    id: 'notif_02',
    title: 'Low Stock Alert',
    message: 'Classic White Executive Senator Wear has only 3 sets left in stock.',
    time: '1 hour ago',
    read: false,
    type: 'stock'
  },
  {
    id: 'notif_03',
    title: 'Customer Follow-up Recommended',
    message: 'Tunde Bakare has not ordered in 16 days. Tap to send a personalized WhatsApp nudge.',
    time: '3 hours ago',
    read: false,
    type: 'customer'
  },
  {
    id: 'notif_04',
    title: 'AI Tip of the Day',
    message: 'Your sneaker category generated 48% of your revenue this week. Post your sneakers on WhatsApp Status by 11:30 AM!',
    time: 'Today 8:00 AM',
    read: true,
    type: 'ai'
  }
];

export const sampleSalesIdeas: DailySalesIdea[] = [
  {
    id: 'idea_01',
    title: 'The Lunch-Hour WhatsApp Status Flash Drop',
    action: 'Between 12:30 PM and 1:45 PM, post 3 crisp pictures of your best-selling sneakers with the price clearly stated and "Only 2 pairs left in stock today! DM now before it sells out".',
    category: 'whatsapp',
    estimatedImpact: 'Generates 2–4 immediate enquiries from office workers browsing status during lunch.'
  },
  {
    id: 'idea_02',
    title: 'Re-activate Cold VIP Customers with Free Delivery',
    action: 'Send a warm voice note or WhatsApp message to 5 customers who have not bought in 30 days offering free delivery if they place an order before 5:00 PM today.',
    category: 'followup',
    estimatedImpact: 'Average 30% conversion rate among past satisfied Nigerian buyers.'
  },
  {
    id: 'idea_03',
    title: 'Bundle & Save: Pair Accessories with Outfits',
    action: 'Offer a special combo deal: anyone buying an Agbada or Senator wear today gets 20% off the matching Italian leather belt.',
    category: 'pricing',
    estimatedImpact: 'Increases Average Order Value (AOV) by up to ₦12,000 per sale.'
  }
];
