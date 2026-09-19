import React, { useState } from 'react';
import {
  CheckCircle2,
  Shield,
  CreditCard,
  Sparkles,
  Zap,
  Building2,
  AlertCircle,
  X,
  ExternalLink
} from 'lucide-react';
import { BusinessProfile, SubscriptionPlanId } from '../types';

interface SubscriptionViewProps {
  business: BusinessProfile;
  onUpdatePlan: (plan: SubscriptionPlanId) => void;
}

interface PlanDetails {
  id: SubscriptionPlanId;
  name: string;
  price: string;
  period: string;
  badge?: string;
  popular?: boolean;
  desc: string;
  limits: {
    products: string;
    aiUsage: string;
    analytics: string;
    staff: string;
  };
  features: string[];
}

export const SubscriptionView: React.FC<SubscriptionViewProps> = ({
  business,
  onUpdatePlan,
}) => {
  const currentPlan = business.plan || 'free';
  const [selectedPlanForPayment, setSelectedPlanForPayment] = useState<PlanDetails | null>(null);

  const plans: PlanDetails[] = [
    {
      id: 'free',
      name: 'Free Starter',
      price: '₦0',
      period: 'forever',
      desc: 'Ideal for new market traders and testing SellDaily AI with essential tools.',
      limits: {
        products: 'Up to 5 products',
        aiUsage: '3 replies / day',
        analytics: 'Basic sales summary',
        staff: '1 device owner',
      },
      features: [
        'Up to 5 catalog products',
        'Basic sales & checkout tracking',
        'Standard WhatsApp receipt generator',
        '3 AI customer replies daily',
      ],
    },
    {
      id: 'daily',
      name: 'Daily Flex Pass',
      price: '₦500',
      period: 'per day',
      badge: 'FLEXIBLE',
      desc: 'Pay only on the days you actively sell or run promotional campaigns.',
      limits: {
        products: 'Up to 25 products',
        aiUsage: 'Unlimited for 24 hours',
        analytics: 'Daily revenue & profit',
        staff: '1 device owner',
      },
      features: [
        'AI customer reply generator',
        'AI WhatsApp status & ad creator',
        'Customer follow-up reminders',
        'Store mini-storefront access',
        'Daily profit calculation',
      ],
    },
    {
      id: 'pro',
      name: 'Pro Merchant',
      price: '₦4,500',
      period: 'per month',
      popular: true,
      badge: 'RECOMMENDED',
      desc: 'Complete power suite for established retail shops, boutiques, and vendors.',
      limits: {
        products: 'Unlimited products',
        aiUsage: 'High-speed priority AI',
        analytics: 'Full financial breakdown & margins',
        staff: '2 staff profiles',
      },
      features: [
        'Unlimited inventory products & SKUs',
        'Advanced financial analytics & profit margins',
        'Automated VIP customer follow-up alerts',
        'Multi-channel advert packages (IG, FB, WhatsApp)',
        'CSV data exports and printable audit reports',
        'Low stock early warning notifications',
      ],
    },
    {
      id: 'business',
      name: 'Enterprise / Multi-Store',
      price: '₦12,000',
      period: 'per month',
      desc: 'For multi-location branches, growing merchant teams, and high-volume retail.',
      limits: {
        products: 'Unlimited products',
        aiUsage: 'Unlimited custom models',
        analytics: 'Multi-branch audit analytics',
        staff: 'Up to 10 staff cashiers',
      },
      features: [
        'Multiple staff cashiers & roles',
        'Large inventory catalog & bulk import',
        'Multi-branch financial consolidation',
        'Automated CRM customer broadcast tools',
        'Priority 24/7 dedicated WhatsApp support',
      ],
    },
  ];

  const handlePlanAction = (plan: PlanDetails) => {
    if (plan.id === currentPlan) return;
    if (plan.id === 'free') {
      onUpdatePlan('free');
      return;
    }
    // Open payment gateway architecture dialog
    setSelectedPlanForPayment(plan);
  };

  return (
    <div className="space-y-6">
      {/* Active Subscription Status Banner */}
      <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-7 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-0.5 text-xs font-bold">
              Current Plan: {currentPlan.toUpperCase()}
            </span>
            <span className="text-xs text-slate-400">Merchant ID: {business?.id || 'biz_01'}</span>
          </div>
          <h2 className="text-2xl font-black mt-2 tracking-tight">
            {plans.find((p) => p.id === currentPlan)?.name || 'Standard Tier'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            {plans.find((p) => p.id === currentPlan)?.desc}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5 self-stretch sm:self-auto">
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
            <Shield className="h-3.5 w-3.5" />
            <span>Active Merchant Account</span>
          </div>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans.map((p) => {
          const isCurrent = p.id === currentPlan;

          return (
            <div
              key={p.id}
              className={`rounded-3xl border p-6 flex flex-col justify-between transition relative ${
                isCurrent
                  ? 'border-emerald-500 bg-emerald-50/20 ring-2 ring-emerald-500 shadow-sm'
                  : p.popular
                  ? 'border-indigo-500 bg-white shadow-md ring-1 ring-indigo-200'
                  : 'border-slate-200 bg-white shadow-xs hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-extrabold text-slate-900 text-base">{p.name}</h3>
                  {p.badge && (
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-800">
                      {p.badge}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-baseline">
                  <span className="text-3xl font-black text-slate-900 tracking-tight">{p.price}</span>
                  <span className="text-xs text-slate-500 ml-1.5 font-medium">/{p.period}</span>
                </div>

                <p className="text-xs text-slate-500 mt-2 leading-relaxed min-h-[36px]">{p.desc}</p>

                {/* Plan limits block */}
                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] space-y-1.5 border border-slate-100">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Products:</span>
                    <span className="font-bold text-slate-700">{p.limits.products}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">AI Limit:</span>
                    <span className="font-bold text-slate-700">{p.limits.aiUsage}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Analytics:</span>
                    <span className="font-bold text-slate-700">{p.limits.analytics}</span>
                  </div>
                </div>

                {/* Features list */}
                <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                  {p.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-snug">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <button
                  onClick={() => handlePlanAction(p)}
                  disabled={isCurrent}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition active:scale-95 ${
                    isCurrent
                      ? 'bg-emerald-600 text-white cursor-default opacity-90'
                      : p.popular
                      ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-xs'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {isCurrent ? 'Current Plan' : `Upgrade to ${p.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment Gateway Architecture Disclosure */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold text-slate-900">Secure Payment Gateway Architecture (Paystack / Flutterwave)</p>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Card payments, instant bank transfers, and USSD integration are secured through standard webhooks.
              No payment credentials or card details are stored in frontend code.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800 border border-amber-200 shrink-0">
          Sandbox Ready
        </span>
      </div>

      {/* Payment Modal Prepared for Paystack / Flutterwave */}
      {selectedPlanForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-indigo-600" />
                <h4 className="font-bold text-slate-900 text-sm">Upgrade to {selectedPlanForPayment.name}</h4>
              </div>
              <button
                onClick={() => setSelectedPlanForPayment(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Selected Plan:</span>
                  <span className="font-bold text-slate-900">{selectedPlanForPayment.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Price:</span>
                  <span className="font-black text-emerald-700 text-sm">{selectedPlanForPayment.price} / {selectedPlanForPayment.period}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Merchant Account:</span>
                  <span className="font-medium text-slate-800">{business?.name || 'SellDaily Merchant'}</span>
                </div>
              </div>

              {/* Status disclosure requirement */}
              <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-amber-900 space-y-2">
                <div className="flex items-center gap-2 font-bold text-xs">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Payment Gateway Integration Status</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Payment architecture is configured for <strong>Paystack / Flutterwave</strong>. In this development demonstration environment, live bank card charges are disabled until API credentials (<code className="font-mono bg-amber-100 px-1 py-0.5 rounded text-[10px]">PAYSTACK_SECRET_KEY</code>) are connected.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row justify-end gap-2">
              <button
                onClick={() => setSelectedPlanForPayment(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onUpdatePlan(selectedPlanForPayment.id);
                  setSelectedPlanForPayment(null);
                }}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition active:scale-95"
              >
                Activate Plan (Development Mode)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
