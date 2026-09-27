import React, { useState } from 'react';
import { Sparkles, Check, Upload, RefreshCw, Cake as CakeIcon, Heart } from 'lucide-react';
import { BIRTHDAY_CAKES_LIST, BirthdayCakeOption } from '../constants';
import { CardDesign, CardElement } from '../types';
import { HelpTooltip } from './HelpTooltip';

interface BirthdayCakePickerProps {
  design: CardDesign;
  onUpdateDesign: (newDesign: CardDesign, saveHistory?: boolean) => void;
  onCustomUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function BirthdayCakePicker({
  design,
  onUpdateDesign,
  onCustomUpload
}: BirthdayCakePickerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [justAppliedId, setJustAppliedId] = useState<string | null>(null);

  // Check if there is already a cake or main image on the card
  const existingCakeElement = design.elements.find(
    el => el.type === 'image' && (el.name?.toLowerCase().includes('cake') || el.src?.includes('cake') || el.src?.includes('photo-15'))
  ) || design.elements.find(el => el.type === 'image');

  const filteredCakes = selectedCategory === 'all'
    ? BIRTHDAY_CAKES_LIST
    : BIRTHDAY_CAKES_LIST.filter(cake => cake.category === selectedCategory);

  const handleSelectCake = (cake: BirthdayCakeOption) => {
    let updatedElements: CardElement[];

    if (existingCakeElement) {
      // Replace existing cake/image element while maintaining position, size, rotation
      updatedElements = design.elements.map(el => {
        if (el.id === existingCakeElement.id) {
          return {
            ...el,
            src: cake.url,
            name: cake.name,
            aspectRatio: 'landscape' // most cake photos are standard ratio
          };
        }
        return el;
      });
    } else {
      // Add as a new central image element
      const newCakeEl: CardElement = {
        id: `cake_${Date.now()}`,
        type: 'image',
        x: 50,
        y: 44,
        width: 60,
        height: 42,
        rotation: 0,
        zIndex: 5,
        src: cake.url,
        name: cake.name,
        aspectRatio: 'landscape'
      };
      updatedElements = [...design.elements, newCakeEl];
    }

    onUpdateDesign({
      ...design,
      elements: updatedElements
    }, true);

    setJustAppliedId(cake.id);
    setTimeout(() => setJustAppliedId(null), 1800);
  };

  return (
    <div className="space-y-4 text-left">
      {/* Friendly Section Header with Help Tooltip */}
      <div className="bg-stone-50 border border-stone-200/90 rounded-2xl p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CakeIcon size={17} className="text-amber-600 shrink-0" />
            <h4 className="text-xs font-bold font-serif text-stone-900 tracking-wide">
              Birthday Cakes & Pastry Themes
            </h4>
          </div>
          <HelpTooltip 
            title="Birthday Cakes"
            text="Pick any cake style for your card cover. If your card already has a photo or cake, clicking a new one will instantly swap it."
            position="left"
          />
        </div>
        <p className="text-[11px] text-stone-600 leading-snug">
          Select from chocolate ganache, fresh strawberry shortcake, rainbow confetti, or minimalist bento cakes.
        </p>

        {existingCakeElement && (
          <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-stone-200 shadow-3xs text-[11px]">
            <div className="flex items-center gap-2 truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
              <span className="text-stone-700 font-medium truncate">
                Active Cover: <strong className="text-stone-900">{existingCakeElement.name || 'Cover Image'}</strong>
              </span>
            </div>
            <span className="text-[10px] text-amber-700 font-bold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full shrink-0">
              1-Click Swap
            </span>
          </div>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'all', label: 'All Styles' },
          { id: 'chocolate', label: 'Chocolate' },
          { id: 'strawberry', label: 'Strawberry & Berry' },
          { id: 'confetti', label: 'Confetti & Party' },
          { id: 'aesthetic', label: 'Aesthetic Bento' },
          { id: 'cupcakes', label: 'Cupcake Tier' },
        ].map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition whitespace-nowrap cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-stone-900 text-white shadow-3xs'
                : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Upload Custom Cake Option */}
      {onCustomUpload && (
        <label className="flex items-center justify-center gap-2 w-full p-2.5 bg-white hover:bg-amber-50/50 border border-dashed border-stone-300 hover:border-amber-400 rounded-xl cursor-pointer text-xs font-bold text-stone-700 transition">
          <Upload size={14} className="text-amber-600" />
          <span>Upload your own Cake or Photo</span>
          <input type="file" accept="image/*" onChange={onCustomUpload} className="hidden" />
        </label>
      )}

      {/* Cakes Grid */}
      <div className="grid grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
        {filteredCakes.map(cake => {
          const isCurrentCake = existingCakeElement?.src === cake.url;
          const isJustApplied = justAppliedId === cake.id;

          return (
            <div
              key={cake.id}
              onClick={() => handleSelectCake(cake)}
              className={`group relative rounded-2xl border transition-all duration-200 overflow-hidden cursor-pointer flex flex-col text-left bg-white ${
                isCurrentCake
                  ? 'border-amber-500 ring-2 ring-amber-400/50 shadow-sm'
                  : 'border-stone-200/90 hover:border-amber-400 hover:shadow-md'
              }`}
            >
              <div className="relative aspect-4/3 w-full overflow-hidden bg-stone-100">
                <img
                  src={cake.thumb}
                  alt={cake.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-[9px] font-bold text-white uppercase tracking-wider">
                  {cake.tag}
                </span>

                {isCurrentCake && (
                  <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-extrabold shadow-xs flex items-center gap-1">
                    <Check size={10} /> Active
                  </span>
                )}

                {isJustApplied && (
                  <div className="absolute inset-0 bg-amber-500/80 backdrop-blur-xs flex items-center justify-center text-white font-bold text-xs gap-1 animate-fadeIn">
                    <Check size={16} /> Applied!
                  </div>
                )}
              </div>

              <div className="p-2.5 flex-1 flex flex-col justify-between">
                <div>
                  <h5 className="text-[11px] font-bold text-stone-900 leading-tight group-hover:text-amber-600 transition-colors">
                    {cake.name}
                  </h5>
                  <p className="text-[10px] text-stone-500 font-light mt-0.5 line-clamp-1">
                    {cake.flavor}
                  </p>
                </div>

                <div className="mt-2 pt-2 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-[9px] text-amber-600 font-bold uppercase tracking-wider">
                    {existingCakeElement ? 'Swap Cake' : 'Use Cake'}
                  </span>
                  <span className="w-5 h-5 rounded-full bg-stone-100 group-hover:bg-amber-400 text-stone-600 group-hover:text-stone-950 flex items-center justify-center text-xs transition">
                    +
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BirthdayCakePicker;
