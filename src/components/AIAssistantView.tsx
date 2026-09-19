import React, { useState } from 'react';
import {
  Sparkles,
  MessageCircle,
  Megaphone,
  Share2,
  BarChart3,
  Lightbulb,
  Copy,
  Check,
  RefreshCw,
  Send,
  Sliders,
  CheckCircle2,
  Video,
  Instagram,
  Facebook,
  Radio,
  ExternalLink,
  ChevronDown,
  AlertCircle,
  X
} from 'lucide-react';
import {
  BusinessProfile,
  Product,
  Customer,
  AIReplyTone,
  AdvertPackage
} from '../types';
import { api } from '../services/api';

interface AIAssistantViewProps {
  business: BusinessProfile;
  products: Product[];
  customers: Customer[];
  initialTool?: 'reply' | 'advert' | 'status' | 'analyze' | 'idea' | 'followup';
  prefilledFollowUpCustomer?: Customer | null;
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({
  business,
  products,
  customers,
  initialTool = 'reply',
  prefilledFollowUpCustomer = null,
}) => {
  const [activeTool, setActiveTool] = useState<
    'reply' | 'advert' | 'status' | 'analyze' | 'idea' | 'followup'
  >(prefilledFollowUpCustomer ? 'followup' : initialTool);

  // 1. Customer Reply State
  const [incomingMessage, setIncomingMessage] = useState(
    'How much is the black sneaker and can you deliver to Lekki phase 1 today?'
  );
  const [replyTone, setReplyTone] = useState<AIReplyTone>('friendly');
  const [selectedProductForReply, setSelectedProductForReply] = useState<string>(products[0]?.id || '');
  const [replyResult, setReplyResult] = useState<string>('');
  const [isGeneratingReply, setIsGeneratingReply] = useState(false);
  const [copiedReply, setCopiedReply] = useState(false);

  // 2. Advert Generator State
  const [advertPrompt, setAdvertPrompt] = useState(
    "Midnight Black Air Flex Sneakers for ₦35,000 in Port Harcourt with nationwide delivery via GIG logistics."
  );
  const [advertPackage, setAdvertPackage] = useState<AdvertPackage | null>(null);
  const [isGeneratingAdvert, setIsGeneratingAdvert] = useState(false);
  const [activeAdvertTab, setActiveAdvertTab] = useState<keyof AdvertPackage>('whatsappStatus');
  const [copiedAdvert, setCopiedAdvert] = useState(false);

  // 3. WhatsApp Status State
  const [statusOffer, setStatusOffer] = useState('Classic White Executive Senator Wear ₦45,000 - Only 3 sets left in stock');
  const [statusResult, setStatusResult] = useState('');
  const [isGeneratingStatus, setIsGeneratingStatus] = useState(false);
  const [copiedStatus, setCopiedStatus] = useState(false);

  // 4. Business Analysis State
  const [analysisResult, setAnalysisResult] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // 5. Daily Idea State
  const [dailyIdea, setDailyIdea] = useState<{ title: string; action: string; estimatedImpact: string } | null>(null);
  const [isGeneratingIdea, setIsGeneratingIdea] = useState(false);

  // 6. Follow-up State
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    prefilledFollowUpCustomer?.id || customers.find((c) => c.needsFollowUp)?.id || customers[0]?.id || ''
  );
  const [followUpMessage, setFollowUpMessage] = useState('');
  const [isGeneratingFollowUp, setIsGeneratingFollowUp] = useState(false);
  const [copiedFollowUp, setCopiedFollowUp] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Execute Reply Generation
  const handleGenerateReply = async (toneToUse?: AIReplyTone) => {
    setIsGeneratingReply(true);
    setAiError(null);
    try {
      const chosenTone = toneToUse || replyTone;
      const prod = products.find((p) => p.id === selectedProductForReply);

      const reply = await api.generateCustomerReply({
        customerMessage: incomingMessage,
        tone: chosenTone,
        productName: prod?.name,
        price: prod?.price,
      });

      setReplyResult(reply);
    } catch (err: any) {
      setAiError(err.message || 'Failed to generate customer reply. Please check connection and try again.');
    } finally {
      setIsGeneratingReply(false);
    }
  };

