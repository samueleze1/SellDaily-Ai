import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Receipt,
  CheckCircle,
  CreditCard,
  Building,
  Banknote,
  DollarSign
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Product, Customer, PaymentMethod, Sale } from '../types';

interface RecordSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  customers: Customer[];
  onSaveSale: (saleData: any) => Promise<Sale>;
  currency: string;
}

export const RecordSaleModal: React.FC<RecordSaleModalProps> = ({
  isOpen,
  onClose,
  products,
  customers,
  onSaveSale,
  currency,
}) => {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');
  const [isNewCustomer, setIsNewCustomer] = useState(false);

  // Selected item line
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [customPrice, setCustomPrice] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const currentProduct = products.find((p) => p.id === selectedProductId) || products[0] || null;
  const unitPrice = customPrice !== '' ? Number(customPrice) : (currentProduct?.price || 0);
  const unitCost = currentProduct?.costPrice || 0;

  const totalSellingPrice = unitPrice * quantity;
  const totalCostPrice = unitCost * quantity;
  const estimatedProfit = totalSellingPrice - totalCostPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct && products.length > 0) return;

    setIsSubmitting(true);
    try {
      let custId = selectedCustomerId;
      let custName = customers.find((c) => c.id === selectedCustomerId)?.name || 'Walk-in Customer';
      let custPhone = customers.find((c) => c.id === selectedCustomerId)?.phone || '';

      if (isNewCustomer && newCustomerName.trim()) {
        custId = `cust_${Date.now()}`;
        custName = newCustomerName.trim();
        custPhone = newCustomerPhone.trim();
      }

      const saleData = {
        customerId: custId,
        customerName: custName,
        customerPhone: custPhone,
        items: [
          {
            productId: currentProduct ? currentProduct.id : 'custom',
            productName: currentProduct ? currentProduct.name : 'Custom Item',
            quantity: Number(quantity),
            unitPrice: unitPrice,
            unitCost: unitCost,
          },
        ],
        quantity: Number(quantity),
        sellingPrice: totalSellingPrice,
        costPrice: totalCostPrice,
        profit: estimatedProfit,
        paymentMethod,
        status: 'completed',
        notes: notes.trim(),
      };

      await onSaveSale(saleData);

      // Trigger celebratory sales confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#059669', '#10b981', '#34d399', '#f59e0b', '#0f172a'],
        });
      } catch (err) {
        // ignore if not supported
      }

      onClose();
    } catch (err) {
      console.error('Failed to record sale', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-200 my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-emerald-600 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            <div>
              <h3 className="font-bold text-base">Record a New Sale</h3>
              <p className="text-xs text-emerald-100">Instantly update inventory & track your profit</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Customer Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Customer
              </label>
              <button
                type="button"
                onClick={() => setIsNewCustomer(!isNewCustomer)}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                {isNewCustomer ? 'Select existing customer' : '+ New Customer'}
              </button>
            </div>

            {isNewCustomer ? (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Customer Full Name"
                  required
                  value={newCustomerName}
                  onChange={(e) => setNewCustomerName(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
                <input
                  type="tel"
                  placeholder="Phone (e.g. 08123456789)"
                  value={newCustomerPhone}
                  onChange={(e) => setNewCustomerPhone(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>
            ) : (
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone || c.location})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Product Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Product Sold
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => {
                setSelectedProductId(e.target.value);
                setCustomPrice('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
            >
              {products.length === 0 ? (
                <option value="">No products available</option>
              ) : (
                products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name || 'Product'} — {currency}{Number(p.price || 0).toLocaleString()} ({p.stock || 0} in stock)
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Quantity & Custom Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1">
                Quantity
              </label>
              <div className="flex items-center rounded-xl border border-slate-300">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-l-xl font-bold"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max={currentProduct?.stock || 999}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full text-center py-2 text-sm font-bold text-slate-900 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-r-xl font-bold"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1">
                Unit Selling Price ({currency})
              </label>
              <input
                type="number"
                placeholder={currentProduct?.price ? String(currentProduct.price) : '0'}
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
              Payment Method
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'bank_transfer', label: 'Transfer' },
                { id: 'pos', label: 'POS' },
                { id: 'cash', label: 'Cash' },
                { id: 'card', label: 'Card' },
              ].map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                  className={`rounded-xl border py-2 text-xs font-bold transition text-center ${
                    paymentMethod === method.id
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {method.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1">
              Delivery / Order Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Sent via Port Harcourt dispatch rider, paid in full"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
            />
          </div>

          {/* Calculated Profit Summary Box */}
          <div className="rounded-xl bg-slate-900 p-4 text-white">
            <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
              <span>Total Revenue:</span>
              <span className="font-bold text-white text-sm">
                {currency}{totalSellingPrice.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Estimated Cost Price:</span>
              <span>{currency}{totalCostPrice.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-700 pt-2 text-sm font-bold text-emerald-400">
              <span>Calculated Net Profit:</span>
              <span>+{currency}{estimatedProfit.toLocaleString()}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-95 disabled:opacity-50 transition"
            >
              <CheckCircle className="h-4 w-4" />
              <span>{isSubmitting ? 'Recording...' : 'Confirm & Record Sale'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
