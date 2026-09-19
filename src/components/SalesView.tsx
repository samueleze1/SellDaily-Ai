import React, { useState } from 'react';
import {
  PlusCircle,
  Search,
  Filter,
  Receipt,
  CheckCircle2,
  Clock,
  Trash2,
  ArrowUpRight,
  DollarSign,
  ShoppingBag,
  Share2,
  Edit3
} from 'lucide-react';
import { Sale, BusinessProfile } from '../types';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
import { EditSaleModal } from './EditSaleModal';

interface SalesViewProps {
  sales: Sale[];
  business: BusinessProfile;
  onOpenRecordSale: () => void;
  onOpenReceipt: (sale: Sale) => void;
  onUpdateSale?: (saleId: string, updates: Partial<Sale>) => Promise<void>;
  onDeleteSale: (saleId: string) => Promise<void> | void;
}

export const SalesView: React.FC<SalesViewProps> = ({
  sales,
  business,
  onOpenRecordSale,
  onOpenReceipt,
  onUpdateSale,
  onDeleteSale,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [saleToEdit, setSaleToEdit] = useState<Sale | null>(null);
  const [saleToDelete, setSaleToDelete] = useState<Sale | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredSales = sales.filter((s) => {
    const matchesSearch =
      s.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.items?.some((it) => it.productName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      s.receiptNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesMethod = selectedMethod === 'all' || s.paymentMethod === selectedMethod;
    const matchesStatus = selectedStatus === 'all' || s.status === selectedStatus;

    return matchesSearch && matchesMethod && matchesStatus;
  });

  const totalRevenue = sales.reduce((sum, s) => sum + s.sellingPrice, 0);
  const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0);
  const averageSale = sales.length > 0 ? Math.round(totalRevenue / sales.length) : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Sales & Revenue
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track daily transactions, profit margins, and customer invoices
          </p>
        </div>

        <button
          onClick={onOpenRecordSale}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-95 transition"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Record a Sale</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Total Revenue
          </span>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
            {business.currency}{totalRevenue.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-slate-500">{sales.length} total orders recorded</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Total Gross Profit
          </span>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-emerald-800">
            +{business.currency}{totalProfit.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-emerald-600 font-medium">
            {totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0}% overall profit margin
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Average Order Value
          </span>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
            {business.currency}{averageSale.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-slate-500">Per customer checkout</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by customer name, product, or receipt #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-xs sm:text-sm focus:border-emerald-600 focus:bg-white focus:ring-1 focus:ring-emerald-600 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="all">All Payment Methods</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="pos">POS Terminal</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending Delivery</option>
          </select>
        </div>
      </div>

      {/* Sales List */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {filteredSales.length === 0 ? (
          <div className="p-12 text-center">
            <Receipt className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-3 text-sm font-bold text-slate-900">No sales found</h3>
            <p className="mt-1 text-xs text-slate-500">
              {searchQuery ? 'Try adjusting your search criteria.' : "You haven't recorded any sales yet."}
            </p>
            <button
              onClick={onOpenRecordSale}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Record Your First Sale</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredSales.map((sale) => (
              <div key={sale.id} className="p-4 sm:p-5 hover:bg-slate-50/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-sm">{sale.customerName}</span>
                    <span className="font-mono text-[11px] text-slate-400">({sale.receiptNumber})</span>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      sale.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
                        : 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20'
                    }`}>
                      {sale.status.toUpperCase()}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      {sale.paymentMethod.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600">
                    {sale.items?.map((it) => `${it.productName} (x${it.quantity})`).join(', ')}
                  </div>

                  {sale.notes && (
                    <p className="text-[11px] text-slate-400 italic">
                      Note: {sale.notes}
                    </p>
                  )}

                  <p className="text-[11px] text-slate-400">
                    {new Date(sale.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>

                {/* Price & Action */}
                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t border-slate-100 pt-3 sm:border-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <div className="text-base font-extrabold text-slate-900">
                      {business.currency}{sale.sellingPrice.toLocaleString()}
                    </div>
                    <div className="text-xs font-semibold text-emerald-600">
                      Profit: +{business.currency}{sale.profit.toLocaleString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenReceipt(sale)}
                      className="flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition"
                      title="Share WhatsApp Receipt"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      <span>WhatsApp Receipt</span>
                    </button>

                    {onUpdateSale && (
                      <button
                        onClick={() => setSaleToEdit(sale)}
                        className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                        title="Edit sale record"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    )}

                    <button
                      onClick={() => setSaleToDelete(sale)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Delete sale record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Sale Modal */}
      {onUpdateSale && (
        <EditSaleModal
          isOpen={!!saleToEdit}
          onClose={() => setSaleToEdit(null)}
          sale={saleToEdit}
          onSaveSale={async (id, updates) => {
            await onUpdateSale(id, updates);
            setSaleToEdit(null);
          }}
          currency={business.currency}
        />
      )}

      {/* Delete Sale Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={!!saleToDelete}
        title="Delete Sale Record"
        itemName={saleToDelete ? `${saleToDelete.receiptNumber} (${saleToDelete.customerName})` : ''}
        isDeleting={isDeleting}
        onConfirm={async () => {
          if (!saleToDelete) return;
          setIsDeleting(true);
          try {
            await onDeleteSale(saleToDelete.id);
            setSaleToDelete(null);
          } finally {
            setIsDeleting(false);
          }
        }}
        onCancel={() => setSaleToDelete(null)}
      />
    </div>
  );
};
