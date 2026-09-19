import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  Package,
  Sparkles,
  Building2,
  TrendingUp,
  LogIn
} from 'lucide-react';
import {
  BusinessProfile,
  Product,
  Sale,
  Customer,
  BusinessAnalytics,
  BusinessNotification,
  DailySalesIdea
} from './types';
import { api } from './services/api';
import {
  auth,
  testConnection,
  loginWithGoogle,
  logoutUser,
  onAuthStateChanged,
  User
} from './services/firebase';
import { firestoreSync } from './services/firestoreSync';
import { soundService } from './services/soundService';
import {
  initialBusinessProfile,
  initialNotifications,
  sampleSalesIdeas
} from './data/mockData';
import {
  demoService,
  demoBusinessProfile,
  demoProducts,
  demoSales,
  demoCustomers,
  demoAnalytics
} from './services/demoMode';
import { computeAnalytics, emptyAnalytics } from './utils/analytics';

// Subcomponents
import { Navbar } from './components/Navbar';
import { BottomNav, ActiveTab } from './components/BottomNav';
import { DashboardView } from './components/DashboardView';
import { SalesView } from './components/SalesView';
import { ProductsView } from './components/ProductsView';
import { AIAssistantView } from './components/AIAssistantView';
import { BusinessHubView } from './components/BusinessHubView';
import { FinancialAnalyticsView } from './components/FinancialAnalyticsView';
import { DemoBanner } from './components/DemoBanner';
import { OnboardingModal } from './components/OnboardingModal';
import { RecordSaleModal } from './components/RecordSaleModal';
import { WhatsAppReceiptModal } from './components/WhatsAppReceiptModal';
import { MiniStorefrontModal } from './components/MiniStorefrontModal';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { BusinessProfileModal } from './components/BusinessProfileModal';
import { AuthModal } from './components/AuthModal';

