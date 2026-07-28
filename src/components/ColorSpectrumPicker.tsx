import React, { useState, useEffect, useRef } from 'react';
import { Palette } from 'lucide-react';

interface ColorSpectrumPickerProps {
  color: string;
  onChange: (hexColor: string) => void;
  label?: string;
}

// Convert HSV to Hex
function hsvToHex(h: number, s: number, v: number): string {
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const val = Math.max(0, Math.min(100, v)) / 100;
  const c = val * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = val - c;
  let r = 0, g = 0, b = 0;
  if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
  else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
  else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
  else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
  else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
  else if (h >= 300 && h <= 360) { r = c; g = 0; b = x; }
  
  const rHex = Math.round((r + m) * 255).toString(16).padStart(2, '0');
  const gHex = Math.round((g + m) * 255).toString(16).padStart(2, '0');
  const bHex = Math.round((b + m) * 255).toString(16).padStart(2, '0');
  return `#${rHex}${gHex}${bHex}`.toUpperCase();
}

// Convert Hex to HSV
function hexToHsv(hex: string): { h: number; s: number; v: number } {
  let cleanHex = hex.replace('#', '').trim();
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map(c => c + c).join('');
  }
  if (cleanHex.length !== 6) return { h: 0, s: 0, v: 100 };

  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : Math.round((delta / max) * 100);
  const v = Math.round(max * 100);

  return { h, s, v };
}

export default function ColorSpectrumPicker({
  color,
  onChange,
  label = 'Color'
}: ColorSpectrumPickerProps) {
  const safeColor = color && color.startsWith('#') ? color : '#FFFFFF';
  const [hsv, setHsv] = useState(() => hexToHsv(safeColor));
  const [hexInput, setHexInput] = useState(safeColor);
  const isDraggingRef = useRef(false);
  const spectrumBoxRef = useRef<HTMLDivElement>(null);

  // Synchronize internal HSV state when prop color changes externally
  useEffect(() => {
    if (!isDraggingRef.current) {
      setHsv(hexToHsv(safeColor));
      setHexInput(safeColor);
    }
  }, [safeColor]);

  const updateColorFromHsv = (newHsv: { h: number; s: number; v: number }) => {
    setHsv(newHsv);
    const newHex = hsvToHex(newHsv.h, newHsv.s, newHsv.v);
    setHexInput(newHex);
    onChange(newHex);
  };

  // Drag handler for 2D Saturation / Value Box
  const handleBoxInteraction = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    if (!spectrumBoxRef.current) return;
    const rect = spectrumBoxRef.current.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

    const s = Math.round((x / rect.width) * 100);
    const v = Math.round((1 - y / rect.height) * 100);

    updateColorFromHsv({ ...hsv, s, v });
  };

  const handleBoxMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    isDraggingRef.current = true;
    handleBoxInteraction(e);

    const handleMove = (evt: MouseEvent | TouchEvent) => {
      if (isDraggingRef.current) {
        handleBoxInteraction(evt);
      }
    };

    const handleEnd = () => {
      isDraggingRef.current = false;
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleEnd);
  };

  const handleHexInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    setHexInput(val);
    if (!val.startsWith('#')) val = '#' + val;
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      const formatted = val.toUpperCase();
      setHsv(hexToHsv(formatted));
      onChange(formatted);
    }
  };

  const pureHueHex = hsvToHex(hsv.h, 100, 100);

  return (
    <div className="bg-white border border-stone-200 p-3.5 rounded-2xl shadow-2xs space-y-3 max-w-md w-full">
      {/* Label and Hex Display */}
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-extrabold uppercase font-mono text-stone-700 flex items-center gap-1.5">
          <Palette size={13} className="text-amber-600" />
          <span>{label}</span>
        </label>
        <div className="flex items-center gap-2">
          {/* Swatch Preview */}
          <div 
            className="w-5 h-5 rounded-md border border-stone-300 shadow-3xs" 
            style={{ backgroundColor: hexInput.startsWith('#') ? hexInput : safeColor }}
          />
          {/* Hex Input */}
          <input
            type="text"
            value={hexInput}
            onChange={handleHexInputChange}
            className="w-20 px-2 py-0.5 font-mono text-xs font-bold text-stone-900 border border-stone-200 rounded-lg bg-stone-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-400 uppercase text-center"
            placeholder="#FFFFFF"
            maxLength={7}
          />
          {/* Native Wheel Trigger */}
          <div className="relative group shrink-0">
            <input
              type="color"
              value={hexInput.startsWith('#') && hexInput.length === 7 ? hexInput : '#FFFFFF'}
              onChange={(e) => {
                const hex = e.target.value.toUpperCase();
                setHsv(hexToHsv(hex));
                setHexInput(hex);
                onChange(hex);
              }}
              className="w-7 h-7 rounded-lg border border-amber-400 p-0 cursor-pointer overflow-hidden shadow-3xs hover:scale-105 transition"
              title="Click to open OS 16M Color Wheel"
            />
          </div>
        </div>
      </div>

      {/* 2D RGB Saturation / Brightness Area */}
      <div
        ref={spectrumBoxRef}
        onMouseDown={handleBoxMouseDown}
        onTouchStart={handleBoxMouseDown}
        className="relative h-32 w-full rounded-xl cursor-crosshair overflow-hidden border border-stone-300 shadow-inner select-none touch-none"
        style={{ backgroundColor: pureHueHex }}
      >
        {/* White gradient (Left to Right) */}
        <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent pointer-events-none" />
        {/* Black gradient (Top to Bottom) */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black pointer-events-none" />
        
        {/* Selector Thumb Pointer */}
        <div
          className="absolute w-4 h-4 rounded-full border-2 border-white shadow-md transform -translate-x-1/2 -translate-y-1/2 pointer-events-none ring-1 ring-black/40"
          style={{
            left: `${hsv.s}%`,
            top: `${100 - hsv.v}%`,
            backgroundColor: hsvToHex(hsv.h, hsv.s, hsv.v)
          }}
        />
      </div>

      {/* Hue Rainbow Spectrum Slider (0° - 360°) */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-[9px] font-mono font-bold text-stone-400 uppercase">
          <span>RGB Hue Spectrum</span>
          <span>{hsv.h}°</span>
        </div>
        <input
          type="range"
          min="0"
          max="360"
          value={hsv.h}
          onChange={(e) => updateColorFromHsv({ ...hsv, h: parseInt(e.target.value) })}
          className="w-full h-3.5 rounded-lg appearance-none cursor-pointer border border-stone-200"
          style={{
            background: 'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)'
          }}
          title="Slide to change Hue across RGB spectrum"
        />
      </div>

    </div>
  );
}
