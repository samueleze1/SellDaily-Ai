import React, { useState } from 'react';
import {
  Users,
  BarChart3,
  CreditCard,
  Settings,
} from 'lucide-react';
import {
  BusinessProfile,
  BusinessAnalytics,
  Customer,
  Product,
  Sale,
  SubscriptionPlanId
} from '../types';
import { CustomersView } from './CustomersView';
import { FinancialAnalyticsView } from './FinancialAnalyticsView';
import { SubscriptionView } from './SubscriptionView';
import { BusinessSettingsView } from './BusinessSettingsView';

interface BusinessHubViewProps {
  business: BusinessProfile;
  analytics: BusinessAnalytics;
  customers: Customer[];
  products: Product[];
  sales: Sale[];
  initialSubTab?: 'customers' | 'analytics' | 'subscription' | 'settings';
  onAddCustomer: (customer: any) => Promise<void>;
  onUpdateCustomer: (id: string, customer: Partial<Customer>) => Promise<void>;
  onDeleteCustomer: (id: string) => Promise<void>;
  onTriggerAIFollowUp: (customer: Customer) => void;
  onOpenProfile: () => void;
  onUpdateBusiness: (updated: Partial<BusinessProfile>) => void;
  onNavigateToDashboard?: () => void;
  onOpenRecordSale?: () => void;
  onLogout?: () => void;
  onResetAllData?: () => void;
  onDeleteAccount?: () => void;
  userToken?: string;
}

export const BusinessHubView: React.FC<BusinessHubViewProps> = ({
  business,
  analytics,
  customers,
  products,
  sales,
  initialSubTab = 'customers',
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
  onTriggerAIFollowUp,
  onOpenProfile,
  onUpdateBusiness,
  onNavigateToDashboard,
  onOpenRecordSale,
  onLogout,
  onResetAllData,
  onDeleteAccount,
  userToken,
}) => {
  const [subTab, setSubTab] = useState<'customers' | 'analytics' | 'subscription' | 'settings'>(initialSubTab);

  const handleUpdatePlan = (newPlan: SubscriptionPlanId) => {
    onUpdateBusiness({ plan: newPlan });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Sub-Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Business Administration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage your customer database, live financial analytics, subscription plans, and store settings
          </p>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {[
          { id: 'customers', label: 'Customers Directory', icon: Users },
          { id: 'analytics', label: 'Financial Analytics', icon: BarChart3 },
          { id: 'subscription', label: 'Subscription & Billing', icon: CreditCard },
          { id: 'settings', label: 'Business Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = subTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as any)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap transition active:scale-95 ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. CUSTOMERS SUB-TAB */}
      {subTab === 'customers' && (
        <CustomersView
          customers={customers}
          business={business}
          sales={sales}
          onAddCustomer={onAddCustomer}
          onUpdateCustomer={onUpdateCustomer}
          onDeleteCustomer={onDeleteCustomer}
          onTriggerAIFollowUp={onTriggerAIFollowUp}
        />
      )}

      {/* 2. LIVE FINANCIAL ANALYTICS SUB-TAB */}
      {subTab === 'analytics' && (
        <FinancialAnalyticsView
          business={business}
          sales={sales}
          products={products}
          onBackToDashboard={onNavigateToDashboard || (() => setSubTab('customers'))}
          onOpenRecordSale={onOpenRecordSale || (() => {})}
          userToken={userToken}
        />
      )}

      {/* 3. SUBSCRIPTION & BILLING */}
      {subTab === 'subscription' && (
        <SubscriptionView
          business={business}
          onUpdatePlan={handleUpdatePlan}
        />
      )}

      {/* 4. SETTINGS & PROFILE */}
      {subTab === 'settings' && (
        <BusinessSettingsView
          business={business}
          products={products}
          customers={customers}
          sales={sales}
          analytics={analytics}
          onUpdateBusiness={onUpdateBusiness}
          onLogout={onLogout}
          onResetAllData={onResetAllData}
          onDeleteAccount={onDeleteAccount}
        />
      )}
    </div>
  );
};
