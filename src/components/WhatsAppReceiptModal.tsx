import React, { useState } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  MessageSquare,
  CheckCircle2,
  Download
} from 'lucide-react';
import { Sale, BusinessProfile } from '../types';

interface WhatsAppReceiptModalProps {
  sale: Sale;
  business: BusinessProfile;
  isOpen: boolean;
  onClose: () => void;
}

export const WhatsAppReceiptModal: React.FC<WhatsAppReceiptModalProps> = ({
  sale,
  business,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const receiptDate = new Date(sale.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const formattedReceiptText = `*🧾 SALES RECEIPT — ${business.name.toUpperCase()}*
━━━━━━━━━━━━━━━━━━━━
*Receipt No:* ${sale.receiptNumber}
*Date:* ${receiptDate}
*Customer:* ${sale.customerName} (${sale.customerPhone || 'N/A'})

*ITEMS PURCHASED:*
${sale.items?.map((it) => `• ${it.productName} (x${it.quantity}) — ${business.currency}${(it.unitPrice * it.quantity).toLocaleString()}`).join('\n')}

━━━━━━━━━━━━━━━━━━━━
*TOTAL AMOUNT:* ${business.currency}${sale.sellingPrice.toLocaleString()}
*PAYMENT METHOD:* ${sale.paymentMethod.replace('_', ' ').toUpperCase()}
*STATUS:* ${sale.status.toUpperCase()} ✅
${sale.notes ? `*Notes:* ${sale.notes}\n` : ''}
━━━━━━━━━━━━━━━━━━━━
_Thank you for doing business with ${business.name}!_
📍 ${business.location}
📞 WhatsApp: ${business.whatsappNumber}
✨ Powered by SellDaily AI`;

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedReceiptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSendWhatsApp = () => {
    // Format phone number for WhatsApp
    let cleanPhone = (sale.customerPhone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '234' + cleanPhone.substring(1);
    }
    const encoded = encodeURIComponent(formattedReceiptText);
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">WhatsApp Sales Receipt</h3>
              <p className="text-xs text-slate-500">{sale.receiptNumber}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Receipt Content Preview */}
        <div className="p-5">
          <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/40 p-4 font-mono text-xs text-slate-800 leading-relaxed max-h-[300px] overflow-y-auto whitespace-pre-wrap selection:bg-emerald-200">
            {formattedReceiptText}
          </div>

          <p className="mt-3 text-[11px] text-slate-500 text-center">
            This formatted receipt is ready to send instantly to your customer on WhatsApp.
          </p>

          {/* Action Buttons */}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              onClick={handleCopy}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 active:scale-95 transition"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span className="text-emerald-700">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Receipt</span>
                </>
              )}
            </button>

            <button
              onClick={handleSendWhatsApp}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 px-3 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-95 transition"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Send via WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
