import React, { useRef, useState, useEffect } from 'react';
import { 
  Trash2, 
  Type, 
  Smile, 
  Image as ImageIcon,
  Copy,
  Layers,
  RotateCw,
  Maximize2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BringToFront,
  SendToBack,
  Palette,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Sparkles,
  Sliders,
  Plus,
  Minus
} from 'lucide-react';
import { CardDesign, CardElement } from '../types';
import { FONTS_LIST, TEXT_GRADIENTS, RATIO_PROFILES } from '../constants';
import EmojiImage from './EmojiImage';
import ColorSpectrumPicker from './ColorSpectrumPicker';
import { buildTextStyle } from '../utils';

interface CardWorkspaceProps {
  design: CardDesign;
  onUpdateDesign?: (newDesign: CardDesign) => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
  readOnly?: boolean;
}

export default function CardWorkspace({
  design,
  onUpdateDesign,
  selectedElementId = null,
  onSelectElement,
  readOnly = false
}: CardWorkspaceProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);
  const [clipboardElement, setClipboardElement] = useState<CardElement | null>(null);
  const [openTextOptionsId, setOpenTextOptionsId] = useState<string | null>(null);
  const [floatingTextTab, setFloatingTextTab] = useState<'font' | 'effects'>('font');

  const activeTextEl = design.elements.find((e) => e.id === openTextOptionsId);

  const currentRatio = design.aspectRatio || 'landscape';
  const profile = RATIO_PROFILES[currentRatio] || RATIO_PROFILES.landscape;

  // Dynamically scale the fixed size layout space to perfectly preserve proportions on any device width
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const containerWidth = entry.contentRect.width;
        if (containerWidth > 0 && profile.editorWidth > 0) {
          setScale(containerWidth / profile.editorWidth);
        }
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

  // Touch Pinch gesture state for phone pinch-in/pinch-out & rotate
  const touchPinchRef = useRef<{
    initialDist: number;
    initialAngle: number;
    initialFontSize: number;
    initialWidth: number;
    initialHeight: number;
    initialRotation: number;
  } | null>(null);

  const interactionRef = useRef<{
    mode: 'resize' | 'rotate' | null;
    elementId: string | null;
    centerX: number;
    centerY: number;
    initialDist: number;
    initialAngle: number;
    initialWidth: number;
    initialHeight: number;
    initialFontSize: number;
    initialRotation: number;
  } | null>(null);

  // Desktop Keyboard Shortcuts (Arrow keys to move, Cmd/Ctrl + C, Cmd/Ctrl + V, Cmd/Ctrl + D, Delete)
  useEffect(() => {
    if (readOnly || !onUpdateDesign) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing inside an input or textarea elsewhere
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        return;
      }

      if (!selectedElementId) return;

      const isCmdOrCtrl = e.metaKey || e.ctrlKey;
      const targetEl = design.elements.find((el) => el.id === selectedElementId);

      // Keyboard Arrow Movement
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 3 : 1; // Faster step with Shift
        let dx = 0;
        let dy = 0;
        if (e.key === 'ArrowLeft') dx = -step;
        if (e.key === 'ArrowRight') dx = step;
        if (e.key === 'ArrowUp') dy = -step;
        if (e.key === 'ArrowDown') dy = step;

        const updatedElements = design.elements.map((el) => {
          if (el.id !== selectedElementId) return el;
          return {
            ...el,
            x: Math.max(0, Math.min(100, el.x + dx)),
            y: Math.max(0, Math.min(100, el.y + dy))
          };
        });
        onUpdateDesign({ ...design, elements: updatedElements });
        return;
      }

      // Copy (Cmd/Ctrl + C)
      if (isCmdOrCtrl && e.key.toLowerCase() === 'c' && targetEl) {
        e.preventDefault();
        setClipboardElement(targetEl);
        return;
      }

      // Paste (Cmd/Ctrl + V)
      if (isCmdOrCtrl && e.key.toLowerCase() === 'v' && clipboardElement) {
        e.preventDefault();
        const newId = `el-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
        const pasted: CardElement = {
          ...clipboardElement,
          id: newId,
          x: Math.min(92, clipboardElement.x + 4),
          y: Math.min(92, clipboardElement.y + 4),
          zIndex: Math.max(...design.elements.map((el) => el.zIndex), 0) + 1,
        };
        onUpdateDesign({
          ...design,
          elements: [...design.elements, pasted],
        });
        onSelectElement?.(newId);
        return;
      }

      // Duplicate (Cmd/Ctrl + D)
      if (isCmdOrCtrl && e.key.toLowerCase() === 'd' && targetEl) {
        e.preventDefault();
        handleDuplicateElement(selectedElementId);
        return;
      }

      // Delete / Backspace
      if ((e.key === 'Delete' || e.key === 'Backspace') && targetEl) {
        e.preventDefault();
        handleDeleteElement(selectedElementId);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementId, design, clipboardElement, readOnly]);

  const handleHandleStart = (
    e: React.MouseEvent | React.TouchEvent,
    el: CardElement,
    mode: 'resize' | 'rotate'
  ) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (onSelectElement) {
      onSelectElement(el.id);
    }
    
    let clientX = 0;
    let clientY = 0;
    
    if ('touches' in e) {
      if (e.touches.length === 0) return;
      const touch = e.touches[0];
      clientX = touch.clientX;
      clientY = touch.clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    
    const elContainer = document.getElementById(`el-container-${el.id}`);
    if (!elContainer) return;
    const rect = elContainer.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const initialDist = Math.hypot(clientX - centerX, clientY - centerY);
    const initialAngle = Math.atan2(clientY - centerY, clientX - centerX);
    
    interactionRef.current = {
      mode,
      elementId: el.id,
      centerX,
      centerY,
      initialDist: initialDist || 1,
      initialAngle,
      initialWidth: el.width || 120,
      initialHeight: el.height || 100,
      initialFontSize: el.fontSize || (el.type === 'sticker' ? 40 : 18),
      initialRotation: el.rotation || 0
    };
    
    const handleWindowMove = (moveEvt: MouseEvent | TouchEvent) => {
      if (!interactionRef.current || !onUpdateDesign) return;
      
      let mX = 0;
      let mY = 0;
      if ('touches' in moveEvt) {
        if (moveEvt.touches.length === 0) return;
        mX = moveEvt.touches[0].clientX;
        mY = moveEvt.touches[0].clientY;
      } else {
        mX = (moveEvt as MouseEvent).clientX;
        mY = (moveEvt as MouseEvent).clientY;
      }
      
      const { mode, elementId, centerX, centerY, initialDist, initialAngle, initialWidth, initialHeight, initialFontSize, initialRotation } = interactionRef.current;
      
      if (mode === 'resize') {
        const currentDist = Math.hypot(mX - centerX, mY - centerY);
        const ratio = currentDist / initialDist;
        
        const updatedElements = design.elements.map((item) => {
          if (item.id !== elementId) return item;
          if (item.type === 'text' || item.type === 'sticker') {
            const newFS = Math.max(10, Math.min(160, Math.round(initialFontSize * ratio)));
            return { ...item, fontSize: newFS };
          } else {
            const newW = Math.max(30, Math.min(600, Math.round(initialWidth * ratio)));
            const newH = Math.max(30, Math.min(600, Math.round(initialHeight * ratio)));
            return { ...item, width: newW, height: newH };
          }
        });
        onUpdateDesign({ ...design, elements: updatedElements });
      } else if (mode === 'rotate') {
        const currentAngle = Math.atan2(mY - centerY, mX - centerX);
        const angleDiffRad = currentAngle - initialAngle;
        const angleDiffDeg = (angleDiffRad * 180) / Math.PI;
        let newRot = Math.round((initialRotation + angleDiffDeg) % 360);
        if (newRot < 0) newRot += 360;
        
        const updatedElements = design.elements.map((item) => {
          if (item.id !== elementId) return item;
          return { ...item, rotation: newRot };
        });
        onUpdateDesign({ ...design, elements: updatedElements });
      }
    };
    
    const handleWindowEnd = () => {
      interactionRef.current = null;
      window.removeEventListener('mousemove', handleWindowMove);
      window.removeEventListener('mouseup', handleWindowEnd);
      window.removeEventListener('touchmove', handleWindowMove);
      window.removeEventListener('touchend', handleWindowEnd);
    };
    
    window.addEventListener('mousemove', handleWindowMove);
    window.addEventListener('mouseup', handleWindowEnd);
    window.addEventListener('touchmove', handleWindowMove, { passive: false });
    window.addEventListener('touchend', handleWindowEnd);
  };

  const handleElementMouseDown = (e: React.MouseEvent, el: CardElement) => {
    e.stopPropagation();
    if (onSelectElement) {
      onSelectElement(el.id);
    }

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
    if (onSelectElement) {
      onSelectElement(el.id);
    }

    if (e.touches.length === 1) {
      setDraggingId(el.id);
      dragStartRef.current = {
        clientX: e.touches[0].clientX,
        clientY: e.touches[0].clientY,
        elX: el.x,
        elY: el.y
      };
      touchPinchRef.current = null;
    } else if (e.touches.length === 2) {
      // Initialize multi-touch pinch-zoom / pinch-rotate
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const dist = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
      const angle = (Math.atan2(touch2.clientY - touch1.clientY, touch2.clientX - touch1.clientX) * 180) / Math.PI;

      setDraggingId(el.id);
      touchPinchRef.current = {
        initialDist: dist || 1,
        initialAngle: angle,
        initialFontSize: el.fontSize || (el.type === 'sticker' ? 40 : 18),
        initialWidth: el.width || 120,
        initialHeight: el.height || 100,
        initialRotation: el.rotation || 0
      };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingId || !cardRef.current || !onUpdateDesign) return;

    const cardRect = cardRef.current.getBoundingClientRect();
    if (cardRect.width === 0 || cardRect.height === 0) return;

    const deltaX = e.clientX - dragStartRef.current.clientX;
    const deltaY = e.clientY - dragStartRef.current.clientY;

    const deltaXPercent = (deltaX / cardRect.width) * 100;
    const deltaYPercent = (deltaY / cardRect.height) * 100;

    let newX = dragStartRef.current.elX + deltaXPercent;
    let newY = dragStartRef.current.elY + deltaYPercent;

    newX = Math.max(0, Math.min(100, newX));
    newY = Math.max(0, Math.min(100, newY));

    const updatedElements = design.elements.map((el) =>
      el.id === draggingId ? { ...el, x: newX, y: newY } : el
    );

    onUpdateDesign({ ...design, elements: updatedElements });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!draggingId || !cardRef.current || !onUpdateDesign) return;

    if (e.touches.length === 1 && !touchPinchRef.current) {
      const cardRect = cardRef.current.getBoundingClientRect();
      if (cardRect.width === 0 || cardRect.height === 0) return;

      const touch = e.touches[0];
      const deltaX = touch.clientX - dragStartRef.current.clientX;
      const deltaY = touch.clientY - dragStartRef.current.clientY;

      const deltaXPercent = (deltaX / cardRect.width) * 100;
      const deltaYPercent = (deltaY / cardRect.height) * 100;

      let newX = dragStartRef.current.elX + deltaXPercent;
      let newY = dragStartRef.current.elY + deltaYPercent;

      newX = Math.max(0, Math.min(100, newX));
      newY = Math.max(0, Math.min(100, newY));

      const updatedElements = design.elements.map((el) =>
        el.id === draggingId ? { ...el, x: newX, y: newY } : el
      );

      onUpdateDesign({ ...design, elements: updatedElements });
    } else if (e.touches.length === 2 && touchPinchRef.current) {
      // Mobile Phone Pinch-In / Pinch-Out scaling and 2-finger rotation
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const currentDist = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
      const currentAngle = (Math.atan2(touch2.clientY - touch1.clientY, touch2.clientX - touch1.clientX) * 180) / Math.PI;

      const { initialDist, initialAngle, initialFontSize, initialWidth, initialHeight, initialRotation } = touchPinchRef.current;
      const ratio = currentDist / initialDist;
      const angleDiff = currentAngle - initialAngle;

      let newRot = Math.round((initialRotation + angleDiff) % 360);
      if (newRot < 0) newRot += 360;

      const updatedElements = design.elements.map((el) => {
        if (el.id !== draggingId) return el;
        if (el.type === 'text' || el.type === 'sticker') {
          const newFS = Math.max(8, Math.min(160, Math.round(initialFontSize * ratio)));
          return { ...el, fontSize: newFS, rotation: newRot };
        } else {
          const newW = Math.max(30, Math.min(600, Math.round(initialWidth * ratio)));
          const newH = Math.max(30, Math.min(600, Math.round(initialHeight * ratio)));
          return { ...el, width: newW, height: newH, rotation: newRot };
        }
      });

      onUpdateDesign({ ...design, elements: updatedElements });
    }
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    touchPinchRef.current = null;
  };

  // Element actions
  const handleDeleteElement = (id: string) => {
    if (!onUpdateDesign) return;
    const updatedElements = design.elements.filter((el) => el.id !== id);
    onUpdateDesign({ ...design, elements: updatedElements });
    if (selectedElementId === id && onSelectElement) {
      onSelectElement(null);
    }
  };

  const handleDuplicateElement = (id: string) => {
    if (!onUpdateDesign) return;
    const target = design.elements.find((el) => el.id === id);
    if (!target) return;

    const newId = `el-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const duplicate: CardElement = {
      ...target,
      id: newId,
      x: Math.min(92, target.x + 4),
      y: Math.min(92, target.y + 4),
      zIndex: Math.max(...design.elements.map((el) => el.zIndex), 0) + 1,
    };

    onUpdateDesign({
      ...design,
      elements: [...design.elements, duplicate],
    });
    onSelectElement?.(newId);
  };

  const handleBringToFront = (id: string) => {
    if (!onUpdateDesign) return;
    const maxZ = Math.max(...design.elements.map((el) => el.zIndex), 0);
    const updatedElements = design.elements.map((el) =>
      el.id === id ? { ...el, zIndex: maxZ + 1 } : el
    );
    onUpdateDesign({ ...design, elements: updatedElements });
  };

  const handleSendToBack = (id: string) => {
    if (!onUpdateDesign) return;
    const minZ = Math.min(...design.elements.map((el) => el.zIndex), 0);
    const updatedElements = design.elements.map((el) =>
      el.id === id ? { ...el, zIndex: Math.max(0, minZ - 1) } : el
    );
    onUpdateDesign({ ...design, elements: updatedElements });
  };

  const moveElementByDir = (id: string, dir: 'left' | 'right' | 'up' | 'down') => {
    if (!onUpdateDesign) return;
    const step = 2;
    const updatedElements = design.elements.map((el) => {
      if (el.id !== id) return el;
      let newX = el.x;
      let newY = el.y;
      if (dir === 'left') newX = Math.max(0, el.x - step);
      if (dir === 'right') newX = Math.min(100, el.x + step);
      if (dir === 'up') newY = Math.max(0, el.y - step);
      if (dir === 'down') newY = Math.min(100, el.y + step);
      return { ...el, x: newX, y: newY };
    });
    onUpdateDesign({ ...design, elements: updatedElements });
  };

  const getFontFamilyClass = (fontId: string) => {
    const font = FONTS_LIST.find((f) => f.id === fontId);
    return font ? font.styleName : 'font-sans';
  };

  return (
    <div className="w-full flex flex-col items-center gap-3 text-stone-800" onMouseUp={readOnly ? undefined : handleDragEnd}>
      
      {/* ASPECT RATIO SELECTOR BAR */}
      {!readOnly && (
        <div className="w-full bg-white border border-stone-200/90 p-2.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow-2xs select-none">
          <div className="flex items-center gap-1.5 pl-1">
            <span className="text-sm">📐</span>
            <span className="text-xs font-bold text-stone-800 tracking-wide">Card Aspect Ratio:</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['landscape', 'portrait', 'square'] as const).map((ratioKey) => {
              const rProfile = RATIO_PROFILES[ratioKey];
              const isActive = currentRatio === ratioKey;
              return (
                <button
                  key={ratioKey}
                  type="button"
                  onClick={() => onUpdateDesign?.({ ...design, aspectRatio: ratioKey })}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-amber-400 text-stone-950 shadow-xs ring-2 ring-amber-500/40 scale-[1.02]'
                      : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200/80 shadow-3xs'
                  }`}
                  title={`Change card ratio to ${rProfile.name}`}
                >
                  <span>{rProfile.icon}</span>
                  <span className="capitalize">{ratioKey}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* FULL WIDTH CANVAS CONTAINER (FITS SCREEN, MAINTAINS EXACT RATIO) */}
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
        <div 
          ref={containerRef}
          className={`relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#faf8f4] to-[#f5f0e6] select-none touch-none border border-stone-200/80 ${readOnly ? '' : 'shadow-inner'}`}
          style={{ aspectRatio: `${profile.editorWidth} / ${profile.editorHeight}` }}
        >
          <div 
            ref={cardRef}
            id="preciouswishes-print-card"
            className="absolute left-0 top-0 overflow-hidden rounded-xl shadow-md border-[14px] border-white select-none touch-none transition-shadow"
            style={{
              width: `${profile.editorWidth}px`,
              height: `${profile.editorHeight}px`,
              background: design.backgroundColor,
              backgroundImage: design.backgroundImage 
                ? `url('${design.backgroundImage}')` 
                : (design.backgroundGradient ? design.backgroundGradient : undefined),
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            onMouseMove={readOnly ? undefined : handleMouseMove}
            onTouchMove={readOnly ? undefined : handleTouchMove}
            onMouseUp={readOnly ? undefined : handleDragEnd}
            onTouchEnd={readOnly ? undefined : handleDragEnd}
            onClick={readOnly ? undefined : () => {
              onSelectElement?.(null);
              setOpenTextOptionsId(null);
            }}
          >
            {/* Pattern layers on layout */}
            {design.backgroundPattern === 'dots' && (
              <div className="pointer-events-none absolute inset-0 pattern-dots opacity-40" />
            )}
            {design.backgroundPattern === 'dots-white' && (
              <div className="pointer-events-none absolute inset-0 pattern-dots-white opacity-40" />
            )}
            {design.backgroundPattern === 'grid' && (
              <div className="pointer-events-none absolute inset-0 pattern-grid opacity-50" />
            )}
            {design.backgroundPattern === 'grid-white' && (
              <div className="pointer-events-none absolute inset-0 pattern-grid-white opacity-50" />
            )}
            {design.backgroundPattern === 'stripes' && (
              <div className="pointer-events-none absolute inset-0 pattern-stripes opacity-40" />
            )}
            {design.backgroundPattern === 'stripes-white' && (
              <div className="pointer-events-none absolute inset-0 pattern-stripes-white opacity-40" />
            )}
            {design.backgroundPattern === 'crosshatch' && (
              <div className="pointer-events-none absolute inset-0 pattern-crosshatch opacity-40" />
            )}
            {design.backgroundPattern === 'mesh' && (
              <div className="pointer-events-none absolute inset-0 pattern-mesh opacity-70" />
            )}

            {/* Elements render chain */}
            {design.elements.map((el) => {
              const isSelected = !readOnly && el.id === selectedElementId;
              const fontClass = el.type === 'text' ? getFontFamilyClass(el.fontFamily || 'font-sans') : '';
              
              return (
                <div
                  key={el.id}
                  id={`el-container-${el.id}`}
                  onMouseDown={readOnly ? undefined : (e) => handleElementMouseDown(e, el)}
                  onTouchStart={readOnly ? undefined : (e) => handleElementTouchStart(e, el)}
                  onClick={readOnly ? undefined : (e) => e.stopPropagation()}
                  style={{
                    left: `${el.x}%`,
                    top: `${el.y}%`,
                    zIndex: el.zIndex,
                    transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`,
                  }}
                  className={`absolute p-2 select-none touch-none transition-shadow duration-75 ${
                    readOnly ? '' : 'cursor-pointer'
                  } ${
                    isSelected 
                      ? 'ring-2 ring-amber-400 ring-offset-2 rounded-lg bg-amber-50/10 backdrop-blur-[0.5px] shadow-sm' 
                      : (!readOnly ? 'hover:ring-1 hover:ring-stone-300 rounded' : '')
                  }`}
                >
                  {el.type === 'text' ? (
                    <p
                      style={buildTextStyle(el)}
                      className={`${fontClass} leading-relaxed whitespace-pre-wrap max-w-[280px] ${el.bold ? 'font-bold' : ''} ${el.italic ? 'italic' : ''}`}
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
                      className="overflow-hidden border border-stone-200/40 shadow-sm"
                    >
                      <img
                        src={el.src}
                        alt="Workspace preview photo uploaded"
                        crossOrigin={el.src?.startsWith('data:') ? undefined : 'anonymous'}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover pointer-events-none"
                      />
                    </div>
                  ) : null}

                  {isSelected && (
                    <>
                      {/* Bounding box outline */}
                      <div className="absolute inset-0 border border-amber-500/80 pointer-events-none rounded" style={{ borderStyle: 'dashed' }} />
                      
                      {/* 4 DIRECTION ARROWS ON THE SIDES (TOP, BOTTOM, LEFT, RIGHT CENTERS) */}
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); moveElementByDir(el.id, 'up'); }}
                        className="absolute -top-3 left-1/2 transform -translate-x-1/2 h-5 w-5 bg-white border border-stone-800 text-stone-900 rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-amber-100 hover:scale-110 active:scale-95 transition-transform z-30"
                        title="Move Up (or use Keyboard ↑ key)"
                      >
                        <ArrowUp size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); moveElementByDir(el.id, 'down'); }}
                        className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 h-5 w-5 bg-white border border-stone-800 text-stone-900 rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-amber-100 hover:scale-110 active:scale-95 transition-transform z-30"
                        title="Move Down (or use Keyboard ↓ key)"
                      >
                        <ArrowDown size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); moveElementByDir(el.id, 'left'); }}
                        className="absolute top-1/2 -left-3 transform -translate-y-1/2 h-5 w-5 bg-white border border-stone-800 text-stone-900 rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-amber-100 hover:scale-110 active:scale-95 transition-transform z-30"
                        title="Move Left (or use Keyboard ← key)"
                      >
                        <ArrowLeft size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); moveElementByDir(el.id, 'right'); }}
                        className="absolute top-1/2 -right-3 transform -translate-y-1/2 h-5 w-5 bg-white border border-stone-800 text-stone-900 rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-amber-100 hover:scale-110 active:scale-95 transition-transform z-30"
                        title="Move Right (or use Keyboard → key)"
                      >
                        <ArrowRight size={11} />
                      </button>

                      {/* Corner Resize Drag Handle (Click and Drag / Touch Scale) */}
                      <div 
                        onMouseDown={(e) => handleHandleStart(e, el, 'resize')}
                        onTouchStart={(e) => handleHandleStart(e, el, 'resize')}
                        className="absolute -bottom-2.5 -right-2.5 h-6 w-6 bg-amber-400 border-2 border-stone-950 text-stone-950 rounded-full flex items-center justify-center cursor-nwse-resize z-30 shadow-md hover:scale-110 active:scale-95 transition-transform"
                        title="Click & Drag Corner to Resize (or Pinch on Mobile)"
                      >
                        <Maximize2 size={11} />
                      </div>
                      
                      {/* Top Right Rotate Handle */}
                      <div 
                        onMouseDown={(e) => handleHandleStart(e, el, 'rotate')}
                        onTouchStart={(e) => handleHandleStart(e, el, 'rotate')}
                        className="absolute -top-3.5 -right-3.5 h-6 w-6 bg-stone-950 text-white rounded-full flex items-center justify-center cursor-alias z-30 shadow-md hover:scale-110 active:scale-95 transition-transform animate-fadeIn"
                        title="Click & Drag to Rotate"
                      >
                        <RotateCw size={11} />
                      </div>

                      {/* QUICK LAYER & ACTION BAR WITH CLEAN LUCIDE ICONS */}
                      <div className="absolute -bottom-11 left-1/2 transform -translate-x-1/2 bg-stone-900/95 backdrop-blur-md border border-stone-700/80 rounded-xl px-2.5 py-1 flex items-center gap-2 text-white z-40 shadow-xl whitespace-nowrap animate-fadeIn">
                        {el.type === 'text' && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenTextOptionsId(openTextOptionsId === el.id ? null : el.id);
                              }}
                              className="px-2 py-0.5 hover:bg-stone-700 rounded text-[10px] font-bold flex items-center gap-1.5 cursor-pointer text-stone-200 hover:text-white"
                              title="Text Options, Font & Effects"
                            >
                              <Type size={11} className="text-amber-400" />
                              <span>Text Options</span>
                            </button>
                            <div className="w-[1px] h-3 bg-stone-700" />
                          </>
                        )}
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleBringToFront(el.id); }}
                          className="px-2 py-0.5 hover:bg-stone-700 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer text-stone-200 hover:text-white"
                          title="Bring to Front"
                        >
                          <BringToFront size={11} className="text-amber-400" />
                          <span>Front</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleSendToBack(el.id); }}
                          className="px-2 py-0.5 hover:bg-stone-700 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer text-stone-200 hover:text-white"
                          title="Send to Back"
                        >
                          <SendToBack size={11} className="text-amber-400" />
                          <span>Back</span>
                        </button>
                        <div className="w-[1px] h-3 bg-stone-700" />
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDuplicateElement(el.id); }}
                          className="px-2 py-0.5 hover:bg-stone-700 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer text-stone-200 hover:text-white"
                          title="Duplicate (Cmd/Ctrl + C / V or Cmd/Ctrl + D)"
                        >
                          <Copy size={11} />
                          <span>Duplicate</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDeleteElement(el.id); }}
                          className="px-2 py-0.5 bg-rose-600/80 hover:bg-rose-600 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer text-white"
                          title="Delete Element (Delete key)"
                        >
                          <Trash2 size={11} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}

            {/* FLOATING TEXT OPTIONS & EFFECTS POPOVER - UPRIGHT OVER EVERYTHING, PLACED SMARTLY NEXT TO SELECTED ELEMENT */}
            {activeTextEl && selectedElementId === activeTextEl.id && !readOnly && (
              <div
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  left: `${Math.max(22, Math.min(78, activeTextEl.x))}%`,
                  top: activeTextEl.y > 52 ? undefined : `calc(${activeTextEl.y}% + 42px)`,
                  bottom: activeTextEl.y > 52 ? `calc(${100 - activeTextEl.y}% + 42px)` : undefined,
                  transform: 'translateX(-50%)',
                }}
                className="z-[999] bg-white/98 backdrop-blur-xl border border-stone-200/90 rounded-2xl p-3.5 shadow-2xl w-[310px] sm:w-[340px] max-w-[calc(100vw-32px)] animate-fadeIn text-stone-900 pointer-events-auto max-h-[460px] overflow-y-auto scrollbar-thin"
              >
                {/* Popover Header */}
                <div className="flex justify-between items-center pb-2 border-b border-stone-200/80 mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-stone-800 font-serif">
                    <Type size={13} className="text-amber-600" />
                    <span>Text Options & Effects</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenTextOptionsId(null);
                    }}
                    className="text-stone-400 hover:text-stone-700 text-xs font-bold px-1.5 py-0.5 rounded hover:bg-stone-100 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                {/* Sub-tab switcher: Font & Style vs Text Effects */}
                <div className="flex bg-stone-100 p-1 rounded-xl mb-3 border border-stone-200 gap-1">
                  <button
                    type="button"
                    onClick={() => setFloatingTextTab('font')}
                    className={`flex-1 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      floatingTextTab === 'font' ? 'bg-white text-stone-900 shadow-3xs' : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    Font & Style
                  </button>
                  <button
                    type="button"
                    onClick={() => setFloatingTextTab('effects')}
                    className={`flex-1 py-1 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                      floatingTextTab === 'effects' ? 'bg-white text-stone-900 shadow-3xs' : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    <Sparkles size={11} className="text-amber-500" />
                    <span>Effects</span>
                  </button>
                </div>

                {floatingTextTab === 'font' ? (
                  <div className="space-y-3">
                    {/* Font Family Dropdown */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-400 font-mono uppercase block">Font Family</label>
                      <select
                        value={activeTextEl.fontFamily || 'font-sans'}
                        onChange={(e) => {
                          if (!onUpdateDesign) return;
                          const val = e.target.value;
                          const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, fontFamily: val } : item);
                          onUpdateDesign({ ...design, elements: updated });
                        }}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 p-1.5 text-xs font-bold text-stone-800 focus:bg-white focus:outline-none cursor-pointer"
                      >
                        {FONTS_LIST.map((f) => (
                          <option key={f.id} value={f.styleName}>{f.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Font Size */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-bold text-stone-400 font-mono uppercase">
                        <span>Font Size</span>
                        <span className="text-stone-800">{activeTextEl.fontSize || 18}px</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const newSize = Math.max(10, (activeTextEl.fontSize || 18) - 2);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, fontSize: newSize } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="p-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>
                        <input
                          type="range"
                          min={10}
                          max={96}
                          value={activeTextEl.fontSize || 18}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = parseInt(e.target.value);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, fontSize: val } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const newSize = Math.min(120, (activeTextEl.fontSize || 18) + 2);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, fontSize: newSize } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="p-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Formatting Toggles: Bold, Italic, Alignment */}
                    <div className="flex items-center justify-between gap-1 pt-1">
                      <div className="flex items-center gap-1 bg-stone-100 p-0.5 rounded-lg border border-stone-200">
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, bold: !item.bold } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className={`p-1.5 rounded text-xs font-bold transition cursor-pointer ${
                            activeTextEl.bold ? 'bg-amber-400 text-stone-950 shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                          }`}
                          title="Toggle Bold"
                        >
                          <Bold size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, italic: !item.italic } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className={`p-1.5 rounded text-xs font-bold transition cursor-pointer ${
                            activeTextEl.italic ? 'bg-amber-400 text-stone-950 shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                          }`}
                          title="Toggle Italic"
                        >
                          <Italic size={12} />
                        </button>
                      </div>

                      {/* Alignment */}
                      <div className="flex items-center gap-1 bg-stone-100 p-0.5 rounded-lg border border-stone-200">
                        {(['left', 'center', 'right'] as const).map((alignDir) => (
                          <button
                            key={alignDir}
                            type="button"
                            onClick={() => {
                              if (!onUpdateDesign) return;
                              const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, align: alignDir } : item);
                              onUpdateDesign({ ...design, elements: updated });
                            }}
                            className={`p-1.5 rounded text-xs font-bold transition cursor-pointer ${
                              (activeTextEl.align || 'center') === alignDir ? 'bg-amber-400 text-stone-950 shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                            }`}
                            title={`Align ${alignDir}`}
                          >
                            {alignDir === 'left' && <AlignLeft size={12} />}
                            {alignDir === 'center' && <AlignCenter size={12} />}
                            {alignDir === 'right' && <AlignRight size={12} />}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Spectrum Picker */}
                    <div className="pt-2 border-t border-stone-100 space-y-1">
                      <label className="text-[10px] font-bold text-stone-400 font-mono uppercase block">Solid Color Spectrum</label>
                      <ColorSpectrumPicker
                        label="Color"
                        color={activeTextEl.color || '#1C1917'}
                        onChange={(newHex) => {
                          if (!onUpdateDesign) return;
                          const updated = design.elements.map((item) =>
                            item.id === activeTextEl.id ? { ...item, color: newHex, textGradient: undefined } : item
                          );
                          onUpdateDesign({ ...design, elements: updated });
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  /* EFFECTS TAB */
                  <div className="space-y-3.5 animate-fadeIn">
                    
                    {/* TEXT BORDER / STROKE */}
                    <div className="space-y-1.5 bg-stone-50 p-2.5 rounded-xl border border-stone-200/80">
                      <div className="flex justify-between items-center text-[10px] font-bold text-stone-600 uppercase font-mono">
                        <span>Border / Outline</span>
                        <span className="text-stone-800">{activeTextEl.textBorderWidth || 0}px</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={8}
                          value={activeTextEl.textBorderWidth || 0}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = parseInt(e.target.value);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, textBorderWidth: val, textBorderColor: item.textBorderColor || '#000000' } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                        <input
                          type="color"
                          value={activeTextEl.textBorderColor || '#000000'}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = e.target.value;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, textBorderColor: val } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="h-6 w-6 rounded border border-stone-300 bg-white cursor-pointer p-0 shrink-0"
                          title="Border Color"
                        />
                      </div>
                    </div>

                    {/* DROP SHADOW */}
                    <div className="space-y-1.5 bg-stone-50 p-2.5 rounded-xl border border-stone-200/80">
                      <div className="flex justify-between items-center text-[10px] font-bold text-stone-600 uppercase font-mono">
                        <span>Drop Shadow</span>
                        <span className="text-stone-800">{activeTextEl.textShadowBlur || 0}px Blur</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={20}
                          value={activeTextEl.textShadowBlur || 0}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = parseInt(e.target.value);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { 
                              ...item, 
                              textShadowBlur: val, 
                              textShadowColor: item.textShadowColor || 'rgba(0,0,0,0.5)',
                              textShadowOffsetX: item.textShadowOffsetX || 2,
                              textShadowOffsetY: item.textShadowOffsetY || 2
                            } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                        <input
                          type="color"
                          value={activeTextEl.textShadowColor && activeTextEl.textShadowColor.startsWith('#') ? activeTextEl.textShadowColor : '#000000'}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = e.target.value;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, textShadowColor: val } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="h-6 w-6 rounded border border-stone-300 bg-white cursor-pointer p-0 shrink-0"
                          title="Shadow Color"
                        />
                      </div>
                    </div>

                    {/* GLOW EFFECT */}
                    <div className="space-y-1.5 bg-stone-50 p-2.5 rounded-xl border border-stone-200/80">
                      <div className="flex justify-between items-center text-[10px] font-bold text-stone-600 uppercase font-mono">
                        <span>Glow Effect</span>
                        <span className="text-stone-800">{activeTextEl.textGlowRadius || 0}px Radius</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={25}
                          value={activeTextEl.textGlowRadius || 0}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = parseInt(e.target.value);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { 
                              ...item, 
                              textGlowRadius: val, 
                              textGlowColor: item.textGlowColor || '#f59e0b' 
                            } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                        <input
                          type="color"
                          value={activeTextEl.textGlowColor || '#f59e0b'}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = e.target.value;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, textGlowColor: val } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="h-6 w-6 rounded border border-stone-300 bg-white cursor-pointer p-0 shrink-0"
                          title="Glow Color"
                        />
                      </div>
                    </div>

                    {/* GRADIENT TEXT PRESETS */}
                    <div className="space-y-1.5 bg-stone-50 p-2.5 rounded-xl border border-stone-200/80">
                      <label className="text-[10px] font-bold text-stone-600 uppercase font-mono block">Text Gradient Presets</label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {TEXT_GRADIENTS.map((grad) => {
                          const isActive = (activeTextEl.textGradient || 'none') === grad.value;
                          return (
                            <button
                              key={grad.name}
                              type="button"
                              onClick={() => {
                                if (!onUpdateDesign) return;
                                const updated = design.elements.map(item => item.id === activeTextEl.id ? { 
                                  ...item, 
                                  textGradient: grad.value === 'none' ? undefined : grad.value 
                                } : item);
                                onUpdateDesign({ ...design, elements: updated });
                              }}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold transition flex items-center gap-1.5 border cursor-pointer ${
                                isActive ? 'border-amber-500 ring-2 ring-amber-400/30 bg-white' : 'border-stone-200 bg-white hover:border-amber-300'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-stone-300 shrink-0"
                                style={{ background: grad.value === 'none' ? '#1c1917' : grad.value }}
                              />
                              <span className="truncate text-stone-800">{grad.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
