import React from 'react';
import {
  Sparkles,
  PlusCircle,
  Bell,
  Store,
  CloudCheck,
  LogIn,
  LogOut,
  Database
} from 'lucide-react';
import { BusinessProfile } from '../types';
import { User } from '../services/firebase';

interface NavbarProps {
  business: BusinessProfile;
  unreadCount: number;
  user?: User | null;
  isDemoMode?: boolean;
  onLogin?: () => void;
  onLogout?: () => void;
  onOpenRecordSale: () => void;
  onOpenStorefront: () => void;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onNavigateAI: () => void;
  onToggleDemo?: () => void;
  onOpenOnboarding?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  business,
  unreadCount,
  user,
  isDemoMode,
  onLogin,
  onLogout,
  onOpenRecordSale,
  onOpenStorefront,
  onOpenNotifications,
  onOpenProfile,
  onNavigateAI,
  onToggleDemo,
  onOpenOnboarding,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand & Identity */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 shadow-sm">
            <svg
              className="h-6 w-6"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width="64" height="64" rx="16" fill="#0f172a" />
              <path
                d="M44 18H24C19.58 18 16 21.58 16 26C16 30.42 19.58 34 24 34H40C44.42 34 48 37.58 48 42C48 46.42 44.42 50 40 50H18"
                stroke="#ffffff"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M38 12L52 12L52 26"
                stroke="#10b981"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M26 38L52 12"
                stroke="#10b981"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold tracking-tight text-slate-900 text-lg">
                SellDaily<span className="text-emerald-600"> AI</span>
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
                NGN
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 ring-1 ring-blue-600/20" title="Connected to Firebase Firestore selldaily-ai">
                <Database className="h-3 w-3 text-blue-600" />
                <span>selldaily-ai</span>
              </span>
            </div>
            <p className="hidden text-xs text-slate-500 sm:block">
              {business?.name || 'SellDaily Store'} · {(business?.location || 'Lagos').split(',')[0]}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Demo Mode Toggle */}
          {onToggleDemo && (
            <button
              onClick={onToggleDemo}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                isDemoMode
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
              title={isDemoMode ? 'Exit demo mode and restore your real store' : 'Load sample store data for demonstration'}
            >
              <span>{isDemoMode ? '🟡 Demo Active' : '✨ Demo Mode'}</span>
            </button>
          )}

          {/* Mini Storefront Preview Button */}
          <button
            onClick={onOpenStorefront}
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 md:inline-flex"
            title="View customer mini storefront"
          >
            <Store className="h-4 w-4 text-emerald-600" />
            <span>Mini Storefront</span>
          </button>

          {/* AI Shortcut Button */}
          <button
            onClick={onNavigateAI}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 ring-1 ring-indigo-200/50"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span className="hidden sm:inline">AI Selling Hub</span>
            <span className="sm:hidden">AI</span>
          </button>

          {/* Quick Record Sale Button */}
          <button
            onClick={onOpenRecordSale}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Record Sale</span>
          </button>

          {/* Notifications */}
          <button
            onClick={onOpenNotifications}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            aria-label="View notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white ring-2 ring-white">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Firebase Authentication Button / Profile */}
          {user ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1 pl-2">
              <button
                onClick={onOpenProfile}
                className="flex items-center gap-1.5 hover:opacity-80"
                title={`Signed in as ${user.email}`}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="h-6 w-6 rounded-full object-cover ring-1 ring-slate-300"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                    {(user.email?.[0] || 'U').toUpperCase()}
                  </div>
                )}
                <span className="hidden max-w-[100px] truncate text-xs font-semibold text-slate-700 md:inline">
                  {user.displayName?.split(' ')[0] || user.email?.split('@')[0]}
                </span>
              </button>
              {onLogout && (
                <button
                  onClick={onLogout}
                  title="Sign out of Firebase"
                  className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ) : (
            onLogin && (
              <button
                onClick={onLogin}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
                title="Sign in with Google Account"
              >
                <LogIn className="h-3.5 w-3.5 text-blue-600" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
};