  // Execute Advert Generation
  const handleGenerateAdvert = async () => {
    if (!advertPrompt.trim()) return;
    setIsGeneratingAdvert(true);
    setAiError(null);
    try {
      const ads = await api.generateAdvert({ productDetails: advertPrompt });
      setAdvertPackage(ads);
    } catch (err: any) {
      setAiError(err.message || 'Failed to generate marketing adverts. Please check connection and try again.');
    } finally {
      setIsGeneratingAdvert(false);
    }
  };

  // Execute WhatsApp Status
  const handleGenerateStatus = async () => {
    setIsGeneratingStatus(true);
    setAiError(null);
    try {
      const ads = await api.generateAdvert({ productDetails: statusOffer });
      setStatusResult(ads.whatsappStatus);
    } catch (err: any) {
      setAiError(err.message || 'Failed to generate status update. Please try again.');
    } finally {
      setIsGeneratingStatus(false);
    }
  };

  // Execute Business Analysis
  const handleAnalyzeBusiness = async () => {
    setIsAnalyzing(true);
    setAiError(null);
    try {
      const analysis = await api.analyzeBusiness();
      setAnalysisResult(analysis);
    } catch (err: any) {
      setAiError(err.message || 'Failed to run business analytics. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Execute Today's Sales Idea
  const handleGenerateIdea = async () => {
    setIsGeneratingIdea(true);
    setAiError(null);
    try {
      const idea = await api.getDailySalesIdea();
      setDailyIdea(idea);
    } catch (err: any) {
      setAiError(err.message || 'Failed to generate sales tip. Please try again.');
    } finally {
      setIsGeneratingIdea(false);
    }
  };

  // Execute Customer Follow-Up
  const handleGenerateFollowUp = async () => {
    const cust = customers.find((c) => c.id === selectedCustomerId);
    if (!cust) return;
    setIsGeneratingFollowUp(true);
    setAiError(null);
    try {
      const msg = await api.generateFollowUp({
        customerName: cust.name,
        lastItem: 'fashion items',
        daysSincePurchase: 30,
      });
      setFollowUpMessage(msg);
    } catch (err: any) {
      setAiError(err.message || 'Failed to generate customer follow-up message. Please try again.');
    } finally {
      setIsGeneratingFollowUp(false);
    }
  };

  const copyToClipboard = (text: string, setter: (val: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2500);
  };

  const shareToWhatsAppDirect = (text: string, phone?: string) => {
    let cleanPhone = (phone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '234' + cleanPhone.substring(1);
    }
    const encoded = encodeURIComponent(text);
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Title & Brand Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl flex items-center gap-2">
              <span>✨ SellDaily AI</span>
            </h1>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
              Nigerian Retail Tuned
            </span>
          </div>
          <p className="text-sm text-slate-500 font-medium mt-1">
            Your AI sales assistant for closing more deals and creating high-converting adverts.
          </p>
        </div>
      </div>

      {/* Tool Navigation Grid / Tabs */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { id: 'reply', label: 'Reply Customer', icon: MessageCircle, desc: 'Close WhatsApp deals' },
          { id: 'advert', label: 'Create Advert', icon: Megaphone, desc: '5 formats at once' },
          { id: 'status', label: 'WhatsApp Status', icon: Share2, desc: 'Flash drops & urgency' },
          { id: 'analyze', label: 'Analyze Business', icon: BarChart3, desc: 'Revenue insights' },
          { id: 'idea', label: 'Today\'s Sales Idea', icon: Lightbulb, desc: 'Daily execution tip' },
          { id: 'followup', label: 'Follow Up', icon: Radio, desc: 'Reactivate past buyers' },
        ].map((tool) => {
          const Icon = tool.icon;
          const isActive = activeTool === tool.id;

          return (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id as any)}
              className={`flex flex-col items-start p-3.5 rounded-2xl border text-left transition ${
                isActive
                  ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 ring-2 ring-indigo-600/30 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className={`p-2 rounded-xl mb-2 ${isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                <Icon className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold block">{tool.label}</span>
              <span className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{tool.desc}</span>
            </button>
          );
        })}
      </div>

      {/* AI Error Alert Banner */}
      {aiError && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{aiError}</span>
          </div>
          <button
            onClick={() => setAiError(null)}
            className="p-1 text-rose-500 hover:text-rose-800 rounded-lg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TOOL 1: AI CUSTOMER REPLY */}
      {activeTool === 'reply' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-indigo-600" />
                <span>AI WhatsApp Customer Reply Assistant</span>
              </h2>
              <p className="text-xs text-slate-500">
                Paste the customer's question. SellDaily AI crafts a polite, persuasive Nigerian sales response.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Column */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                  Customer's WhatsApp Message
                </label>
                <textarea
                  rows={3}
                  value={incomingMessage}
                  onChange={(e) => setIncomingMessage(e.target.value)}
                  placeholder="e.g. How much is the sneaker and can you deliver to Ikeja?"
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 outline-none leading-relaxed"
                />
              </div>

              {/* Product Reference Context */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                  Related Product in Your Catalog
                </label>
                <select
                  value={selectedProductForReply}
                  onChange={(e) => setSelectedProductForReply(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-semibold text-slate-800 outline-none"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {business.currency}{p.price.toLocaleString()} ({p.stock} available)
                    </option>
                  ))}
                </select>
              </div>

              {/* Tone Buttons */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                  Desired Reply Tone
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'friendly', label: 'Friendly & Warm 😊' },
                    { id: 'professional', label: 'Professional 👔' },
                    { id: 'persuasive', label: 'Persuasive 🔥' },
                    { id: 'short', label: 'Short & Direct ⚡' },
                    { id: 'luxury', label: 'Luxury & VIP ✨' },
                    { id: 'casual', label: 'Casual & Relaxed 🙌' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setReplyTone(t.id as AIReplyTone);
                        if (replyResult) handleGenerateReply(t.id as AIReplyTone);
                      }}
                      className={`rounded-xl border py-2 px-2.5 text-xs font-bold text-center transition ${
                        replyTone === t.id
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleGenerateReply()}
                disabled={isGeneratingReply || !incomingMessage.trim()}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 active:scale-98 disabled:opacity-50 transition"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isGeneratingReply ? 'SellDaily AI is thinking...' : 'Generate Customer Reply'}</span>
              </button>
            </div>

            {/* Output Column */}
            <div className="flex flex-col justify-between rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/30 p-5">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                    Generated WhatsApp Reply
                  </span>
                  {replyResult && (
                    <span className="rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5">
                      Ready to send
                    </span>
                  )}
                </div>

                {isGeneratingReply ? (
                  <div className="py-12 text-center space-y-2 animate-pulse">
                    <Sparkles className="mx-auto h-8 w-8 text-indigo-500 animate-spin" />
                    <p className="text-xs font-bold text-indigo-900">SellDaily AI is formulating your reply...</p>
                    <p className="text-[11px] text-slate-500">Optimizing for Nigerian retail conversion</p>
                  </div>
                ) : replyResult ? (
                  <div className="rounded-xl bg-white border border-indigo-100 p-4 shadow-xs font-sans text-xs text-slate-800 leading-relaxed whitespace-pre-wrap selection:bg-indigo-100">
                    {replyResult}
                  </div>
                ) : (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    Tap "Generate Customer Reply" to preview your response here.
                  </div>
                )}
              </div>

              {replyResult && (
                <div className="mt-4 pt-3 border-t border-indigo-100 flex items-center justify-between gap-3">
                  <button
                    onClick={() => copyToClipboard(replyResult, setCopiedReply)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    {copiedReply ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    <span>{copiedReply ? 'Copied to Clipboard!' : 'Copy Reply'}</span>
                  </button>

                  <button
                    onClick={() => shareToWhatsAppDirect(replyResult)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
                  >
                    <Share2 className="h-4 w-4" />
                    <span>Open in WhatsApp</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOOL 2: AI MULTI-CHANNEL ADVERT GENERATOR */}
      {activeTool === 'advert' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-amber-500" />
              <span>Multi-Channel Advert Generator (5 Formats in 1 Click)</span>
            </h2>
            <p className="text-xs text-slate-500">
              Enter your product or offer. SellDaily AI generates WhatsApp Status, Instagram Caption, Facebook Ad, VIP Broadcast, and Video Script.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                Product & Offer Details
              </label>
              <textarea
                rows={3}
                value={advertPrompt}
                onChange={(e) => setAdvertPrompt(e.target.value)}
                placeholder="e.g. Classic White Senator Wear for ₦45,000 in Port Harcourt. Free delivery for first 5 orders."
                className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none leading-relaxed"
              />
            </div>

            <button
              onClick={handleGenerateAdvert}
              disabled={isGeneratingAdvert || !advertPrompt.trim()}
              className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-xs font-bold text-slate-950 shadow-sm hover:bg-amber-400 active:scale-98 disabled:opacity-50 transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isGeneratingAdvert ? 'Generating 5 Ad Formats...' : 'Generate All 5 Advert Formats'}</span>
            </button>
          </div>

          {advertPackage && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-4">
              {/* Tabs for the 5 formats */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'whatsappStatus', label: 'WhatsApp Status 📱' },
                  { id: 'instagramCaption', label: 'Instagram Caption 📸' },
                  { id: 'facebookAd', label: 'Facebook Ad 📘' },
                  { id: 'customerBroadcast', label: 'Customer Broadcast 📢' },
                  { id: 'shortVideoScript', label: 'TikTok/Reels Script 🎬' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setActiveAdvertTab(f.id as any)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition ${
                      activeAdvertTab === f.id
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Output Content */}
              <div className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs">
                <div className="font-sans text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {advertPackage[activeAdvertTab]}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Format: {activeAdvertTab}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(advertPackage[activeAdvertTab], setCopiedAdvert)}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      {copiedAdvert ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                      <span>{copiedAdvert ? 'Copied!' : 'Copy This Ad'}</span>
                    </button>

                    <button
                      onClick={() => shareToWhatsAppDirect(advertPackage[activeAdvertTab])}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <Share2 className="h-4 w-4" />
                      <span>Post on WhatsApp</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOOL 3: DEDICATED WHATSAPP STATUS */}
      {activeTool === 'status' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Share2 className="h-5 w-5 text-emerald-600" />
              <span>WhatsApp Status Urgency Creator</span>
            </h2>
            <p className="text-xs text-slate-500">
              Create snappy flash-drop updates with high urgency, emojis, price tags, and low-friction DMs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                  Item / Flash Offer
                </label>
                <input
                  type="text"
                  value={statusOffer}
                  onChange={(e) => setStatusOffer(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 outline-none"
                />
              </div>

              <button
                onClick={handleGenerateStatus}
                disabled={isGeneratingStatus || !statusOffer.trim()}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-700 active:scale-98 transition"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isGeneratingStatus ? 'Creating Status...' : 'Generate WhatsApp Status'}</span>
              </button>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 block mb-2">
                  Status Preview
                </span>
                {statusResult ? (
                  <div className="rounded-xl bg-white border border-emerald-100 p-4 font-sans text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {statusResult}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-8 text-center">
                    Enter your offer and tap generate to preview your status.
                  </p>
                )}
              </div>

              {statusResult && (
                <div className="mt-4 pt-3 border-t border-emerald-100 flex items-center justify-between">
                  <button
                    onClick={() => copyToClipboard(statusResult, setCopiedStatus)}
                    className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700"
                  >
                    {copiedStatus ? 'Copied!' : 'Copy Text'}
                  </button>
                  <button
                    onClick={() => shareToWhatsAppDirect(statusResult)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Share2 className="h-4 w-4" />
                    <span>Post Directly</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOOL 4: AI BUSINESS ANALYST */}
      {activeTool === 'analyze' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-purple-600" />
                <span>AI Commercial Business Analyst</span>
              </h2>
              <p className="text-xs text-slate-500">
                SellDaily AI analyzes your recorded sales, profit margins, inventory levels, and customer repeat patterns.
              </p>
            </div>

            <button
              onClick={handleAnalyzeBusiness}
              disabled={isAnalyzing}
              className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-700 transition"
            >
              <RefreshCw className={`h-4 w-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
              <span>{isAnalyzing ? 'Analyzing Data...' : 'Run Analysis Now'}</span>
            </button>
          </div>

          <div className="rounded-2xl bg-slate-900 text-slate-100 p-6 shadow-md font-sans text-xs leading-relaxed">
            {analysisResult ? (
              <div className="whitespace-pre-wrap space-y-3">
                {analysisResult}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400">
                <BarChart3 className="mx-auto h-8 w-8 text-slate-600 mb-2" />
                <p>Tap "Run Analysis Now" to analyze your business figures in real-time.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TOOL 5: TODAY'S SALES IDEA */}
      {activeTool === 'idea' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                <span>Today's Sales Idea</span>
              </h2>
              <p className="text-xs text-slate-500">
                One practical, tested marketing move you can execute today to sell more.
              </p>
            </div>

            <button
              onClick={handleGenerateIdea}
              disabled={isGeneratingIdea}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              <RefreshCw className={`h-4 w-4 ${isGeneratingIdea ? 'animate-spin' : ''}`} />
              <span>Get Fresh Idea</span>
            </button>
          </div>

          {dailyIdea ? (
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50/70 to-white p-6 space-y-3">
              <h3 className="text-lg font-bold text-slate-900">{dailyIdea.title}</h3>
              <p className="text-xs text-slate-700 leading-relaxed">{dailyIdea.action}</p>
              <div className="pt-2">
                <span className="inline-flex items-center rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                  Estimated Financial Impact: {dailyIdea.estimatedImpact}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs">
              Tap "Get Fresh Idea" to receive a tailored sales tactic.
            </div>
          )}
        </div>
      )}

      {/* TOOL 6: CUSTOMER FOLLOW-UP */}
      {activeTool === 'followup' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Radio className="h-5 w-5 text-indigo-600" />
              <span>Personalized Customer Follow-Up Generator</span>
            </h2>
            <p className="text-xs text-slate-500">
              Select a customer who hasn't bought recently. SellDaily AI writes a warm, non-pushy message to reactivate them.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-1.5">
                  Select Customer to Follow Up
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-semibold text-slate-800 outline-none"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.location} ({c.orderCount} orders, total {business.currency}{c.totalPurchases.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleGenerateFollowUp}
                disabled={isGeneratingFollowUp}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white hover:bg-indigo-700 active:scale-98 transition"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isGeneratingFollowUp ? 'Drafting Message...' : 'Draft Follow-Up Message'}</span>
              </button>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 block mb-2">
                  Follow-up Message Preview
                </span>
                {followUpMessage ? (
                  <div className="rounded-xl bg-white border border-indigo-100 p-4 font-sans text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {followUpMessage}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-8 text-center">
                    Select a customer and tap draft to generate a friendly check-in message.
                  </p>
                )}
              </div>

              {followUpMessage && (
                <div className="mt-4 pt-3 border-t border-indigo-100 flex items-center justify-between">
                  <button
                    onClick={() => copyToClipboard(followUpMessage, setCopiedFollowUp)}
                    className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700"
                  >
                    {copiedFollowUp ? 'Copied!' : 'Copy Text'}
                  </button>
                  <button
                    onClick={() => {
                      const cust = customers.find((c) => c.id === selectedCustomerId);
                      shareToWhatsAppDirect(followUpMessage, cust?.phone);
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Share2 className="h-4 w-4" />
                    <span>Send on WhatsApp</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
