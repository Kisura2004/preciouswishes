import React from 'react';
import { X, Sparkles, MousePointer, Download, Send, Cake, Palette, Undo2, Check } from 'lucide-react';

interface BeginnerGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BeginnerGuideModal({ isOpen, onClose }: BeginnerGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-stone-200 relative text-left space-y-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">💡</span>
              <h3 className="text-xl font-black font-serif text-stone-900 tracking-tight">
                Super Simple Guide: How This Works
              </h3>
            </div>
            <p className="text-xs text-stone-600 font-normal mt-1">
              Making a custom card is as easy as 1-2-3. No design skills needed!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition cursor-pointer"
            aria-label="Close Guide"
          >
            <X size={16} />
          </button>
        </div>

        {/* 3 Simple Steps */}
        <div className="space-y-3.5">
          {/* Step 1 */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/90 flex gap-3.5 items-start">
            <div className="w-8 h-8 rounded-xl bg-amber-400 text-stone-950 flex items-center justify-center font-black text-sm shrink-0 shadow-3xs">
              1
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <span>Left Menu: Your Tools</span>
                <Cake size={14} className="text-amber-600" />
              </h4>
              <p className="text-xs text-stone-600 leading-relaxed">
                Everything is on the left rail just like Canva! Click <strong>Cakes</strong> to pick a yummy birthday cake, <strong>Colors</strong> to change the paper, or <strong>Stickers</strong> to add balloons and gifts.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200/90 flex gap-3.5 items-start">
            <div className="w-8 h-8 rounded-xl bg-rose-400 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-3xs">
              2
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <span>Center: Click & Change Anything</span>
                <MousePointer size={14} className="text-rose-600" />
              </h4>
              <p className="text-xs text-stone-600 leading-relaxed">
                The big picture in the center is your greeting card. <strong>Click or tap right on the card</strong> to type someone's name, move photos around, or make text bigger.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/90 flex gap-3.5 items-start">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-3xs">
              3
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <span>Top Right: Save or Share</span>
                <Send size={14} className="text-emerald-600" />
              </h4>
              <p className="text-xs text-stone-600 leading-relaxed">
                When you're happy with your card:
              </p>
              <ul className="text-xs text-stone-600 space-y-1 list-disc list-inside pt-0.5">
                <li>Click <strong>Download Card (PNG)</strong> to save a high-res photo for printing or texting.</li>
                <li>Click <strong>Share Link</strong> to send a web link where your friend opens an interactive 3D envelope with music!</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Helpful Tips */}
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
          <h5 className="text-xs font-bold text-stone-800 uppercase tracking-wider font-mono">
            Helpful Reminders:
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-stone-600">
            <div className="flex items-center gap-2">
              <Undo2 size={13} className="text-stone-500 shrink-0" />
              <span>Made a mistake? Click <strong>Undo</strong> at the top.</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-amber-500 font-bold shrink-0">(?)</span>
              <span>Hover over any question mark for instant hints.</span>
            </div>
          </div>
        </div>

        {/* Got it Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm shadow-md transition active:scale-98 cursor-pointer flex items-center justify-center gap-2"
        >
          <Check size={16} className="text-amber-400" />
          <span>Got it, let's make my card!</span>
        </button>
      </div>
    </div>
  );
}

export default BeginnerGuideModal;
