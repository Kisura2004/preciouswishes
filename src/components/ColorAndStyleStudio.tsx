import React, { useState } from 'react';
import { Pipette, Paintbrush, Grid, Palette, Image as ImageIcon, Check, RefreshCw, Upload, Sun, Moon, Heart } from 'lucide-react';
import { CardDesign } from '../types';

interface ColorAndStyleStudioProps {
  design: CardDesign;
  onChangeDesign: (updated: Partial<CardDesign>) => void;
  presetImages?: { name: string; url: string; thumb: string }[];
  onUploadCustomImage?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

// Preset color swatches organized by themes
const COLOR_SWATCH_GROUPS = [
  {
    name: 'Warm & Off-Whites',
    colors: ['#FFFFFF', '#FAF8F5', '#FEFAE0', '#FDF2F8', '#F5F3FF', '#F0FDF4', '#FFFDF1', '#FAF0E6']
  },
  {
    name: 'Pastel & Gentle Tones',
    colors: ['#FCE7F3', '#FED7AA', '#FEF08A', '#DCFCE7', '#E0F2FE', '#F3E8FF', '#FFE4E6', '#E9D5FF']
  },
  {
    name: 'Rich Jewels & Luxury',
    colors: ['#881337', '#701A75', '#1E1B4B', '#172554', '#064E3B', '#78350F', '#831843', '#4C1D95']
  },
  {
    name: 'Modern Dark Canvas',
    colors: ['#0F172A', '#18181B', '#1C1917', '#020617', '#09090B', '#1E293B', '#262626', '#111827']
  },
  {
    name: 'Vibrant & Celebration',
    colors: ['#EC4899', '#F43F5E', '#F97316', '#EAB308', '#10B981', '#06B6D4', '#6366F1', '#8B5CF6']
  }
];

// Preset Gradients
const PRESET_GRADIENTS = [
  { name: 'Sunrise Glow', value: 'linear-gradient(135deg, #fff1f2 0%, #fef3c7 100%)' },
  { name: 'Sunset Romance', value: 'linear-gradient(135deg, #ffedd5 0%, #f43f5e 100%)' },
  { name: 'Midnight Velvet', value: 'linear-gradient(135deg, #0f172a 0%, #312e81 100%)' },
  { name: 'Emerald Oasis', value: 'linear-gradient(135deg, #ecfdf5 0%, #065f46 100%)' },
  { name: 'Sweet Lavender', value: 'linear-gradient(135deg, #faf5ff 0%, #a855f7 100%)' },
  { name: 'Golden Elegance', value: 'linear-gradient(135deg, #fefce8 0%, #ca8a04 100%)' },
  { name: 'Ocean Breeze', value: 'linear-gradient(135deg, #f0f9ff 0%, #0284c7 100%)' },
  { name: 'Velvet Rose', value: 'linear-gradient(135deg, #fdf2f8 0%, #831843 100%)' },
  { name: 'Dark Neon Synth', value: 'linear-gradient(135deg, #09090b 0%, #3b0764 100%)' },
  { name: 'Rose Gold', value: 'linear-gradient(135deg, #fff1f2 0%, #fda4af 100%)' },
  { name: 'Champagne Linen', value: 'linear-gradient(135deg, #faf8f5 0%, #e7e5e4 100%)' },
  { name: 'Cosmic Nebula', value: 'linear-gradient(135deg, #18181b 0%, #831843 100%)' }
];

// Preset Patterns
const PATTERN_OPTIONS = [
  { id: 'none', name: 'Clean Solid / Gradient', class: '' },
  { id: 'grid', name: 'Dark Grid Lines', class: 'pattern-grid' },
  { id: 'grid-white', name: 'Light Grid Lines', class: 'pattern-grid-white bg-stone-900' },
  { id: 'dots', name: 'Dark Matrix Dots', class: 'pattern-dots' },
  { id: 'dots-white', name: 'Light Matrix Dots', class: 'pattern-dots-white bg-stone-900' },
  { id: 'stripes', name: 'Diagonal Stripes', class: 'pattern-stripes' },
  { id: 'stripes-white', name: 'Light Stripes', class: 'pattern-stripes-white bg-stone-900' },
  { id: 'crosshatch', name: 'Crosshatch Grid', class: 'pattern-crosshatch' },
  { id: 'mesh', name: 'Gradient Mesh', class: 'pattern-mesh' }
];

export const ColorAndStyleStudio: React.FC<ColorAndStyleStudioProps> = ({
  design,
  onChangeDesign,
  presetImages,
  onUploadCustomImage
}) => {
  const [activeTab, setActiveTab] = useState<'solid' | 'gradients' | 'patterns' | 'art'>('solid');
  
  // Custom gradient builder state
  const [gradColor1, setGradColor1] = useState<string>('#fff1f2');
  const [gradColor2, setGradColor2] = useState<string>('#fef3c7');
  const [gradAngle, setGradAngle] = useState<string>('135deg');
  const [gradType, setGradType] = useState<'linear' | 'radial'>('linear');

  // EyeDropper API support
  const isEyeDropperSupported = typeof window !== 'undefined' && 'EyeDropper' in window;

  const handlePickEyeDropper = async (target: 'bg' | 'cover' | 'grad1' | 'grad2') => {
    if (isEyeDropperSupported) {
      try {
        const eyeDropper = new (window as any).EyeDropper();
        const result = await eyeDropper.open();
        if (result && result.sRGBHex) {
          const hex = result.sRGBHex.toUpperCase();
          if (target === 'bg') {
            onChangeDesign({ backgroundColor: hex, backgroundGradient: undefined, backgroundImage: undefined });
          } else if (target === 'cover') {
            onChangeDesign({ coverColor: hex });
          } else if (target === 'grad1') {
            setGradColor1(hex);
          } else if (target === 'grad2') {
            setGradColor2(hex);
          }
        }
      } catch (e) {
        // User canceled eye dropper
      }
    }
  };

  const applyCustomGradient = () => {
    const val = gradType === 'linear' 
      ? `linear-gradient(${gradAngle}, ${gradColor1}, ${gradColor2})`
      : `radial-gradient(circle at center, ${gradColor1} 0%, ${gradColor2} 100%)`;
    
    onChangeDesign({
      backgroundGradient: val,
      backgroundImage: undefined
    });
  };

  const currentBgColor = design.backgroundColor || '#ffffff';

  return (
    <div className="space-y-4">
      {/* Tab Navigation */}
      <div className="flex bg-stone-100 p-1 rounded-2xl border border-stone-200/80 gap-1 text-xs font-bold text-stone-600">
        <button
          type="button"
          onClick={() => setActiveTab('solid')}
          className={`flex-1 py-1.5 px-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'solid' ? 'bg-white text-stone-900 shadow-3xs font-extrabold' : 'hover:text-stone-900'
          }`}
        >
          <Palette size={13} className="text-amber-600" />
          <span>Hex & Grid</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('gradients')}
          className={`flex-1 py-1.5 px-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'gradients' ? 'bg-white text-stone-900 shadow-3xs font-extrabold' : 'hover:text-stone-900'
          }`}
        >
          <Paintbrush size={13} className="text-amber-600" />
          <span>Gradients</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('patterns')}
          className={`flex-1 py-1.5 px-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'patterns' ? 'bg-white text-stone-900 shadow-3xs font-extrabold' : 'hover:text-stone-900'
          }`}
        >
          <Grid size={13} className="text-amber-600" />
          <span>Grids & Patterns</span>
        </button>
        {presetImages && presetImages.length > 0 && (
          <button
            type="button"
            onClick={() => setActiveTab('art')}
            className={`flex-1 py-1.5 px-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'art' ? 'bg-white text-stone-900 shadow-3xs font-extrabold' : 'hover:text-stone-900'
            }`}
          >
            <ImageIcon size={13} className="text-amber-600" />
            <span>Art & Photos</span>
          </button>
        )}
      </div>

