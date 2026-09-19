import React from 'react';
import { Sparkles, RotateCcw, Trash2, Info } from 'lucide-react';

interface DemoBannerProps {
  onResetDemo: () => void;
  onClearDemo: () => void;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ onResetDemo, onClearDemo }) => {
  return (
    <div className="bg-amber-500 text-slate-950 px-4 py-2.5 text-xs shadow-xs border-b border-amber-600/20">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-950/10">
            <Info className="h-3.5 w-3.5 text-amber-950" />
          </span>
          <span>
            <strong className="font-black">DEMO MODE ACTIVE:</strong> Demo data — replace with your real business information.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onResetDemo}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-600/30 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-600/50 transition active:scale-95"
            title="Reset sample data back to initial demo state"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Demo Data</span>
          </button>

          <button
            onClick={onClearDemo}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-800 transition active:scale-95 shadow-xs"
            title="Delete demo data and return to your real business information"
          >
            <Trash2 className="h-3 w-3 text-rose-400" />
            <span>Clear Demo & Use Real Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
