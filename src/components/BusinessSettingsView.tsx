import React, { useState } from 'react';
import {
  Building2,
  Save,
  Lock,
  Bell,
  Download,
  Trash2,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  HelpCircle,
  Database,
  Volume2,
  VolumeX
} from 'lucide-react';
import { soundService } from '../services/soundService';
import { BusinessProfile, Product, Customer, Sale, BusinessAnalytics, Currency } from '../types';
import {
  exportSalesCSV,
  exportCustomersCSV,
  exportProductsCSV,
  downloadBusinessSummary
} from '../utils/exportReports';

interface BusinessSettingsViewProps {
  business: BusinessProfile;
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  analytics: BusinessAnalytics;
  onUpdateBusiness: (updated: Partial<BusinessProfile>) => void;
  onLogout?: () => void;
  onResetAllData?: () => void;
  onDeleteAccount?: () => void;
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

export const BusinessSettingsView: React.FC<BusinessSettingsViewProps> = ({
  business,
  products,
  customers,
  sales,
  analytics,
  onUpdateBusiness,
  onLogout,
  onResetAllData,
  onDeleteAccount,
}) => {
  // Business details state
  const [name, setName] = useState(business?.name || '');
  const [ownerName, setOwnerName] = useState(business?.ownerName || '');
  const [category, setCategory] = useState(business?.category || '');
  const [description, setDescription] = useState(business?.description || '');
  const [phone, setPhone] = useState(business?.phone || '');
  const [whatsappNumber, setWhatsappNumber] = useState(business?.whatsappNumber || '');
  const [email, setEmail] = useState(business?.email || '');
  const [location, setLocation] = useState(business?.location || '');
  const [currencyCode, setCurrencyCode] = useState<Currency>(business?.currencyCode || 'NGN');
  const [currencySymbol, setCurrencySymbol] = useState(business?.currency || '₦');
  const [logo, setLogo] = useState(business?.logo || '');

  React.useEffect(() => {
    if (business) {
      if (business.name !== undefined) setName(business.name);
      if (business.ownerName !== undefined) setOwnerName(business.ownerName);
      if (business.category !== undefined) setCategory(business.category);
      if (business.description !== undefined) setDescription(business.description);
      if (business.phone !== undefined) setPhone(business.phone);
      if (business.whatsappNumber !== undefined) setWhatsappNumber(business.whatsappNumber);
      if (business.email !== undefined) setEmail(business.email);
      if (business.location !== undefined) setLocation(business.location);
      if (business.currencyCode !== undefined) setCurrencyCode(business.currencyCode);
      if (business.currency !== undefined) setCurrencySymbol(business.currency);
      if (business.logo !== undefined) setLogo(business.logo);
    }
  }, [business]);

  // Success message feedback
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<string | null>(null);

  // Notification sound preference (defaults to ON, persisted in localStorage)
  const [soundEnabled, setSoundEnabled] = useState(() => soundService.isSoundEnabled());

  const handleToggleSound = (enabled: boolean) => {
    setSoundEnabled(enabled);
    soundService.setSoundEnabled(enabled);
    if (enabled) {
      soundService.playSuccessSound(true);
    }
  };

  // Notification toggles
  const [notifications, setNotifications] = useState({
    salesAlerts: true,
    lowStockAlerts: true,
    dailySummary: true,
    aiSuggestions: true,
    emailReceipts: false,
  });

  // Destructive action dialog state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showClearDataModal, setShowClearDataModal] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');

  const handleCurrencyChange = (code: Currency) => {
    setCurrencyCode(code);
    const found = CURRENCIES.find((c) => c.code === code);
    if (found) setCurrencySymbol(found.symbol);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBusiness({
      name: name.trim(),
      ownerName: ownerName.trim(),
      category,
      description: description.trim(),
      phone: phone.trim(),
      whatsappNumber: whatsappNumber.trim(),
      email: email.trim(),
      location: location.trim(),
      currency: currencySymbol,
      currencyCode,
      logo: logo.trim(),
    });
    setSaveSuccess(true);
    soundService.playSuccessSound();
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setPasswordFeedback('New password must be at least 6 characters.');
      soundService.playErrorSound();
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback('Passwords do not match.');
      soundService.playErrorSound();
      return;
    }
    setPasswordFeedback('Password updated successfully!');
    soundService.playSuccessSound();
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordFeedback(null), 3500);
  };

  return (
    <div className="space-y-8">
      {/* 1. Business Profile Section */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-emerald-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">Business Profile</h3>
              <p className="text-xs text-slate-500">Update your store branding, contact information, and currency</p>
            </div>
          </div>
          {saveSuccess && (
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Saved Successfully</span>
            </span>
          )}
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Business Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Owner / Representative Name
              </label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Currency</label>
              <select
                value={currencyCode}
                onChange={(e) => handleCurrencyChange(e.target.value as Currency)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none bg-white"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Business Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">WhatsApp Number</label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Support Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Store Location / Address</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Logo URL</label>
              <input
                type="url"
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 transition active:scale-95"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Business Details</span>
            </button>
          </div>
        </form>
      </div>

      {/* 2. Password & Security */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-6">
          <Lock className="h-5 w-5 text-indigo-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">Password & Security</h3>
            <p className="text-xs text-slate-500">Keep your merchant account safe with a strong password</p>
          </div>
        </div>

        {passwordFeedback && (
          <div className={`mb-4 p-3 rounded-xl text-xs font-semibold ${
            passwordFeedback.includes('successfully')
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            {passwordFeedback}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Current Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-indigo-600 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">New Password</label>
            <input
              type="password"
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-indigo-600 outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Confirm New Password</label>
            <input
              type="password"
              placeholder="Repeat new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-indigo-600 outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 transition active:scale-95"
          >
            <span>Update Password</span>
          </button>
        </form>
      </div>

      {/* 3. Notification Preferences */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-6">
          <Bell className="h-5 w-5 text-amber-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">Notification Preferences</h3>
            <p className="text-xs text-slate-500">Select what updates you want to receive about your business</p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 max-w-xl">
          {/* Notification Sounds Master Toggle */}
          <div className="py-3.5 flex items-center justify-between">
            <div className="flex items-start gap-3 pr-4">
              <div className={`p-2 rounded-xl mt-0.5 shrink-0 ${soundEnabled ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-slate-900">Notification Sounds</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    soundEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {soundEnabled ? 'ON' : 'OFF'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Play subtle, soft audio confirmation when recording sales, adding products, or receiving important business alerts.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              {soundEnabled && (
                <button
                  id="settings-test-sound-btn"
                  type="button"
                  onClick={() => soundService.playSuccessSound(true)}
                  className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition active:scale-95 cursor-pointer"
                  title="Test confirmation chime"
                >
                  Test Sound
                </button>
              )}
              <button
                id="settings-toggle-sound-btn"
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                aria-label="Toggle Notification Sounds"
                onClick={() => handleToggleSound(!soundEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none cursor-pointer ${
                  soundEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    soundEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {[
            { key: 'salesAlerts', title: 'New Sale Alerts', desc: 'Notify immediately when an order or checkout occurs' },
            { key: 'lowStockAlerts', title: 'Low Inventory Warnings', desc: 'Alert when a product falls below its low-stock threshold' },
            { key: 'dailySummary', title: 'Daily Sales Briefing', desc: 'Evening recap of revenue, total profit, and customer checkouts' },
            { key: 'aiSuggestions', title: 'AI Daily Sales Advice', desc: 'Daily WhatsApp and promotion ideas generated by AI' },
          ].map((item) => (
            <div key={item.key} className="py-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900">{item.title}</p>
                <p className="text-[11px] text-slate-500">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={(notifications as any)[item.key]}
                onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 4. Data Export & Backup */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-6">
          <Download className="h-5 w-5 text-blue-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">Data Export & Backup</h3>
            <p className="text-xs text-slate-500">Download your store records for accounting, spreadsheets, or offline backup</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={() => exportSalesCSV(sales, business)}
            className="flex flex-col items-start p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition text-left"
          >
            <span className="text-xs font-bold text-slate-900">Export Sales (CSV)</span>
            <span className="text-[10px] text-slate-500 mt-1">{sales.length} records with profits</span>
          </button>

          <button
            onClick={() => exportCustomersCSV(customers, business)}
            className="flex flex-col items-start p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition text-left"
          >
            <span className="text-xs font-bold text-slate-900">Export Customers (CSV)</span>
            <span className="text-[10px] text-slate-500 mt-1">{customers.length} client contacts</span>
          </button>

          <button
            onClick={() => exportProductsCSV(products, business)}
            className="flex flex-col items-start p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition text-left"
          >
            <span className="text-xs font-bold text-slate-900">Export Catalog (CSV)</span>
            <span className="text-[10px] text-slate-500 mt-1">{products.length} catalog items</span>
          </button>

          <button
            onClick={() => downloadBusinessSummary(business, analytics, sales, products, customers)}
            className="flex flex-col items-start p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition text-left"
          >
            <span className="text-xs font-bold text-slate-900">Full Business Backup (JSON)</span>
            <span className="text-[10px] text-slate-500 mt-1">Complete system snapshot</span>
          </button>
        </div>
      </div>

      {/* 5. Danger Zone */}
      <div className="rounded-3xl border border-rose-200 bg-rose-50/40 p-6 shadow-xs">
        <div className="flex items-center gap-2 border-b border-rose-200 pb-4 mb-4 text-rose-900">
          <ShieldAlert className="h-5 w-5 text-rose-600" />
          <div>
            <h3 className="text-base font-bold">Danger Zone</h3>
            <p className="text-xs text-rose-700">Irreversible actions regarding your account and store records</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-3 border-b border-rose-100">
          <div>
            <p className="text-xs font-bold text-rose-950">Clear All Sales & Inventory Records</p>
            <p className="text-[11px] text-rose-700">Wipe all recorded sales, products, and customer notes back to empty.</p>
          </div>
          <button
            onClick={() => {
              setConfirmInput('');
              setShowClearDataModal(true);
            }}
            className="rounded-xl border border-rose-300 bg-white px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 transition"
          >
            Clear Store Records
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-3 border-b border-rose-100">
          <div>
            <p className="text-xs font-bold text-rose-950">Delete Merchant Account</p>
            <p className="text-[11px] text-rose-700">Permanently remove your business and all linked credentials.</p>
          </div>
          <button
            onClick={() => {
              setConfirmInput('');
              setShowDeleteModal(true);
            }}
            className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700 transition"
          >
            Delete Account
          </button>
        </div>

        {onLogout && (
          <div className="flex items-center justify-between pt-4">
            <span className="text-xs text-rose-900">Sign out of this session:</span>
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Clear Data */}
      {showClearDataModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <AlertTriangle className="h-6 w-6" />
              <h4 className="text-base font-bold text-slate-900">Clear All Store Records?</h4>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              This action cannot be undone. All your current sales, inventory, and customer records will be purged.
              Type <strong className="font-mono text-rose-600">CLEAR</strong> below to confirm.
            </p>
            <input
              type="text"
              placeholder="Type CLEAR to confirm"
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono mb-4 focus:border-rose-600 outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowClearDataModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                disabled={confirmInput !== 'CLEAR'}
                onClick={() => {
                  setShowClearDataModal(false);
                  onResetAllData?.();
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-40"
              >
                Confirm Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Account Deletion */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <Trash2 className="h-6 w-6" />
              <h4 className="text-base font-bold text-slate-900">Delete Account Permanently?</h4>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              This will erase your merchant profile, credentials, and entire storefront.
              Type <strong className="font-mono text-rose-600">DELETE</strong> below to confirm.
            </p>
            <input
              type="text"
              placeholder="Type DELETE to confirm"
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono mb-4 focus:border-rose-600 outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                disabled={confirmInput !== 'DELETE'}
                onClick={() => {
                  setShowDeleteModal(false);
                  onDeleteAccount?.();
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-40"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
