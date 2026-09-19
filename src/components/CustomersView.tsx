import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  Trash2,
  Edit2,
  Calendar,
  ShoppingBag,
  Eye,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Customer, BusinessProfile, Sale } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { CustomerDetailsModal } from './CustomerDetailsModal';

interface CustomersViewProps {
  customers: Customer[];
  business: BusinessProfile;
  sales?: Sale[];
  initialFilter?: 'all' | 'follow_up';
  onAddCustomer: (customer: any) => Promise<void>;
  onUpdateCustomer: (id: string, customer: Partial<Customer>) => Promise<void>;
  onDeleteCustomer: (id: string) => Promise<void>;
  onTriggerAIFollowUp: (customer: Customer) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  business,
  sales = [],
  initialFilter = 'all',
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
  onTriggerAIFollowUp,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'follow_up'>(initialFilter);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [selectedCustomerForDetails, setSelectedCustomerForDetails] = useState<Customer | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [needsFollowUp, setNeedsFollowUp] = useState(false);

  const filteredCustomers = customers.filter((c) => {
    if (!c) return false;
    const matchesSearch =
      (c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.phone || '').includes(searchQuery) ||
      (c.location || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter = activeFilter === 'all' || (activeFilter === 'follow_up' && c.needsFollowUp);

    return matchesSearch && matchesFilter;
  });

  const handleOpenAdd = () => {
    setEditingCustomerId(null);
    setFormError(null);
    setName('');
    setPhone('');
    setEmail('');
    setLocation('Port Harcourt');
    setNotes('');
    setNeedsFollowUp(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Customer) => {
    setEditingCustomerId(c.id);
    setFormError(null);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email || '');
    setLocation(c.location);
    setNotes(c.notes || '');
    setNeedsFollowUp(!!c.needsFollowUp);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Customer name is required.');
      return;
    }
    if (!phone.trim()) {
      setFormError('Customer phone number is required.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        location: location.trim(),
        notes: notes.trim(),
        needsFollowUp,
      };

      if (editingCustomerId) {
        await onUpdateCustomer(editingCustomerId, payload);
      } else {
        await onAddCustomer(payload);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save customer.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!customerToDelete) return;
    setIsDeleting(true);
    try {
      await onDeleteCustomer(customerToDelete.id);
      setCustomerToDelete(null);
    } catch (err) {
      console.error('Failed to delete customer', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleFollowUp = async (id: string, currentStatus: boolean) => {
    await onUpdateCustomer(id, { needsFollowUp: !currentStatus });
    if (selectedCustomerForDetails && selectedCustomerForDetails.id === id) {
      setSelectedCustomerForDetails({
        ...selectedCustomerForDetails,
        needsFollowUp: !currentStatus,
      });
    }
  };

  const handleDirectWhatsApp = (c: Customer) => {
    let cleanPhone = (c.phone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '234' + cleanPhone.substring(1);
    }
    const text = encodeURIComponent(
      `Hello ${c.name}! 👋 Greeting from ${business.name}. We hope you are having a wonderful day!`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Customer Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage repeat buyers, purchase histories, and automated WhatsApp follow-ups
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-95 transition"
        >
          <Plus className="h-4 w-4" />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search customers by name, phone number, or state/city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-xs sm:text-sm focus:border-emerald-600 focus:bg-white focus:ring-1 focus:ring-emerald-600 outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveFilter('all')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              activeFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Customers ({customers.length})
          </button>
          <button
            onClick={() => setActiveFilter('follow_up')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition flex items-center gap-1.5 ${
              activeFilter === 'follow_up'
                ? 'bg-amber-500 text-white'
                : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            <span>Needs Follow-up</span>
            <span className="rounded-full bg-amber-200/60 px-1.5 py-0.2 text-[10px] font-bold">
              {customers.filter((c) => c.needsFollowUp).length}
            </span>
          </button>
        </div>
      </div>

      {/* Customer List */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredCustomers.map((c) => (
          <div
            key={c.id}
            className={`rounded-2xl border bg-white p-5 shadow-xs flex flex-col justify-between transition hover:shadow-md ${
              c.needsFollowUp ? 'border-amber-300 ring-1 ring-amber-200/50' : 'border-slate-200'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white font-extrabold text-sm">
                    {c.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                      <span>{c.name}</span>
                    </h3>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      <span className="truncate max-w-[140px]">{c.location}</span>
                    </div>
                  </div>
                </div>

                {c.needsFollowUp && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 animate-pulse">
                    Nudge
                  </span>
                )}
              </div>

              {/* Stats Bar */}
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Purchases</span>
                  <span className="font-extrabold text-slate-900">
                    {business.currency}{c.totalPurchases.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Orders Count</span>
                  <span className="font-extrabold text-slate-900">
                    {c.orderCount} orders
                  </span>
                </div>
              </div>

              {/* Notes */}
              {c.notes && (
                <p className="mt-3 text-xs text-slate-600 bg-slate-50/50 rounded-lg p-2.5 border border-slate-100 italic">
                  "{c.notes}"
                </p>
              )}

              <div className="mt-3 flex items-center gap-1 text-[11px] text-slate-400">
                <Clock className="h-3 w-3" />
                <span>
                  Last bought: {new Date(c.lastPurchaseDate).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-4 border-t border-slate-100 pt-3 flex items-center justify-between gap-2">
              <button
                onClick={() => onTriggerAIFollowUp(c)}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition"
                title="Generate AI re-engagement message"
              >
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>AI Follow-Up</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelectedCustomerForDetails(c)}
                  className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                  title="View full history and details"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>

                <button
                  onClick={() => handleDirectWhatsApp(c)}
                  className="flex items-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition"
                  title="Direct WhatsApp chat"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Chat</span>
                </button>

                <button
                  onClick={() => handleOpenEdit(c)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                  title="Edit details"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>

                <button
                  onClick={() => setCustomerToDelete(c)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  title="Delete customer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Customer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
              <h3 className="font-bold text-slate-900 text-base">
                {editingCustomerId ? 'Edit Customer' : 'Add New Customer'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chidi Nnamdi"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1">
                  WhatsApp / Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +234 803 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1">
                  Delivery Location / State *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GRA Phase 2, Port Harcourt"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  placeholder="name@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1">
                  Customer Notes & Preferences
                </label>
                <textarea
                  rows={2}
                  placeholder="Shoe size, favorite colors, preferred logistics carrier..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="followUpCheck"
                  checked={needsFollowUp}
                  onChange={(e) => setNeedsFollowUp(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="followUpCheck" className="text-xs font-semibold text-slate-700">
                  Mark as needing follow-up / re-engagement
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editingCustomerId ? 'Save Changes' : 'Add Customer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Details Modal */}
      <CustomerDetailsModal
        isOpen={!!selectedCustomerForDetails}
        onClose={() => setSelectedCustomerForDetails(null)}
        customer={selectedCustomerForDetails}
        sales={sales}
        currency={business?.currency || '₦'}
        onEditCustomer={handleOpenEdit}
        onDeleteCustomer={(cust) => setCustomerToDelete(cust)}
        onTriggerAIFollowUp={onTriggerAIFollowUp}
        onGenerateAIFollowUp={onTriggerAIFollowUp}
        onToggleFollowUp={handleToggleFollowUp}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={!!customerToDelete}
        title="Delete Customer"
        itemName={customerToDelete?.name}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setCustomerToDelete(null)}
      />
    </div>
  );
};
