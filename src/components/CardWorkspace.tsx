import React, { useRef, useState, useEffect } from 'react';
import { Trash2, Shuffle, Plus, Layers, Type, Smile, Image as ImageIcon, Sparkles, Scale, Maximize, RotateCcw } from 'lucide-react';
import { CardDesign, CardElement, CardOccasion } from '../types';
import { FONTS_LIST, STICKERS_GALLERY, RATIO_PROFILES } from '../constants';
import { getEmojiSvgUrl } from '../utils';
import EmojiImage from './EmojiImage';

interface CardWorkspaceProps {
  design: CardDesign;
  onUpdateDesign: (newDesign: CardDesign) => void;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
}

export default function CardWorkspace({
  design,
  onUpdateDesign,
  selectedElementId,
  onSelectElement
}: CardWorkspaceProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);

  const currentRatio = design.aspectRatio || 'landscape';
  const profile = RATIO_PROFILES[currentRatio] || RATIO_PROFILES.landscape;

  // Dynamically scale the fixed size layout space to perfectly preserve proportions on any device width
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const containerWidth = entry.contentRect.width;
        setScale(containerWidth / profile.editorWidth);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [profile.editorWidth]);
  
  // Dragging state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragStartRef = useRef<{ clientX: number; clientY: number; elX: number; elY: number }>({
    clientX: 0,
    clientY: 0,
    elX: 50,
    elY: 50
  });

  // Native touch prevention for browser bouncing/kinetic viewport scroll
  useEffect(() => {
    const cardEl = cardRef.current;
    if (!cardEl) return;

    const handlePreventScroll = (e: TouchEvent) => {
      if (draggingId) {
        if (e.cancelable) {
          e.preventDefault();
        }
      }
    };

    // Use passive: false to allow e.preventDefault() to work during active drag
    cardEl.addEventListener('touchmove', handlePreventScroll, { passive: false });
    cardEl.addEventListener('touchstart', handlePreventScroll, { passive: false });
    
    return () => {
      cardEl.removeEventListener('touchmove', handlePreventScroll);
      cardEl.removeEventListener('touchstart', handlePreventScroll);
    };
  }, [draggingId]);

  // Handle drag mechanics
  const handleElementMouseDown = (e: React.MouseEvent, el: CardElement) => {
    e.stopPropagation(); // Avoid deselection
    onSelectElement(el.id);
    
    setDraggingId(el.id);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      elX: el.x,
      elY: el.y
    };
  };

  const handleElementTouchStart = (e: React.TouchEvent, el: CardElement) => {
    e.stopPropagation();
    onSelectElement(el.id);
    
    const touch = e.touches[0];
    setDraggingId(el.id);
    dragStartRef.current = {
      clientX: touch.clientX,
      clientY: touch.clientY,
      elX: el.x,
      elY: el.y
    };
  };

  // Move element
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingId || !cardRef.current) return;
    
    const cardRect = cardRef.current.getBoundingClientRect();
    const deltaXPixels = e.clientX - dragStartRef.current.clientX;
    const deltaYPixels = e.clientY - dragStartRef.current.clientY;

    // Convert pixel delta to percentage
    const deltaXPercent = (deltaXPixels / cardRect.width) * 100;
    const deltaYPercent = (deltaYPixels / cardRect.height) * 100;

    let targetX = dragStartRef.current.elX + deltaXPercent;
    let targetY = dragStartRef.current.elY + deltaYPercent;

    // Bounds constraint (0 to 100)
    targetX = Math.max(5, Math.min(95, targetX));
    targetY = Math.max(5, Math.min(95, targetY));

    // Update in design array
    updateElementPosition(draggingId, targetX, targetY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!draggingId || !cardRef.current) return;
    
    // Prevent document scrolling/bouncing during drag operations
    if (e.cancelable) {
      e.preventDefault();
    }
    
    const touch = e.touches[0];
    const cardRect = cardRef.current.getBoundingClientRect();
    const deltaXPixels = touch.clientX - dragStartRef.current.clientX;
    const deltaYPixels = touch.clientY - dragStartRef.current.clientY;

    const deltaXPercent = (deltaXPixels / cardRect.width) * 100;
    const deltaYPercent = (deltaYPixels / cardRect.height) * 100;

    let targetX = dragStartRef.current.elX + deltaXPercent;
    let targetY = dragStartRef.current.elY + deltaYPercent;

    targetX = Math.max(5, Math.min(95, targetX));
    targetY = Math.max(5, Math.min(95, targetY));

    updateElementPosition(draggingId, targetX, targetY);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
  };

  const updateElementPosition = (id: string, x: number, y: number) => {
    const updatedElements = design.elements.map((el) =>
      el.id === id ? { ...el, x, y } : el
    );
    onUpdateDesign({ ...design, elements: updatedElements });
  };

  // Element actions
  const handleDeleteElement = (id: string) => {
    const updatedElements = design.elements.filter((el) => el.id !== id);
    onUpdateDesign({ ...design, elements: updatedElements });
    if (selectedElementId === id) {
      onSelectElement(null);
    }
  };

  const handleBringToFront = (id: string) => {
    const maxZ = Math.max(...design.elements.map((el) => el.zIndex), 0);
    const updatedElements = design.elements.map((el) =>
      el.id === id ? { ...el, zIndex: maxZ + 1 } : el
    );
    onUpdateDesign({ ...design, elements: updatedElements });
  };

  const handleSendToBack = (id: string) => {
    const minZ = Math.min(...design.elements.map((el) => el.zIndex), 0);
    const updatedElements = design.elements.map((el) =>
      el.id === id ? { ...el, zIndex: Math.max(0, minZ - 1) } : el
    );
    onUpdateDesign({ ...design, elements: updatedElements });
  };

  // Find currently selected element values
  const activeElement = design.elements.find((el) => el.id === selectedElementId);

  // Update properties
  const handleUpdateActiveElement = (properties: Partial<CardElement>) => {
    if (!selectedElementId) return;
    const updatedElements = design.elements.map((el) =>
      el.id === selectedElementId ? { ...el, ...properties } : el
    );
    onUpdateDesign({ ...design, elements: updatedElements });
  };

  // Helpers to fetch classes
  const getFontFamilyClass = (fontId: string) => {
    const font = FONTS_LIST.find((f) => f.id === fontId);
    return font ? font.styleName : 'font-sans';
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start text-[#4b2a33]" onMouseUp={handleDragEnd}>
      
      {/* LEFT: WORKSPACE FRAME (8/12 widths) */}
      <div className="lg:col-span-8 flex flex-col items-center">
        
        {/* Workspace instruction banners */}
        <div className="mb-3.5 w-full bg-white/70 backdrop-blur-md border border-pink-100 py-2.5 px-4 rounded-xl flex items-center justify-between text-xs text-pink-850 shadow-sm shadow-pink-100/10">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-pink-450 animate-pulse" />
            <span>Click any text layer inside the card below to select, drag, or edit!</span>
          </div>
          {selectedElementId && (
            <button
              onClick={() => onSelectElement(null)}
              className="text-pink-600 font-bold hover:underline cursor-pointer"
            >
              Clear selection
            </button>
          )}
        </div>

        {/* Precise Aspect Ratio and Resolution indicator */}
        <div className="mb-3 w-full flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-pink-700 bg-[#fffdfa]/60 backdrop-blur-md px-4 py-2 rounded-xl border border-pink-100 shadow-sm shadow-pink-100/10">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white bg-pink-450 px-2 py-0.5 rounded text-[9px] tracking-wider uppercase">Proportions: {profile.label}</span>
            <span>Layout Draft Size: <strong className="text-pink-950 font-bold">{profile.editorWidth} × {profile.editorHeight} px</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Download Resolution: <strong className="text-emerald-800 font-bold">{profile.editorWidth * 3} × {profile.editorHeight * 3} px (3x HD print output)</strong></span>
          </div>
        </div>

        {/* Card composit base scaling container */}
        <div 
          ref={containerRef}
          className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-white/20 select-none touch-none"
          style={{ aspectRatio: `${profile.editorWidth} / ${profile.editorHeight}` }}
        >
          <div 
            ref={cardRef}
            id="preciouswishes-print-card"
            className="absolute left-0 top-0 overflow-hidden rounded-2xl shadow-lg border-[16px] border-white select-none touch-none select-none transition-shadow"
            style={{
              width: `${profile.editorWidth}px`,
              height: `${profile.editorHeight}px`,
              background: design.backgroundColor,
              backgroundImage: design.backgroundGradient ? design.backgroundGradient : undefined,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            onMouseMove={handleMouseMove}
            onTouchMove={handleTouchMove}
            onMouseUp={handleDragEnd}
            onTouchEnd={handleDragEnd}
            onClick={() => onSelectElement(null)} // Click canvas blank to deselect
          >
            {/* Background patterns overlay */}
            {design.backgroundPattern === 'dots' && (
              <div className="pointer-events-none absolute inset-0 pattern-dots" />
            )}
            {design.backgroundPattern === 'dots-white' && (
              <div className="pointer-events-none absolute inset-0 pattern-dots-white" />
            )}
            {design.backgroundPattern === 'stripes' && (
              <div className="pointer-events-none absolute inset-0 pattern-stripes animate-pulse duration-10000" />
            )}
            {design.backgroundPattern === 'stripes-white' && (
              <div className="pointer-events-none absolute inset-0 pattern-stripes-white" />
            )}

            {/* RENDER CARD COMPLEX ELEMENTS */}
            {design.elements.map((el) => {
              const isSelected = el.id === selectedElementId;
              const fontClass = el.type === 'text' ? getFontFamilyClass(el.fontFamily || 'font-sans') : '';
              
              return (
                <div
                  key={el.id}
                  onMouseDown={(e) => handleElementMouseDown(e, el)}
                  onTouchStart={(e) => handleElementTouchStart(e, el)}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    left: `${el.x}%`,
                    top: `${el.y}%`,
                    zIndex: el.zIndex,
                    transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`,
                  }}
                  className={`absolute cursor-pointer p-2 transition-all select-none touch-none ${
                    isSelected 
                      ? 'ring-2 ring-pink-400 ring-offset-2 rounded-lg bg-pink-100/30 backdrop-blur-[1px]' 
                      : 'hover:ring-1 hover:ring-pink-200 rounded'
                  }`}
                >
                  {el.type === 'text' ? (
                    <p
                      style={{
                        fontSize: `${el.fontSize || 16}px`,
                        color: el.color || '#334155',
                        textAlign: el.align || 'center',
                      }}
                      className={`${fontClass} leading-snug whitespace-pre-wrap max-w-[280px] ${el.bold ? 'font-bold' : ''} ${el.italic ? 'italic' : ''}`}
                    >
                      {el.text || 'Type Message...'}
                    </p>
                  ) : el.type === 'sticker' ? (
                    <div
                      style={{
                        width: `${el.fontSize || 40}px`,
                        height: `${el.fontSize || 40}px`,
                      }}
                      className="flex items-center justify-center select-none"
                    >
                      <EmojiImage
                        emoji={el.src}
                        className="max-w-full max-h-full object-contain pointer-events-none select-none"
                      />
                    </div>
                  ) : el.type === 'image' ? (
                    <div
                      style={{
                        width: `${el.width || 120}px`,
                        height: `${el.height || 100}px`,
                        borderRadius: `${el.borderRadius || 0}px`
                      }}
                      className="overflow-hidden border border-pink-100 shadow-sm"
                    >
                      <img
                        src={el.src}
                        alt="Card Element"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover pointer-events-none"
                      />
                    </div>
                  ) : null}

                  {/* Selected resizing/rotation border handler visually */}
                  {isSelected && (
                    <div className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-pink-500 text-[8px] font-bold text-white shadow">
                      ✨
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT: PROPERTIES & STYLES (4/12 widths) */}
      <div className="lg:col-span-4 space-y-4">
        
        {activeElement ? (
          /* Element properties widget drawer */
          <div className="rounded-2xl border border-pink-200/50 bg-white/70 backdrop-blur-md p-5 shadow-sm space-y-4 animate-fadeIn text-[#4b2a33]">
            <div className="flex items-center justify-between border-b border-pink-100 pb-3">
              <div className="flex gap-2 items-center">
                <span className="rounded-md bg-pink-50 p-1.5 text-pink-600 border border-pink-100">
                  {activeElement.type === 'text' ? <Type size={14} /> : <Smile size={14} />}
                </span>
                <span className="text-xs font-bold text-pink-950 capitalize font-playfair">
                  {activeElement.type} layer parameters
                </span>
              </div>
              <button
                onClick={() => handleDeleteElement(activeElement.id)}
                className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                title="Delete item"
              >
                <Trash2 size={16} />
              </button>
            </div>

            {/* Properties specific to Type Text */}
            {activeElement.type === 'text' && (
              <div className="space-y-4 text-xs text-pink-905">
                {/* Text Content */}
                <div>
                  <label className="block font-bold text-pink-850 mb-1">Message Content</label>
                  <textarea
                    rows={3}
                    value={activeElement.text || ''}
                    onChange={(e) => handleUpdateActiveElement({ text: e.target.value })}
                    className="w-full rounded-xl border border-pink-200/40 bg-white/80 p-2.5 text-pink-950 focus:border-pink-400 focus:outline-none focus:bg-white transition-colors"
                  />
                </div>

                {/* Typography Selector */}
                <div>
                  <label className="block font-bold text-pink-850 mb-1">Font Pairings</label>
                  <select
                    value={activeElement.fontFamily || 'font-sans'}
                    onChange={(e) => handleUpdateActiveElement({ fontFamily: e.target.value })}
                    className="w-full rounded-xl border border-pink-200/40 bg-white text-pink-950 p-2 focus:border-pink-400 focus:outline-none transition-colors"
                  >
                    {FONTS_LIST.map((font) => (
                      <option key={font.id} value={font.styleName} className="bg-white text-pink-950">
                        {font.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* FontSize Slider */}
                <div>
                  <div className="flex justify-between font-bold text-pink-850 mb-1">
                    <span>Font Size</span>
                    <span>{activeElement.fontSize || 16}px</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="64"
                    value={activeElement.fontSize || 16}
                    onChange={(e) => handleUpdateActiveElement({ fontSize: parseInt(e.target.value) })}
                    className="w-full h-1 bg-pink-100 rounded accent-pink-500 cursor-pointer"
                  />
                </div>

                {/* Text Align & Styles */}
                <div className="grid grid-cols-2 gap-3.5 bg-pink-50/40 p-2.5 rounded-xl border border-pink-100">
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-pink-700/80 mb-1">Align</span>
                    <div className="flex gap-1">
                      {['left', 'center', 'right'].map((al) => (
                        <button
                          key={al}
                          onClick={() => handleUpdateActiveElement({ align: al as any })}
                          className={`rounded px-1.5 py-1 text-[10px] font-bold uppercase cursor-pointer ${
                            activeElement.align === al
                              ? 'bg-pink-400 text-white shadow-sm'
                              : 'bg-white hover:bg-pink-50 text-pink-700 border border-pink-100'
                          }`}
                        >
                          {al[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[10px] uppercase font-bold text-pink-700/80 mb-1">Format</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleUpdateActiveElement({ bold: !activeElement.bold })}
                        className={`rounded px-1.5 py-1 text-[10px] font-bold cursor-pointer ${
                          activeElement.bold
                            ? 'bg-pink-400 text-white shadow-sm'
                            : 'bg-white hover:bg-pink-50 text-pink-700 border border-pink-100'
                        }`}
                      >
                        B
                      </button>
                      <button
                        onClick={() => handleUpdateActiveElement({ italic: !activeElement.italic })}
                        className={`rounded px-1.5 py-1 text-[10px] font-bold italic cursor-pointer ${
                          activeElement.italic
                            ? 'bg-pink-400 text-white shadow-sm'
                            : 'bg-white hover:bg-pink-50 text-pink-700 border border-pink-100'
                        }`}
                      >
                        I
                      </button>
                    </div>
                  </div>
                </div>

                {/* Text Color Picker */}
                <div>
                  <label className="block font-bold text-pink-850 mb-1">Text Color</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={activeElement.color || '#334155'}
                      onChange={(e) => handleUpdateActiveElement({ color: e.target.value })}
                      className="h-8 w-8 cursor-pointer rounded border border-pink-200 bg-[#faf6f0] p-0 overflow-hidden"
                    />
                    <input
                      type="text"
                      value={activeElement.color || '#334155'}
                      onChange={(e) => handleUpdateActiveElement({ color: e.target.value })}
                      className="w-full rounded-xl border border-pink-200/40 bg-white p-1.5 font-mono text-xs uppercase text-pink-950 focus:outline-none focus:border-pink-400 transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Properties specific to Sticker */}
            {activeElement.type === 'sticker' && (
              <div className="space-y-4 text-xs text-pink-850">
                {/* Sticker Size Slider */}
                <div>
                  <div className="flex justify-between font-bold text-pink-85 mb-1">
                    <span>Sticker Size</span>
                    <span>{activeElement.fontSize || 40}px</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="120"
                    value={activeElement.fontSize || 40}
                    onChange={(e) => handleUpdateActiveElement({ fontSize: parseInt(e.target.value) })}
                    className="w-full h-1 bg-pink-100 rounded accent-pink-500 cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* Properties specific to Custom Image */}
            {activeElement.type === 'image' && (
              <div className="space-y-4 text-xs text-pink-850">
                {/* Width Slider */}
                <div>
                  <div className="flex justify-between font-bold text-pink-805 mb-1">
                    <span>Width size</span>
                    <span>{activeElement.width || 120}px</span>
                  </div>
                  <input
                    type="range"
                    min="40"
                    max="300"
                    value={activeElement.width || 120}
                    onChange={(e) => handleUpdateActiveElement({ width: parseInt(e.target.value) })}
                    className="w-full h-1 bg-pink-100 rounded accent-pink-500 cursor-pointer"
                  />
                </div>

                {/* Height Slider */}
                <div>
                  <div className="flex justify-between font-bold text-pink-805 mb-1">
                    <span>Height size</span>
                    <span>{activeElement.height || 100}px</span>
                  </div>
                  <input
                    type="range"
                    min="40"
                    max="300"
                    value={activeElement.height || 100}
                    onChange={(e) => handleUpdateActiveElement({ height: parseInt(e.target.value) })}
                    className="w-full h-1 bg-pink-100 rounded accent-pink-500 cursor-pointer"
                  />
                </div>

                {/* Border Radius */}
                <div>
                  <div className="flex justify-between font-bold text-pink-805 mb-1">
                    <span>Image Frame shape (Radius)</span>
                    <span>{activeElement.borderRadius || 0}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="150"
                    value={activeElement.borderRadius || 0}
                    onChange={(e) => handleUpdateActiveElement({ borderRadius: parseInt(e.target.value) })}
                    className="w-full h-1 bg-pink-100 rounded accent-pink-500 cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* Common Alignment Layer ordering & Rotation */}
            <div className="space-y-3 border-t border-pink-100 pt-3.5 text-xs text-pink-905">
              {/* Rotation Slider */}
              <div>
                <div className="flex justify-between font-bold text-pink-850 mb-1">
                  <span>Rotate angle</span>
                  <span>{activeElement.rotation || 0}°</span>
                </div>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={activeElement.rotation || 0}
                  onChange={(e) => handleUpdateActiveElement({ rotation: parseInt(e.target.value) })}
                  className="w-full h-1 bg-pink-100 rounded accent-pink-500 cursor-pointer"
                />
              </div>

              {/* Layer Controls */}
              <div>
                <label className="block font-bold text-pink-850 mb-1">Arrange layers</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleBringToFront(activeElement.id)}
                    className="rounded-lg border border-pink-150 bg-white hover:bg-pink-50 p-2 font-bold text-pink-700 transition cursor-pointer"
                  >
                    Bring to Front
                  </button>
                  <button
                    onClick={() => handleSendToBack(activeElement.id)}
                    className="rounded-lg border border-pink-150 bg-white hover:bg-pink-50 p-2 font-bold text-pink-700 transition cursor-pointer"
                  >
                    Send to Back
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Standard fallback properties help state */
          <div className="rounded-2xl border border-pink-200/50 bg-white/70 backdrop-blur-md p-5 text-center text-xs text-pink-800 shadow-sm">
            <Layers size={20} className="mx-auto text-pink-400 mb-2.5 animate-pulse" />
            <p className="font-bold text-pink-955 mb-1 font-playfair">No Layer Selected</p>
            <p className="leading-relaxed">
              Click any text inside your card canvas preview to activate custom font pairing, text alignment, layer color, rotate angle, or depth.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
