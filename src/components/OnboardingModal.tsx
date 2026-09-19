import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Building2,
  Package,
  Users,
  DollarSign,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShoppingBag,
  Store
} from 'lucide-react';
import { BusinessProfile, Product, Customer, Sale, Currency } from '../types';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  business?: BusinessProfile;
  currentBusiness?: BusinessProfile;
  onComplete: (data: {
    business: Partial<BusinessProfile>;
    product?: Partial<Product>;
    customer?: Partial<Customer>;
    sale?: Partial<Sale>;
  }) => void;
  onSkip?: () => void;
}

const CATEGORIES = [
  'Fashion & Luxury Apparel',
  'Phones & Electronics Gadgets',
  'Beauty, Cosmetics & Hair',
  'Provisions & Mini Mart',
  'Jewelry & Watches',
  'Shoes & Leather Goods',
  'Fabrics & Tailoring Materials',
  'Home Decor & Kitchenware',
  'Food & Beverages',
  'Health & Wellness',
  'Other Retail',
];

const CURRENCIES: { code: Currency; symbol: string; label: string }[] = [
  { code: 'NGN', symbol: '₦', label: 'Nigerian Naira (₦)' },
  { code: 'USD', symbol: '$', label: 'US Dollar ($)' },
  { code: 'GHS', symbol: '₵', label: 'Ghanaian Cedi (₵)' },
  { code: 'KES', symbol: 'KSh', label: 'Kenyan Shilling (KSh)' },
  { code: 'GBP', symbol: '£', label: 'British Pound (£)' },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  business: propBusiness,
  currentBusiness,
  onComplete,
  onSkip = onClose,
}) => {
  const business = propBusiness || currentBusiness;
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Business Profile
  const [name, setName] = useState(business?.name || '');
  const [category, setCategory] = useState(business?.category || CATEGORIES[0]);
  const [description, setDescription] = useState(business?.description || '');
  const [phone, setPhone] = useState(business?.phone || '');
  const [whatsappNumber, setWhatsappNumber] = useState(business?.whatsappNumber || '');
  const [location, setLocation] = useState(business?.location || 'Lagos, Nigeria');
  const [currencyCode, setCurrencyCode] = useState<Currency>(business?.currencyCode || 'NGN');
  const [currencySymbol, setCurrencySymbol] = useState(business?.currency || '₦');
  const [logo, setLogo] = useState(business?.logo || '');

  // Step 2: First Product
  const [productName, setProductName] = useState('');
  const [productCategory, setProductCategory] = useState(CATEGORIES[0]);
  const [productPrice, setProductPrice] = useState('');
  const [productCost, setProductCost] = useState('');
  const [productStock, setProductStock] = useState('10');
  const [productSku, setProductSku] = useState('');

  // Step 3: First Customer
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerLocation, setCustomerLocation] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  // Step 4: First Sale
  const [saleQuantity, setSaleQuantity] = useState('1');
  const [salePaymentMethod, setSalePaymentMethod] = useState<'bank_transfer' | 'cash' | 'pos' | 'card'>('bank_transfer');

  if (!isOpen) return null;

  const handleCurrencyChange = (code: Currency) => {
    setCurrencyCode(code);
    const found = CURRENCIES.find((c) => c.code === code);
    if (found) setCurrencySymbol(found.symbol);
  };

  const handleFinish = () => {
    const pPrice = Number(productPrice) || 0;
    const pCost = Number(productCost) || 0;
    const pStock = Number(productStock) || 0;

    let createdProduct: Partial<Product> | undefined;
    if (productName.trim()) {
      createdProduct = {
        name: productName.trim(),
        category: productCategory,
        description: 'First store item added during onboarding',
        price: pPrice,
        costPrice: pCost,
        stock: pStock,
        lowStockThreshold: 3,
        sku: productSku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        status: pStock > 3 ? 'in_stock' : pStock > 0 ? 'low_stock' : 'out_of_stock',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      };
    }

    let createdCustomer: Partial<Customer> | undefined;
    if (customerName.trim()) {
      createdCustomer = {
        name: customerName.trim(),
        phone: customerPhone.trim() || 'N/A',
        location: customerLocation.trim() || location,
        notes: customerNotes.trim() || 'First store customer',
        totalPurchases: 0,
        orderCount: 0,
        lastPurchaseDate: new Date().toISOString(),
      };
    }

    let createdSale: Partial<Sale> | undefined;
    const qty = Number(saleQuantity) || 1;
    if (createdProduct && createdCustomer && pPrice > 0) {
      createdSale = {
        customerName: createdCustomer.name,
        customerPhone: createdCustomer.phone,
        quantity: qty,
        sellingPrice: pPrice * qty,
        costPrice: pCost * qty,
        profit: (pPrice - pCost) * qty,
        paymentMethod: salePaymentMethod,
        status: 'completed',
        notes: 'Initial sale recorded in onboarding setup',
        receiptNumber: `REC-${Math.floor(100000 + Math.random() * 900000)}`,
      };
    }

    onComplete({
      business: {
        name: name.trim() || business?.name || 'SellDaily Store',
        category,
        description,
        phone,
        whatsappNumber,
        location,
        currency: currencySymbol,
        currencyCode,
        logo: logo.trim() || business?.logo || '',
      },
      product: createdProduct,
      customer: createdCustomer,
      sale: createdSale,
    });
  };

  const stepsList = [
    { num: 1, label: 'Business Profile', icon: Building2 },
    { num: 2, label: 'Add Product', icon: Package },
    { num: 3, label: 'Add Customer', icon: Users },
    { num: 4, label: 'First Sale', icon: DollarSign },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header with Step Progress */}
        <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                  Welcome to SellDaily AI
                </h3>
                <p className="text-xs text-slate-500">
                  Step {step} of 4: {stepsList[step - 1].label}
                </p>
              </div>
            </div>
            <button
              onClick={onSkip}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 px-2 py-1 rounded-lg hover:bg-slate-200 transition"
              title="Skip onboarding and return later"
            >
              Skip for now
            </button>
          </div>

          {/* Stepper Indicator */}
          <div className="mt-4 grid grid-cols-4 gap-2">
            {stepsList.map((s) => {
              const Icon = s.icon;
              const isPassed = step > s.num;
              const isCurrent = step === s.num;
              return (
                <div key={s.num} className="flex flex-col gap-1.5">
                  <div
                    className={`h-1.5 w-full rounded-full transition-all ${
                      isPassed || isCurrent ? 'bg-emerald-600' : 'bg-slate-200'
                    }`}
                  />
                  <div className="hidden sm:flex items-center gap-1 text-[10px] font-bold text-slate-600">
                    {isPassed ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    ) : (
                      <Icon className="h-3 w-3 text-slate-400" />
                    )}
                    <span className={isCurrent ? 'text-slate-900' : 'text-slate-400'}>
                      {s.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {/* STEP 1: BUSINESS PROFILE */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Set Up Your Retail Store</h4>
                <p className="text-xs text-slate-500">
                  These details will appear on your customer receipts, mini-storefront, and AI advert packages.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Business Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Zahra Luxury Fashion"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none bg-white"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Currency
                  </label>
                  <select
                    value={currencyCode}
                    onChange={(e) => handleCurrencyChange(e.target.value as Currency)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none bg-white"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Business Description
                </label>
                <textarea
                  rows={2}
                  placeholder="What products or services do you sell?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    WhatsApp Number (For Receipts)
                  </label>
                  <input
                    type="text"
                    placeholder="+234 803 000 0000"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Store Location / City
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Lekki Phase 1, Lagos"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: ADD FIRST PRODUCT */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Add Your First Product</h4>
                <p className="text-xs text-slate-500">
                  Add an item you currently have in inventory to start tracking real sales and margins.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Product Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Silk Ankara Wrap Gown"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Selling Price ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    placeholder="25000"
                    value={productPrice}
                    onChange={(e) => setProductPrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Cost Price ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    placeholder="15000"
                    value={productCost}
                    onChange={(e) => setProductCost(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    placeholder="10"
                    value={productStock}
                    onChange={(e) => setProductStock(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>

              {Number(productPrice) > 0 && Number(productCost) > 0 && (
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-xs flex items-center justify-between text-emerald-900">
                  <span>Unit Profit per sale:</span>
                  <span className="font-extrabold">
                    +{currencySymbol}{(Number(productPrice) - Number(productCost)).toLocaleString()} (
                    {Math.round(((Number(productPrice) - Number(productCost)) / Number(productPrice)) * 100)}% Margin)
                  </span>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: ADD FIRST CUSTOMER */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Add Your First Customer</h4>
                <p className="text-xs text-slate-500">
                  Save customer contact details for automated WhatsApp follow-ups and repeat purchases.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Customer Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Amina Bello"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="text"
                    placeholder="+234 812 345 6789"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Customer City / Area
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Victoria Island, Lagos"
                    value={customerLocation}
                    onChange={(e) => setCustomerLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Customer Notes or Preferences (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Prefers silk dresses, size 12, VIP buyer"
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
                />
              </div>
            </div>
          )}

          {/* STEP 4: RECORD FIRST SALE */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Record Your First Sale</h4>
                <p className="text-xs text-slate-500">
                  Simulate or record an actual checkout for your product to activate your live analytics.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Item:</span>
                  <span className="font-bold text-slate-900">{productName || 'Sample Store Item'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer:</span>
                  <span className="font-bold text-slate-900">{customerName || 'Walk-in Customer'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Unit Price:</span>
                  <span className="font-bold text-slate-900">{currencySymbol}{Number(productPrice || 25000).toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={saleQuantity}
                    onChange={(e) => setSaleQuantity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Payment Method
                  </label>
                  <select
                    value={salePaymentMethod}
                    onChange={(e) => setSalePaymentMethod(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none bg-white"
                  >
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="pos">POS Terminal</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-900 flex justify-between items-center">
                <span className="font-medium">Total Checkout Receipt:</span>
                <span className="text-sm font-black">
                  {currencySymbol}{(Number(productPrice || 25000) * (Number(saleQuantity) || 1)).toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-4 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep((s) => (s - 1) as any)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <button
              onClick={onSkip}
              className="text-xs text-slate-500 hover:text-slate-800 transition"
            >
              Set up later
            </button>
          )}

          {step < 4 ? (
            <button
              onClick={() => setStep((s) => (s + 1) as any)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition active:scale-95"
            >
              <span>Continue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500 transition active:scale-95"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Complete Onboarding</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