      {/* TAB 1: SOLID HEX COLOR PICKER + SWATCH GRID */}
      {activeTab === 'solid' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Main Hex Input & Eyedropper Controls */}
          <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase tracking-wider font-extrabold text-stone-600 font-mono">
                Hex Background Color Picker
              </label>
              {design.backgroundGradient && (
                <button
                  type="button"
                  onClick={() => onChangeDesign({ backgroundGradient: undefined })}
                  className="text-[9px] text-amber-700 bg-amber-100 hover:bg-amber-200 font-bold px-2 py-0.5 rounded-md transition"
                >
                  Switch from Gradient to Solid
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Native Wheel Color Picker Input */}
              <div className="relative group shrink-0">
                <input
                  type="color"
                  value={currentBgColor.startsWith('#') && currentBgColor.length === 7 ? currentBgColor : '#ffffff'}
                  onChange={(e) => onChangeDesign({ backgroundColor: e.target.value.toUpperCase(), backgroundGradient: undefined, backgroundImage: undefined })}
                  className="h-10 w-12 cursor-pointer rounded-xl border-2 border-stone-300 bg-white p-0.5 overflow-hidden shadow-2xs"
                  title="Open Color Wheel Picker"
                />
              </div>

              {/* Hex Code Text Input */}
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-mono font-bold text-stone-400 pointer-events-none">
                  #
                </span>
                <input
                  type="text"
                  value={currentBgColor.replace('#', '')}
                  onChange={(e) => {
                    const raw = e.target.value.trim().replace('#', '');
                    const formatted = '#' + raw;
                    onChangeDesign({ backgroundColor: formatted, backgroundGradient: undefined, backgroundImage: undefined });
                  }}
                  placeholder="FFFFFF"
                  className="w-full pl-7 pr-3 py-2 rounded-xl border border-stone-300 bg-white font-mono text-xs font-bold text-stone-900 uppercase focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              {/* Eyedropper Button */}
              {isEyeDropperSupported && (
                <button
                  type="button"
                  onClick={() => handlePickEyeDropper('bg')}
                  className="px-3 py-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-3xs shrink-0"
                  title="Pick color from anywhere on screen with EyeDropper"
                >
                  <Pipette size={14} className="text-amber-400" />
                  <span className="hidden sm:inline">Eye Dropper</span>
                </button>
              )}
            </div>
          </div>

          {/* Categorized Color Swatch Grid */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider font-mono">
                Curated Color Swatch Grid
              </span>
              <span className="text-[9px] text-stone-400">Click to apply instantly</span>
            </div>

            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {COLOR_SWATCH_GROUPS.map((group) => (
                <div key={group.name} className="space-y-1">
                  <span className="text-[9px] font-bold text-stone-400 font-mono uppercase">{group.name}</span>
                  <div className="grid grid-cols-8 gap-1.5">
                    {group.colors.map((c) => {
                      const isSelected = currentBgColor.toUpperCase() === c.toUpperCase() && !design.backgroundGradient;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => onChangeDesign({ backgroundColor: c, backgroundGradient: undefined, backgroundImage: undefined })}
                          className={`h-7 rounded-lg border transition hover:scale-110 cursor-pointer relative flex items-center justify-center ${
                            isSelected ? 'ring-2 ring-amber-500 border-amber-600 z-10 scale-105 shadow-sm' : 'border-stone-200 hover:border-stone-400'
                          }`}
                          style={{ backgroundColor: c }}
                          title={`${c}`}
                        >
                          {isSelected && <Check size={11} className={c.toUpperCase() === '#FFFFFF' || c.toUpperCase() === '#FEFAE0' ? 'text-stone-900' : 'text-white'} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GRADIENTS STUDIO (CUSTOM BUILDER + PRESETS) */}
      {activeTab === 'gradients' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Custom Gradient Builder */}
          <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200/80 space-y-3">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-stone-600 font-mono block">
              Custom Gradient Generator
            </span>

            <div className="grid grid-cols-2 gap-2">
              {/* Color 1 */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-stone-500 font-mono uppercase block">Start Color</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={gradColor1}
                    onChange={(e) => setGradColor1(e.target.value.toUpperCase())}
                    className="h-8 w-8 cursor-pointer rounded-lg border border-stone-300 bg-white p-0.5 overflow-hidden"
                  />
                  <input
                    type="text"
                    value={gradColor1}
                    onChange={(e) => setGradColor1(e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border border-stone-200 bg-white font-mono text-[10px] font-bold uppercase text-stone-900"
                  />
                </div>
              </div>

              {/* Color 2 */}
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-stone-500 font-mono uppercase block">End Color</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={gradColor2}
                    onChange={(e) => setGradColor2(e.target.value.toUpperCase())}
                    className="h-8 w-8 cursor-pointer rounded-lg border border-stone-300 bg-white p-0.5 overflow-hidden"
                  />
                  <input
                    type="text"
                    value={gradColor2}
                    onChange={(e) => setGradColor2(e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border border-stone-200 bg-white font-mono text-[10px] font-bold uppercase text-stone-900"
                  />
                </div>
              </div>
            </div>

            {/* Direction Selectors */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-bold text-stone-500 font-mono uppercase block">Gradient Flow Direction</span>
              <div className="flex gap-1 overflow-x-auto pb-1">
                {[
                  { label: '135° Diagonal', val: '135deg', type: 'linear' },
                  { label: '90° Down', val: '90deg', type: 'linear' },
                  { label: '45° Up', val: '45deg', type: 'linear' },
                  { label: '180° Top', val: '180deg', type: 'linear' },
                  { label: 'Radial Glow', val: 'center', type: 'radial' }
                ].map((d) => (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => {
                      setGradAngle(d.val);
                      setGradType(d.type as any);
                    }}
                    className={`px-2 py-1 rounded-lg text-[9px] font-mono font-bold whitespace-nowrap transition cursor-pointer ${
                      gradAngle === d.val && gradType === d.type
                        ? 'bg-amber-500 text-white shadow-3xs'
                        : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Apply Button & Live Swatch Preview */}
            <div className="flex items-center gap-2 pt-1">
              <div
                className="h-9 w-20 rounded-xl border border-stone-300 shadow-3xs shrink-0"
                style={{
                  background: gradType === 'linear'
                    ? `linear-gradient(${gradAngle}, ${gradColor1}, ${gradColor2})`
                    : `radial-gradient(circle at center, ${gradColor1} 0%, ${gradColor2} 100%)`
                }}
              />
              <button
                type="button"
                onClick={applyCustomGradient}
                className="flex-1 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition cursor-pointer shadow-3xs flex items-center justify-center gap-1.5"
              >
                <Paintbrush size={13} className="text-amber-400" />
                <span>Apply Custom Gradient</span>
              </button>
            </div>
          </div>

          {/* Preset Gradient Gallery Grid */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider font-mono block">
              Preset Gradient Gallery
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PRESET_GRADIENTS.map((p) => {
                const isSelected = design.backgroundGradient === p.value;
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => onChangeDesign({ backgroundGradient: p.value, backgroundImage: undefined })}
                    className={`h-11 rounded-xl border p-2 flex items-center justify-center text-[10px] font-extrabold text-stone-900 transition hover:scale-105 cursor-pointer shadow-3xs relative overflow-hidden ${
                      isSelected ? 'ring-2 ring-amber-500 border-amber-600 scale-[1.02]' : 'border-stone-200 hover:border-amber-300'
                    }`}
                    style={{ background: p.value }}
                  >
                    <span className="bg-white/70 backdrop-blur-xs px-2 py-0.5 rounded-md text-[9px] font-mono tracking-wide">
                      {p.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: GRIDS & PATTERNS */}
      {activeTab === 'patterns' && (
        <div className="space-y-3 animate-fadeIn">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider font-mono">
              Background Overlay Grid & Texture Styles
            </span>
            {design.backgroundPattern && design.backgroundPattern !== 'none' && (
              <button
                type="button"
                onClick={() => onChangeDesign({ backgroundPattern: 'none' })}
                className="text-[9px] text-red-600 hover:text-red-800 font-bold bg-red-50 px-2 py-0.5 rounded transition"
              >
                Clear Pattern
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PATTERN_OPTIONS.map((pat) => {
              const isSelected = (design.backgroundPattern || 'none') === pat.id;
              return (
                <button
                  key={pat.id}
                  type="button"
                  onClick={() => onChangeDesign({ backgroundPattern: pat.id })}
                  className={`h-16 rounded-xl border p-2 flex flex-col items-center justify-center gap-1 transition cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? 'ring-2 ring-amber-500 border-amber-500 bg-amber-50/50'
                      : 'border-stone-200 hover:border-amber-300 bg-white'
                  }`}
                >
                  <div className={`w-full h-8 rounded-lg border border-stone-200 relative ${pat.class || 'bg-stone-50'}`} />
                  <span className="text-[9px] font-bold text-stone-700 font-mono truncate w-full text-center">
                    {pat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ART & PHOTOS */}
      {activeTab === 'art' && presetImages && presetImages.length > 0 && (
        <div className="space-y-3 animate-fadeIn">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider font-mono">
              Contextual Background Art
            </span>
            {design.backgroundImage && (
              <button
                type="button"
                onClick={() => onChangeDesign({ backgroundImage: undefined })}
                className="text-[9px] text-red-600 hover:text-red-800 font-bold bg-red-50 px-2 py-0.5 rounded transition"
              >
                Remove Art
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {presetImages.map((bgArt) => {
              const isSelected = design.backgroundImage === bgArt.url;
              return (
                <button
                  key={bgArt.name}
                  type="button"
                  onClick={() => onChangeDesign({ backgroundImage: bgArt.url })}
                  className={`h-16 rounded-xl border overflow-hidden relative group transition duration-150 cursor-pointer shadow-3xs ${
                    isSelected ? 'ring-2 ring-amber-500 border-amber-500 scale-[1.02]' : 'border-stone-200 hover:border-amber-300'
                  }`}
                >
                  <img
                    src={bgArt.thumb}
                    alt={bgArt.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent flex items-end p-1.5">
                    <span className="text-[9px] font-bold text-white leading-tight line-clamp-1">{bgArt.name}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {onUploadCustomImage && (
            <div className="pt-2 border-t border-stone-100">
              <label className="w-full py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-800 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer">
                <Upload size={13} className="text-amber-600" />
                <span>Upload Custom Photo Background</span>
                <input type="file" accept="image/*" onChange={onUploadCustomImage} className="hidden" />
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ColorAndStyleStudio;
