import React, { useState } from 'react';
import { Pipette, Paintbrush, Grid, Palette, Image as ImageIcon, Check, Sliders, Eye, Sun, Droplet, RotateCcw, Trash2 } from 'lucide-react';
import { CardDesign, UserPhoto } from '../types';
import ColorSpectrumPicker from './ColorSpectrumPicker';

interface ColorAndStyleStudioProps {
  design: CardDesign;
  onChangeDesign: (updated: Partial<CardDesign>) => void;
  presetImages?: { name: string; url: string; thumb: string }[];
  onUploadCustomImage?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  userPhotos?: UserPhoto[];
}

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
  onUploadCustomImage,
  userPhotos = []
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
      } catch {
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

  const currentBgColor = design.backgroundColor || '#FFFFFF';

  return (
    <div className="space-y-4">
      {/* BACKGROUND IMAGE FINE-TUNING CONTROLS (Displayed when background image is active) */}
      {design.backgroundImage && (
        <div className="bg-stone-900 text-white p-4 rounded-2xl border border-stone-800 space-y-3.5 shadow-md animate-fadeIn">
          <div className="flex items-center justify-between border-b border-stone-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Sliders size={15} className="text-amber-400" />
              <div>
                <h4 className="text-xs font-bold text-white">Background Image Adjustments</h4>
                <p className="text-[10px] text-stone-400">Fine-tune opacity, blur, and lighting to make text pop</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onChangeDesign({ backgroundImage: undefined })}
              className="px-2.5 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 hover:text-white text-[10px] font-bold transition flex items-center gap-1 border border-rose-800 cursor-pointer"
            >
              <Trash2 size={11} />
              <span>Remove Image</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* Image Opacity Slider */}
            <div className="space-y-1 bg-stone-800/60 p-2.5 rounded-xl border border-stone-700/50">
              <div className="flex justify-between items-center text-[10px] font-bold text-stone-300">
                <span className="flex items-center gap-1"><Eye size={11} className="text-amber-400" /> Image Opacity</span>
                <span className="font-mono text-amber-400">{design.backgroundImageOpacity ?? 100}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={design.backgroundImageOpacity ?? 100}
                onChange={(e) => onChangeDesign({ backgroundImageOpacity: Number(e.target.value) })}
                className="w-full h-1.5 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Background Blur Slider */}
            <div className="space-y-1 bg-stone-800/60 p-2.5 rounded-xl border border-stone-700/50">
              <div className="flex justify-between items-center text-[10px] font-bold text-stone-300">
                <span className="flex items-center gap-1"><Droplet size={11} className="text-amber-400" /> Soft Blur</span>
                <span className="font-mono text-amber-400">{design.backgroundImageBlur ?? 0}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                value={design.backgroundImageBlur ?? 0}
                onChange={(e) => onChangeDesign({ backgroundImageBlur: Number(e.target.value) })}
                className="w-full h-1.5 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Brightness Slider */}
            <div className="space-y-1 bg-stone-800/60 p-2.5 rounded-xl border border-stone-700/50">
              <div className="flex justify-between items-center text-[10px] font-bold text-stone-300">
                <span className="flex items-center gap-1"><Sun size={11} className="text-amber-400" /> Brightness</span>
                <span className="font-mono text-amber-400">{design.backgroundImageBrightness ?? 100}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={150}
                value={design.backgroundImageBrightness ?? 100}
                onChange={(e) => onChangeDesign({ backgroundImageBrightness: Number(e.target.value) })}
                className="w-full h-1.5 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            {/* Background Fit Selector & Reset */}
            <div className="space-y-1 bg-stone-800/60 p-2.5 rounded-xl border border-stone-700/50 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-stone-300 block">Background Display Fit</span>
              <div className="flex items-center gap-2">
                <select
                  value={design.backgroundImageFit || 'cover'}
                  onChange={(e) => onChangeDesign({ backgroundImageFit: e.target.value as 'cover' | 'contain' | 'tile' })}
                  className="flex-1 bg-stone-900 border border-stone-700 text-stone-200 text-[11px] font-bold rounded-lg px-2 py-1 cursor-pointer"
                >
                  <option value="cover">Fill Canvas (Cover)</option>
                  <option value="contain">Fit Full Image (Contain)</option>
                  <option value="tile">Repeat Pattern (Tile)</option>
                </select>
                <button
                  type="button"
                  onClick={() => onChangeDesign({
                    backgroundImageOpacity: 100,
                    backgroundImageBlur: 0,
                    backgroundImageBrightness: 100,
                    backgroundImageContrast: 100,
                    backgroundImageFit: 'cover'
                  })}
                  className="p-1.5 bg-stone-700 hover:bg-stone-600 text-stone-200 rounded-lg transition"
                  title="Reset image adjustments"
                >
                  <RotateCcw size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex bg-stone-100 p-1 rounded-2xl border border-stone-200/80 gap-1 text-xs font-bold text-stone-600 overflow-x-auto no-scrollbar whitespace-nowrap min-w-0 w-full max-w-full">
        <button
          type="button"
          onClick={() => setActiveTab('solid')}
          className={`shrink-0 sm:flex-1 py-1.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'solid' ? 'bg-white text-stone-900 shadow-3xs font-extrabold' : 'hover:text-stone-900'
          }`}
        >
          <Palette size={13} className="text-amber-600" />
          <span>Color</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('gradients')}
          className={`shrink-0 sm:flex-1 py-1.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'gradients' ? 'bg-white text-stone-900 shadow-3xs font-extrabold' : 'hover:text-stone-900'
          }`}
        >
          <Paintbrush size={13} className="text-amber-600" />
          <span>Gradients</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('patterns')}
          className={`shrink-0 sm:flex-1 py-1.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'patterns' ? 'bg-white text-stone-900 shadow-3xs font-extrabold' : 'hover:text-stone-900'
          }`}
        >
          <Grid size={13} className="text-amber-600" />
          <span>Patterns</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('art')}
          className={`shrink-0 sm:flex-1 py-1.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'art' ? 'bg-white text-stone-900 shadow-3xs font-extrabold' : 'hover:text-stone-900'
          }`}
        >
          <ImageIcon size={13} className="text-amber-600" />
          <span>Art & Photos</span>
        </button>
      </div>

      {/* TAB 1: SOLID COLOR SPECTRUM PICKER (NO STOCK COLORS, FULL RGB SPECTRUM & WHITE-TO-BLACK GRADIENT) */}
      {activeTab === 'solid' && (
        <div className="space-y-4 animate-fadeIn">
          {design.backgroundGradient && (
            <div className="flex justify-between items-center bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-xs">
              <span className="text-amber-900 font-medium">Card is using a background gradient.</span>
              <button
                type="button"
                onClick={() => onChangeDesign({ backgroundGradient: undefined })}
                className="text-[10px] text-amber-800 font-bold bg-amber-200 hover:bg-amber-300 px-2.5 py-1 rounded-lg transition"
              >
                Switch to Solid Color
              </button>
            </div>
          )}

          <ColorSpectrumPicker
            label="Background Color"
            color={currentBgColor}
            onChange={(hexColor) => onChangeDesign({ backgroundColor: hexColor, backgroundGradient: undefined, backgroundImage: undefined })}
          />

          {isEyeDropperSupported && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handlePickEyeDropper('bg')}
                className="px-3.5 py-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-3xs"
                title="Pick color from anywhere on screen with EyeDropper"
              >
                <Pipette size={14} className="text-amber-400" />
                <span>Screen EyeDropper</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GRADIENTS STUDIO (CUSTOM BUILDER + PRESETS) */}
      {activeTab === 'gradients' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Custom Gradient Generator */}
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
                    onChange={(e) => setGradColor1(e.target.value.toUpperCase())}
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
                    onChange={(e) => setGradColor2(e.target.value.toUpperCase())}
                    className="w-full px-2 py-1 rounded-lg border border-stone-200 bg-white font-mono text-[10px] font-bold uppercase text-stone-900"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <select
                value={gradType}
                onChange={(e) => setGradType(e.target.value as 'linear' | 'radial')}
                className="rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-800"
              >
                <option value="linear">Linear Gradient</option>
                <option value="radial">Radial Gradient</option>
              </select>

              {gradType === 'linear' && (
                <select
                  value={gradAngle}
                  onChange={(e) => setGradAngle(e.target.value)}
                  className="rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-800"
                >
                  <option value="0deg">0° (Up)</option>
                  <option value="90deg">90° (Right)</option>
                  <option value="135deg">135deg (Diagonal)</option>
                  <option value="180deg">180deg (Down)</option>
                  <option value="270deg">270deg (Left)</option>
                </select>
              )}

              <button
                type="button"
                onClick={applyCustomGradient}
                className="flex-1 py-1.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 font-bold text-xs shadow-3xs cursor-pointer transition"
              >
                Apply Custom Gradient
              </button>
            </div>
          </div>

          {/* Preset Gradients */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-stone-500 font-mono block">
              Preset Color Gradients
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[220px] overflow-y-auto pr-1">
              {PRESET_GRADIENTS.map((grad) => {
                const isSelected = design.backgroundGradient === grad.value;
                return (
                  <button
                    key={grad.name}
                    type="button"
                    onClick={() => onChangeDesign({ backgroundGradient: grad.value, backgroundImage: undefined })}
                    className={`h-12 rounded-xl border p-2 text-left transition flex items-end justify-between cursor-pointer relative overflow-hidden ${
                      isSelected ? 'ring-2 ring-amber-500 border-amber-600 shadow-sm' : 'border-stone-200 hover:border-stone-400'
                    }`}
                    style={{ background: grad.value }}
                  >
                    <span className="text-[10px] font-bold text-stone-900 bg-white/85 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs">
                      {grad.name}
                    </span>
                    {isSelected && (
                      <span className="bg-amber-500 text-stone-950 p-1 rounded-full">
                        <Check size={10} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PATTERNS */}
      {activeTab === 'patterns' && (
        <div className="space-y-3 animate-fadeIn">
          <span className="text-[10px] uppercase tracking-wider font-extrabold text-stone-500 font-mono block">
            Grid & Mesh Overlays
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[260px] overflow-y-auto pr-1">
            {PATTERN_OPTIONS.map((pat) => {
              const isSelected = (design.backgroundPattern || 'none') === pat.id;
              return (
                <button
                  key={pat.id}
                  type="button"
                  onClick={() => onChangeDesign({ backgroundPattern: pat.id })}
                  className={`h-16 rounded-xl border p-2 flex flex-col justify-between transition cursor-pointer relative ${
                    isSelected ? 'ring-2 ring-amber-500 border-amber-600 bg-amber-50/20' : 'border-stone-200 hover:border-stone-400 bg-stone-50'
                  }`}
                >
                  <div className={`w-full h-8 rounded-lg border border-stone-200 relative overflow-hidden ${pat.class}`}>
                    {pat.id === 'none' && <span className="text-[9px] text-stone-400 font-mono flex items-center justify-center h-full">None</span>}
                  </div>
                  <div className="flex justify-between items-center w-full">
                    <span className="text-[10px] font-bold text-stone-800 truncate">{pat.name}</span>
                    {isSelected && <Check size={12} className="text-amber-600 shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ART & PHOTOS */}
      {activeTab === 'art' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Top Upload bar */}
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-stone-500 font-mono">
              Background Art & Photos
            </span>
            <label className="text-[10px] font-bold text-stone-950 bg-amber-400 hover:bg-amber-500 px-3 py-1 rounded-lg transition cursor-pointer shadow-3xs flex items-center gap-1">
              <span>+ Upload Background Image</span>
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = (ev) => {
                    const raw = ev.target?.result as string;
                    if (raw) onChangeDesign({ backgroundImage: raw });
                  };
                  reader.readAsDataURL(file);
                  e.target.value = '';
                }} 
                className="hidden" 
              />
            </label>
          </div>

          {/* USER UPLOADED PHOTOS (IF ANY) */}
          {userPhotos && userPhotos.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-amber-800 font-mono block">
                Your Uploaded Photos
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-36 overflow-y-auto pr-1">
                {userPhotos.map((photo) => {
                  const isSelected = design.backgroundImage === photo.url;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => onChangeDesign({ backgroundImage: photo.url })}
                      className={`h-16 rounded-xl border overflow-hidden transition relative cursor-pointer group bg-stone-100 ${
                        isSelected ? 'ring-2 ring-amber-500 border-amber-600' : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt={photo.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent p-1 flex items-end justify-between">
                        <span className="text-[8px] font-bold text-white truncate max-w-[80%]">{photo.title}</span>
                        {isSelected && <Check size={10} className="text-amber-400 shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* PRESET ART GALLERY */}
          {presetImages && presetImages.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-stone-500 font-mono block">
                Preset Background Textures & Art
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[220px] overflow-y-auto pr-1 w-full max-w-full">
                {presetImages.map((art) => {
                  const isSelected = design.backgroundImage === art.url;
                  return (
                    <button
                      key={art.name}
                      type="button"
                      onClick={() => onChangeDesign({ backgroundImage: art.url })}
                      className={`h-20 rounded-xl border overflow-hidden transition relative cursor-pointer group bg-stone-100 ${
                        isSelected ? 'ring-2 ring-amber-500 border-amber-600' : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <img
                        src={art.thumb || art.url}
                        alt={art.name}
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (target.src !== art.url && art.url) {
                            target.src = art.url;
                          } else {
                            target.style.opacity = '0';
                          }
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent p-1.5 flex items-end justify-between">
                        <span className="text-[9px] font-bold text-white truncate max-w-[80%]">{art.name}</span>
                        {isSelected && <Check size={12} className="text-amber-400 shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