export default function App() {
  // Core Application Data State
  const [business, setBusiness] = useState<BusinessProfile>(() =>
    demoService.isDemoMode() ? demoBusinessProfile : initialBusinessProfile
  );
  const [products, setProducts] = useState<Product[]>(() =>
    demoService.isDemoMode() ? demoProducts : []
  );
  const [sales, setSales] = useState<Sale[]>(() =>
    demoService.isDemoMode() ? demoSales : []
  );
  const [customers, setCustomers] = useState<Customer[]>(() =>
    demoService.isDemoMode() ? demoCustomers : []
  );
  const [analytics, setAnalytics] = useState<BusinessAnalytics>(() =>
    demoService.isDemoMode() ? demoAnalytics : emptyAnalytics
  );
  const [notifications, setNotifications] = useState<BusinessNotification[]>(initialNotifications);
  const [dailySalesIdea, setDailySalesIdea] = useState<DailySalesIdea | null>(sampleSalesIdeas[0]);

  // Demo Mode & Onboarding State
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => demoService.isDemoMode());
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  // Navigation State
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [aiTool, setAiTool] = useState<'reply' | 'advert' | 'status' | 'analyze' | 'idea' | 'followup'>('reply');
  const [prefilledCustomer, setPrefilledCustomer] = useState<Customer | null>(null);
  const [productsFilter, setProductsFilter] = useState<'all' | 'low_stock' | 'out_of_stock'>('all');
  const [businessSubTab, setBusinessSubTab] = useState<'customers' | 'analytics' | 'subscription' | 'settings'>('customers');

  // Firebase Auth & Cloud Sync State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Modal Visibility State
  const [isRecordSaleOpen, setIsRecordSaleOpen] = useState(false);
  const [isStorefrontOpen, setIsStorefrontOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [selectedSaleForReceipt, setSelectedSaleForReceipt] = useState<Sale | null>(null);

  // Synchronize analytics from active user data
  useEffect(() => {
    if (isDemoMode) {
      setAnalytics(demoAnalytics);
      return;
    }
    const computed = computeAnalytics(sales, products, customers);
    setAnalytics(computed);
  }, [sales, products, customers, isDemoMode]);

  // Firebase Auth & Firestore Sync Listeners
  useEffect(() => {
    testConnection();

    let unsubProfile: (() => void) | null = null;
    let unsubProducts: (() => void) | null = null;
    let unsubSales: (() => void) | null = null;
    let unsubCustomers: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      // Clean up previous listeners
      if (unsubProfile) { unsubProfile(); unsubProfile = null; }
      if (unsubProducts) { unsubProducts(); unsubProducts = null; }
      if (unsubSales) { unsubSales(); unsubSales = null; }
      if (unsubCustomers) { unsubCustomers(); unsubCustomers = null; }

      setCurrentUser(user);

      if (user) {
        setIsSyncing(true);
        try {
          // If in demo mode, disable demo mode upon real user authentication
          if (demoService.isDemoMode()) {
            demoService.disableDemoMode();
            setIsDemoMode(false);
          }

          // 1. Fetch user's profile document from Firestore
          let cloudProfile: BusinessProfile | null = null;
          try {
            cloudProfile = await firestoreSync.getUserProfile(user.uid);
          } catch (e) {
            console.warn('[App] Could not fetch profile from Firestore:', e);
          }

          if (cloudProfile && cloudProfile.ownerName) {
            setBusiness(cloudProfile);
          } else {
            // First time this user signs in: establish their default profile from Firebase credentials
            const safeEmail = user.email || '';
            const safeName = user.displayName || (safeEmail ? safeEmail.split('@')[0] : 'Merchant');
            const defaultUserStore: BusinessProfile = {
              id: user.uid,
              ownerId: user.uid,
              name: `${safeName}'s Store`,
              ownerName: safeName,
              category: 'General Retail',
              description: 'Manage sales, inventory, and WhatsApp receipts with SellDaily AI.',
              phone: '',
              whatsappNumber: '',
              email: safeEmail,
              location: 'Lagos, Nigeria',
              currency: '₦',
              currencyCode: 'NGN',
              logo: user.photoURL || 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=300&auto=format&fit=crop&q=80',
              instagramHandle: `@${safeName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
              facebookPage: `${safeName}'s Store`,
              storeSlug: `store-${user.uid.slice(0, 8)}`,
              createdAt: new Date().toISOString(),
            };
            try {
              await firestoreSync.saveUserProfile(user.uid, defaultUserStore);
            } catch (err) {
              console.warn('[App] Could not save initial profile to Firestore:', err);
            }
            setBusiness(defaultUserStore);
          }

          // 2. Real-time subscription to this user's profile
          unsubProfile = firestoreSync.subscribeUserProfile(user.uid, (p) => {
            if (p && p.ownerName) {
              setBusiness(p);
            }
          });

          // 3. Real-time subscription to this user's products
          unsubProducts = firestoreSync.subscribeProducts(user.uid, (cloudProducts) => {
            setProducts(cloudProducts || []);
          });

          // 4. Real-time subscription to this user's sales
          unsubSales = firestoreSync.subscribeSales(user.uid, (cloudSales) => {
            setSales(cloudSales || []);
          });

          // 5. Real-time subscription to this user's customers
          unsubCustomers = firestoreSync.subscribeCustomers(user.uid, (cloudCustomers) => {
            setCustomers(cloudCustomers || []);
          });
        } catch (e) {
          console.warn('[App] Firestore sync error:', e);
        } finally {
          setIsSyncing(false);
        }
      } else {
        // User is not signed in
        setIsSyncing(false);
        if (!demoService.isDemoMode()) {
          setBusiness(initialBusinessProfile);
          setProducts([]);
          setSales([]);
          setCustomers([]);
        }
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubProfile) unsubProfile();
      if (unsubProducts) unsubProducts();
      if (unsubSales) unsubSales();
      if (unsubCustomers) unsubCustomers();
    };
  }, []);

  // Initial Notifications & Ideas Fetch
  useEffect(() => {
    const fetchGeneralData = async () => {
      try {
        const [n, idea] = await Promise.all([
          api.getNotifications(),
          api.getDailySalesIdea(),
        ]);
        if (n && n.length > 0) setNotifications(n);
        if (idea) setDailySalesIdea(idea);
      } catch (err) {
        console.warn('Using fallback notifications/idea:', err);
      }
    };
    fetchGeneralData();
  }, []);

  // Demo Mode Handlers
  const handleToggleDemo = () => {
    if (isDemoMode) {
      handleClearDemo();
    } else {
      handleLoadDemo();
    }
  };

  const handleLoadDemo = () => {
    demoService.backupCurrentData({
      business,
      products,
      sales,
      customers,
      analytics,
    });
    demoService.enableDemoMode();
    setIsDemoMode(true);
    setBusiness(demoBusinessProfile);
    setProducts(demoProducts);
    setSales(demoSales);
    setCustomers(demoCustomers);
    setAnalytics(demoAnalytics);
  };

  const handleResetDemo = () => {
    demoService.resetDemoData();
    setBusiness(demoBusinessProfile);
    setProducts(demoProducts);
    setSales(demoSales);
    setCustomers(demoCustomers);
    setAnalytics(demoAnalytics);
  };

  const handleClearDemo = () => {
    const backup = demoService.restoreRealData();
    demoService.disableDemoMode();
    setIsDemoMode(false);
    if (backup) {
      if (backup.business) setBusiness(backup.business);
      if (backup.products) setProducts(backup.products);
      if (backup.sales) setSales(backup.sales);
      if (backup.customers) setCustomers(backup.customers);
      if (backup.analytics) setAnalytics(backup.analytics);
    }
  };

  // Reset all data for clean testing
  const handleResetAllData = () => {
    setProducts([]);
    setSales([]);
    setCustomers([]);
    setAnalytics({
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
    });
  };

  const handleDeleteAccount = async () => {
    await handleLogout();
    handleResetAllData();
    localStorage.clear();
  };

  // Onboarding Complete Handler
  const handleCompleteOnboarding = async (data: any) => {
    const bizUpdates = data.businessUpdates || data.business || {};
    const updatedBusiness = { ...business, ...bizUpdates };
    await handleUpdateBusiness(updatedBusiness);

    const initialProduct = data.initialProduct || data.product;
    if (initialProduct) {
      await handleAddProduct(initialProduct);
    }
    const initialCustomer = data.initialCustomer || data.customer;
    if (initialCustomer) {
      await handleAddCustomer(initialCustomer);
    }
    const initialSale = data.initialSale || data.sale;
    if (initialSale) {
      await handleSaveSale(initialSale);
    }
    localStorage.setItem('selldaily_onboarding_completed', 'true');
    setIsOnboardingOpen(false);
  };

  // Authentication Handlers
  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      setCurrentUser(null);
      setBusiness(initialBusinessProfile);
      setProducts([]);
      setSales([]);
      setCustomers([]);
      soundService.playSuccessSound();
      setActiveTab('dashboard');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // Handlers for Sale Recording
  const handleSaveSale = async (saleData: any) => {
    try {
      const newSale = await api.createSale(saleData);
      setSales((prev) => [newSale, ...prev]);

      // Soft professional confirmation chime on successful sale
      soundService.playSuccessSound();

      if (currentUser?.uid && auth.currentUser) {
        firestoreSync.addSale(currentUser.uid, newSale).catch((err) => {
          console.warn('Cloud sync error for sale:', err);
        });
      }

      if (newSale.items) {
        setProducts((prev) =>
          prev.map((prod) => {
            const matchedItem = newSale.items?.find((it) => it.productId === prod.id);
            if (matchedItem) {
              const nextStock = Math.max(0, prod.stock - matchedItem.quantity);

              // If stock became low or exhausted, create alert notification and play notification tone
              if (nextStock <= prod.lowStockThreshold) {
                const notifId = `low_stock_${prod.id}_${Date.now()}`;
                const notif: BusinessNotification = {
                  id: notifId,
                  title: `Low Stock: ${prod.name}`,
                  message: `${prod.name} has reached ${nextStock} unit(s) remaining. Restock recommended.`,
                  type: 'low_stock',
                  read: false,
                  createdAt: new Date().toISOString(),
                  actionUrl: 'products',
                };
                setNotifications((nPrev) => [notif, ...nPrev]);
                soundService.playNotificationSound(notifId);
              }

              return {
                ...prod,
                stock: nextStock,
                status: nextStock === 0 ? 'out_of_stock' : nextStock <= prod.lowStockThreshold ? 'low_stock' : 'in_stock',
              };
            }
            return prod;
          })
        );
      }

      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id === newSale.customerId || c.name === newSale.customerName) {
            return {
              ...c,
              totalPurchases: c.totalPurchases + newSale.sellingPrice,
              orderCount: c.orderCount + 1,
              lastPurchaseDate: new Date().toISOString(),
              needsFollowUp: false,
            };
          }
          return c;
        })
      );

      const updatedAnalytics = await api.getAnalytics();
      setAnalytics(updatedAnalytics);
      setSelectedSaleForReceipt(newSale);
      return newSale;
    } catch (err) {
      soundService.playErrorSound();
      throw err;
    }
  };

  const handleUpdateSale = async (id: string, updates: Partial<Sale>) => {
    try {
      const updated = await api.updateSale(id, updates);
      setSales((prev) => prev.map((s) => (s.id === id ? updated : s)));
      soundService.playSuccessSound();
      if (currentUser?.uid && auth.currentUser) {
        firestoreSync.updateSale(id, updates).catch((err) => {
          console.warn('Cloud sync error for sale update:', err);
        });
      }
      const updatedAnalytics = await api.getAnalytics();
      setAnalytics(updatedAnalytics);
    } catch (err) {
      soundService.playErrorSound();
      throw err;
    }
  };

  const handleDeleteSale = async (id: string) => {
    try {
      await api.deleteSale(id);
      setSales((prev) => prev.filter((s) => s.id !== id));
      if (currentUser?.uid && auth.currentUser) {
        firestoreSync.deleteSale(id).catch((err) => {
          console.warn('Cloud sync error for sale delete:', err);
        });
      }
      const updatedAnalytics = await api.getAnalytics();
      setAnalytics(updatedAnalytics);
    } catch (err) {
      soundService.playErrorSound();
      throw err;
    }
  };

  // Handlers for Products
  const handleAddProduct = async (prodData: any) => {
    try {
      const newProd = await api.createProduct(prodData);
      setProducts((prev) => [newProd, ...prev]);
      soundService.playSuccessSound();
      if (currentUser?.uid && auth.currentUser) {
        firestoreSync.addProduct(currentUser.uid, newProd).catch((err) => {
          console.warn('Cloud sync error for product:', err);
        });
      }
    } catch (err) {
      soundService.playErrorSound();
      throw err;
    }
  };

  const handleUpdateProduct = async (id: string, updates: Partial<Product>) => {
    try {
      const updated = await api.updateProduct(id, updates);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      soundService.playSuccessSound();
      if (currentUser?.uid && auth.currentUser) {
        firestoreSync.updateProduct(id, updates).catch((err) => {
          console.warn('Cloud sync error for product update:', err);
        });
      }
    } catch (err) {
      soundService.playErrorSound();
      throw err;
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await api.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      if (currentUser?.uid && auth.currentUser) {
        firestoreSync.deleteProduct(id).catch((err) => {
          console.warn('Cloud sync delete error for product:', err);
        });
      }
    } catch (err) {
      soundService.playErrorSound();
      throw err;
    }
  };

  // Handlers for Customers
  const handleAddCustomer = async (custData: any) => {
    try {
      const newCust = await api.createCustomer(custData);
      setCustomers((prev) => [newCust, ...prev]);
      soundService.playSuccessSound();
      if (currentUser?.uid && auth.currentUser) {
        firestoreSync.addCustomer(currentUser.uid, custData).catch((err) => {
          console.warn('Cloud sync error for customer:', err);
        });
      }
    } catch (err) {
      soundService.playErrorSound();
      throw err;
    }
  };

  const handleUpdateCustomer = async (id: string, updates: Partial<Customer>) => {
    try {
      const updated = await api.updateCustomer(id, updates);
      setCustomers((prev) => prev.map((c) => (c.id === id ? updated : c)));

      // Subtle tone based on action
      if (updates.needsFollowUp === true) {
        soundService.playNotificationSound(`followup_${id}`);
      } else {
        soundService.playSuccessSound();
      }

      if (currentUser?.uid && auth.currentUser) {
        firestoreSync.updateCustomer(id, updates).catch((err) => {
          console.warn('Cloud sync error for customer update:', err);
        });
      }
    } catch (err) {
      soundService.playErrorSound();
      throw err;
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    try {
      await api.deleteCustomer(id);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
      if (currentUser?.uid && auth.currentUser) {
        firestoreSync.deleteCustomer(id).catch((err) => {
          console.warn('Cloud sync delete error for customer:', err);
        });
      }
    } catch (err) {
      soundService.playErrorSound();
      throw err;
    }
  };

  const handleTriggerAIFollowUp = (cust: Customer) => {
    setPrefilledCustomer(cust);
    setAiTool('followup');
    setActiveTab('ai');
  };

  // Handlers for Business Settings
  const handleUpdateBusiness = async (updates: Partial<BusinessProfile>) => {
    try {
      if (currentUser?.uid) {
        await firestoreSync.saveUserProfile(currentUser.uid, updates);
      }
      setBusiness((prev) => ({ ...prev, ...updates }));
      soundService.playSuccessSound();
      try {
        await api.updateBusiness(updates);
      } catch {
        // Backend optional
      }
    } catch (err) {
      soundService.playErrorSound();
      throw err;
    }
  };

  const handleRefreshSalesIdea = async () => {
    const newIdea = await api.getDailySalesIdea();
    setDailySalesIdea(newIdea);
  };

  const handleMarkNotificationRead = async (id: string) => {
    await api.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Navigation Bar */}
      <Navbar
        business={business}
        unreadCount={unreadNotificationsCount}
        user={currentUser}
        isDemoMode={isDemoMode}
        onLogin={() => {
          setAuthModalMode('login');
          setIsAuthModalOpen(true);
        }}
        onLogout={handleLogout}
        onOpenRecordSale={() => setIsRecordSaleOpen(true)}
        onOpenStorefront={() => setIsStorefrontOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onNavigateAI={() => {
          setAiTool('reply');
          setActiveTab('ai');
        }}
        onToggleDemo={handleToggleDemo}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
      />

      {/* Interactive Demo Mode Banner */}
      {isDemoMode && (
        <DemoBanner
          onResetDemo={handleResetDemo}
          onClearDemo={handleClearDemo}
        />
      )}

      {/* Firebase Cloud Sync Status Notification */}
      {!currentUser ? (
        <div className="border-b border-blue-100 bg-blue-50/90 px-4 py-2 text-xs text-blue-900">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
              <span>
                <strong>Firebase Database:</strong> Connected to <code className="rounded bg-blue-100 px-1 py-0.5 font-mono text-[11px] text-blue-800">selldaily-ai</code>. Sign in with Google or email to sync all transactions in real-time.
              </span>
            </div>
            <button
              onClick={() => {
                setAuthModalMode('login');
                setIsAuthModalOpen(true);
              }}
              className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-900 hover:underline cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign in / Register</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="border-b border-emerald-100 bg-emerald-50/90 px-4 py-1.5 text-xs text-emerald-800">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-600" />
              <span>
                <strong>Cloud Synced:</strong> Logged in as <strong>{currentUser.email}</strong> · Real-time Firestore active on <code>selldaily-ai</code>
              </span>
            </div>
            {isSyncing && (
              <span className="text-[11px] text-emerald-600 font-medium animate-pulse">Syncing...</span>
            )}
          </div>
        </div>
      )}

      {/* Desktop View Navigation Tab Bar */}
      <div className="hidden md:block border-b border-slate-200 bg-white shadow-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center gap-1 py-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'sales', label: 'Sales & Receipts', icon: ReceiptText },
              { id: 'products', label: 'Inventory & Catalog', icon: Package },
              { id: 'ai', label: 'SellDaily AI Hub', icon: Sparkles, badge: '✨' },
              { id: 'business', label: 'Business & Customers', icon: Building2 },
              { id: 'analytics', label: 'Financial Analytics', icon: TrendingUp },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as ActiveTab);
                    if (tab.id === 'products') setProductsFilter('all');
                  }}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition active:scale-95 ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="text-[11px] text-amber-400">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            business={business}
            analytics={analytics}
            recentSales={sales}
            products={products}
            customers={customers}
            salesIdea={dailySalesIdea}
            onRefreshSalesIdea={handleRefreshSalesIdea}
            onOpenRecordSale={() => setIsRecordSaleOpen(true)}
            onNavigateToAI={(tool) => {
              if (tool) setAiTool(tool);
              setActiveTab('ai');
            }}
            onNavigateToSales={() => setActiveTab('sales')}
            onNavigateToProducts={(filter) => {
              if (filter) setProductsFilter(filter);
              setActiveTab('products');
            }}
            onNavigateToCustomers={(filter) => {
              setBusinessSubTab('customers');
              setActiveTab('business');
            }}
            onOpenReceipt={(sale) => setSelectedSaleForReceipt(sale)}
            onOpenStorefront={() => setIsStorefrontOpen(true)}
            onNavigateToFinancialAnalytics={() => {
              setBusinessSubTab('analytics');
              setActiveTab('business');
            }}
          />
        )}

        {activeTab === 'sales' && (
          <SalesView
            sales={sales}
            business={business}
            onOpenRecordSale={() => setIsRecordSaleOpen(true)}
            onOpenReceipt={(sale) => setSelectedSaleForReceipt(sale)}
            onUpdateSale={handleUpdateSale}
            onDeleteSale={handleDeleteSale}
          />
        )}

        {activeTab === 'products' && (
          <ProductsView
            products={products}
            business={business}
            initialFilter={productsFilter}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        )}

        {activeTab === 'ai' && (
          <AIAssistantView
            business={business}
            products={products}
            customers={customers}
            initialTool={aiTool}
            prefilledFollowUpCustomer={prefilledCustomer}
          />
        )}

        {activeTab === 'business' && (
          <BusinessHubView
            business={business}
            analytics={analytics}
            customers={customers}
            products={products}
            sales={sales}
            initialSubTab={businessSubTab}
            onAddCustomer={handleAddCustomer}
            onUpdateCustomer={handleUpdateCustomer}
            onDeleteCustomer={handleDeleteCustomer}
            onTriggerAIFollowUp={handleTriggerAIFollowUp}
            onOpenProfile={() => setIsProfileOpen(true)}
            onUpdateBusiness={handleUpdateBusiness}
            onNavigateToDashboard={() => setActiveTab('dashboard')}
            onOpenRecordSale={() => setIsRecordSaleOpen(true)}
            onLogout={handleLogout}
            onResetAllData={handleResetAllData}
            onDeleteAccount={handleDeleteAccount}
          />
        )}

        {activeTab === 'analytics' && (
          <FinancialAnalyticsView
            business={business}
            sales={sales}
            products={products}
            onBackToDashboard={() => setActiveTab('dashboard')}
            onOpenRecordSale={() => setIsRecordSaleOpen(true)}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={(t) => {
          setActiveTab(t);
          if (t === 'products') setProductsFilter('all');
        }}
        pendingAlertsCount={unreadNotificationsCount}
      />

      {/* Onboarding Wizard Modal for First-time / Store Setup */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        business={business}
        onComplete={handleCompleteOnboarding}
        onSkip={() => setIsOnboardingOpen(false)}
      />

      {/* Record Sale Modal */}
      <RecordSaleModal
        isOpen={isRecordSaleOpen}
        onClose={() => setIsRecordSaleOpen(false)}
        products={products}
        customers={customers}
        onSaveSale={handleSaveSale}
        currency={business.currency}
      />

      {/* WhatsApp Sales Receipt Modal */}
      {selectedSaleForReceipt && (
        <WhatsAppReceiptModal
          isOpen={!!selectedSaleForReceipt}
          onClose={() => setSelectedSaleForReceipt(null)}
          sale={selectedSaleForReceipt}
          business={business}
        />
      )}

      {/* Mini Customer Storefront Modal */}
      <MiniStorefrontModal
        isOpen={isStorefrontOpen}
        onClose={() => setIsStorefrontOpen(false)}
        business={business}
        products={products}
      />

      {/* Notifications Drawer */}
      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkNotificationRead}
        onNavigateToTab={(url) => {
          setIsNotificationsOpen(false);
          if (url === '/products?filter=low_stock') {
            setProductsFilter('low_stock');
            setActiveTab('products');
          } else if (url === '/customers?filter=follow_up') {
            setBusinessSubTab('customers');
            setActiveTab('business');
          } else if (url === '/sales?filter=pending') {
            setActiveTab('sales');
          }
        }}
      />

      {/* Business Profile Modal */}
      <BusinessProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        business={business}
        onSave={handleUpdateBusiness}
      />

      {/* Authentication Modal (Google / Email & Password) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onSuccessLogin={(user) => {
          const userWithUid = {
            ...user,
            uid: user.uid || user.id || `user_${Date.now()}`,
            id: user.id || user.uid || `user_${Date.now()}`,
          };
          setCurrentUser(userWithUid as any);
          if (user.businessName || user.name) {
            setBusiness((prev) => ({
              ...prev,
              ownerId: userWithUid.uid || prev.ownerId,
              name: user.businessName || prev.name,
              ownerName: user.name || prev.ownerName,
              category: user.businessCategory || prev.category,
              email: user.email || prev.email,
            }));
          }
          if (authModalMode === 'register') {
            setIsOnboardingOpen(true);
          }
        }}
      />
    </div>
  );
}
