import React, { useState } from 'react';
import {
  X,
  Store,
  MessageCircle,
  Copy,
  Check,
  ExternalLink,
  Share2,
  MapPin,
  Phone,
  Instagram,
  ShoppingBag
} from 'lucide-react';
import { BusinessProfile, Product } from '../types';

interface MiniStorefrontModalProps {
  isOpen: boolean;
  onClose: () => void;
  business: BusinessProfile;
  products: Product[];
}

export const MiniStorefrontModal: React.FC<MiniStorefrontModalProps> = ({
  isOpen,
  onClose,
  business,
  products,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];

  const filtered = selectedCategory === 'All'
    ? products
    : products.filter((p) => p.category === selectedCategory);

  const storefrontUrl = `https://selldaily.ng/store/${business.id}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(storefrontUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleOrderProduct = (p: Product) => {
    let cleanPhone = (business.whatsappNumber || '').replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '234' + cleanPhone.substring(1);
    }
    const text = encodeURIComponent(
      `Hello ${business.name}! 👋 I would like to order *${p.name}* (${business.currency}${p.price.toLocaleString()}) from your SellDaily catalog.`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-200 my-6 flex flex-col max-h-[90vh]">
        {/* Top Preview Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-mono text-slate-300 truncate max-w-[260px] sm:max-w-md">
              {storefrontUrl}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Storefront Header & Hero */}
        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 shadow-sm flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <img
              src={business.logo}
              alt={business.name}
              className="h-20 w-20 rounded-2xl object-cover ring-2 ring-emerald-500/50"
            />
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold">{business.name}</h2>
              <p className="text-xs text-slate-300">{business.tagline}</p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-2 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                  {business.location}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-emerald-400" />
                  {business.whatsappNumber}
                </span>
              </div>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Storefront Catalog Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-40 bg-slate-100">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <span className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                        {p.stock > 0 ? `${p.stock} Available` : 'Pre-order'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-1">
                    <h3 className="font-bold text-slate-900 text-sm">{p.name}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2">{p.description}</p>
                    <div className="pt-2 text-base font-extrabold text-emerald-700">
                      {business.currency}{p.price.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <button
                    onClick={() => handleOrderProduct(p)}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 active:scale-98 transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Order via WhatsApp</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-3 flex items-center justify-between text-xs text-slate-500">
          <span>Powered by SellDaily AI · Online Storefront</span>
          <button
            onClick={onClose}
            className="font-bold text-slate-700 hover:text-slate-900"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};
