import React from 'react';
import {
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  ShoppingBag,
  Clock,
  Sparkles,
  Edit2,
  Trash2,
  MessageCircle,
  TrendingUp,
  Receipt,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Customer, Sale } from '../types';

interface CustomerDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  sales: Sale[];
  currency: string;
  onEditCustomer?: (customer: Customer) => void;
  onDeleteCustomer?: (customer: Customer) => void;
  onGenerateAIFollowUp?: (customer: Customer) => void;
  onTriggerAIFollowUp?: (customer: Customer) => void;
  onToggleFollowUp: (id: string, currentStatus: boolean) => void;
}

export const CustomerDetailsModal: React.FC<CustomerDetailsModalProps> = ({
  isOpen,
  onClose,
  customer,
  sales,
  currency,
  onEditCustomer,
  onDeleteCustomer,
  onGenerateAIFollowUp,
  onTriggerAIFollowUp,
  onToggleFollowUp,
}) => {
  if (!isOpen || !customer) return null;

  const handleAIFollowUp = onGenerateAIFollowUp || onTriggerAIFollowUp;

  // Filter sales belonging to this customer
  const customerSales = sales.filter(
    (s) =>
      s.customerId === customer.id ||
      (s.customerPhone && customer.phone && s.customerPhone.replace(/\D/g, '') === customer.phone.replace(/\D/g, '')) ||
      (s.customerName && customer.name && s.customerName.toLowerCase() === customer.name.toLowerCase())
  );

  const cleanPhone = (customer.phone || '').replace(/[^0-9]/g, '');
  const formattedPhone = cleanPhone.startsWith('0') ? '234' + cleanPhone.substring(1) : cleanPhone;
  const whatsappUrl = formattedPhone ? `https://wa.me/${formattedPhone}` : '#';

  const averageSpend = customer.orderCount > 0 ? Math.round(customer.totalPurchases / customer.orderCount) : 0;

  return (
    <div
      id="customer-details-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs overflow-y-auto"
    >
      <div
        id="customer-details-modal"
        className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-200 my-6 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-900 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 font-bold text-base">
              {(customer.name || 'C').charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base">{customer.name || 'Customer'}</h3>
                {customer.needsFollowUp ? (
                  <span className="rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold">
                    Follow-up Due
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold">
                    Active
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">{customer.location || 'Lagos, Nigeria'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onEditCustomer && (
              <button
                id="customer-details-edit-top-btn"
                onClick={() => {
                  onClose();
                  onEditCustomer(customer);
                }}
                className="rounded-lg bg-slate-800 p-2 text-slate-300 hover:text-white transition"
                title="Edit Customer"
              >
                <Edit2 className="h-4 w-4" />
              </button>
            )}
            {onDeleteCustomer && (
              <button
                id="customer-details-delete-top-btn"
                onClick={() => {
                  onClose();
                  onDeleteCustomer(customer);
                }}
                className="rounded-lg bg-slate-800 p-2 text-rose-400 hover:bg-rose-900/50 transition"
                title="Delete Customer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              id="customer-details-close-btn"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Total Spend</p>
              <p className="mt-1 text-lg font-black text-slate-900">
                {currency}{customer.totalPurchases.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Orders</p>
              <p className="mt-1 text-lg font-black text-emerald-600">
                {customer.orderCount}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Avg Order</p>
              <p className="mt-1 text-lg font-black text-slate-900">
                {currency}{averageSpend.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Contact Details Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Contact & Delivery Information
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-600" />
                <span className="font-semibold text-slate-800">{customer.phone || 'No phone recorded'}</span>
              </div>
              {customer.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-emerald-600" />
                  <span>{customer.email}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-600" />
                <span>{customer.location || 'Location not specified'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-600" />
                <span>Customer since {new Date(customer.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {customer.notes && (
              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 border border-slate-100">
                <span className="font-bold text-slate-900">Merchant Notes: </span>
                {customer.notes}
              </div>
            )}
          </div>

          {/* Quick Actions Row */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              id="customer-whatsapp-chat-link"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[140px] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 px-4 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-95 transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp</span>
            </a>

            <button
              id="customer-ai-followup-trigger-btn"
              onClick={() => {
                onClose();
                if (handleAIFollowUp) {
                  handleAIFollowUp(customer);
                }
              }}
              className="flex-1 min-w-[140px] flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-3 px-4 text-xs font-bold text-emerald-800 hover:bg-emerald-100 active:scale-95 transition"
            >
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>Generate AI Follow-Up</span>
            </button>

            <button
              id="customer-toggle-followup-btn"
              onClick={() => onToggleFollowUp(customer.id, customer.needsFollowUp)}
              className={`rounded-xl px-4 py-3 text-xs font-bold border transition ${
                customer.needsFollowUp
                  ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {customer.needsFollowUp ? '✓ Mark Follow-Up Done' : 'Flag for Follow-Up'}
            </button>
          </div>

          {/* Customer Order History */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <Receipt className="h-4 w-4 text-slate-500" />
                <span>Purchase History ({customerSales.length})</span>
              </h4>
            </div>

            {customerSales.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-slate-400 text-xs">
                No orders recorded yet for this customer.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {customerSales.map((sale) => (
                  <div
                    key={sale.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 bg-white hover:border-slate-300 transition"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {sale.receiptNumber}
                        </span>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 uppercase">
                          {sale.paymentMethod.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {sale.items?.map((it) => `${it.productName} (x${it.quantity})`).join(', ') || 'Sale items'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(sale.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs font-black text-slate-900">
                        {currency}{sale.sellingPrice.toLocaleString()}
                      </p>
                      <span className="inline-block rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[9px] font-bold">
                        {sale.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
