import React from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  Package,
  Sparkles,
  Building2
} from 'lucide-react';

export type ActiveTab = 'dashboard' | 'sales' | 'products' | 'ai' | 'business' | 'analytics';

interface BottomNavProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  pendingAlertsCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  pendingAlertsCount = 0
}) => {
  const tabs = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'sales', label: 'Sales', icon: ReceiptText },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'ai', label: 'AI Tools', icon: Sparkles, badge: '✨' },
    { id: 'business', label: 'Business', icon: Building2 },
  ] as const;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden">
      <div className="grid grid-cols-5 h-16 max-w-md mx-auto px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id as ActiveTab)}
              className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors relative ${
                isActive
                  ? 'text-emerald-600 font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                {tab.id === 'ai' && (
                  <span className="absolute -top-1 -right-2 text-[10px] text-amber-500 animate-pulse">
                    ✨
                  </span>
                )}
                {tab.id === 'business' && pendingAlertsCount > 0 && (
                  <span className="absolute -top-1 -right-2 h-2 w-2 rounded-full bg-emerald-500" />
                )}
              </div>
              <span className="text-[10px] tracking-tight">{tab.label}</span>
              {isActive && (
                <div className="absolute bottom-1 w-6 h-0.5 rounded-full bg-emerald-600" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
