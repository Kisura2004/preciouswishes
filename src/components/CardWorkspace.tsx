import React, { useRef, useState, useEffect } from 'react';
import { 
  Trash2, 
  Layers, 
  Type, 
  Smile, 
  Scale 
} from 'lucide-react';
import { ColorAndStyleStudio } from './ColorAndStyleStudio';
import { CardDesign, CardElement, CardOccasion } from '../types';
import { FONTS_LIST, STICKERS_GALLERY, RATIO_PROFILES } from '../constants';
import EmojiImage from './EmojiImage';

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
  const pinchStartRef = useRef<{
    distance: number;
    angle: number;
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
      initialFontSize: el.fontSize || (el.type === 'sticker' ? 40 : 16),
      initialRotation: el.rotation || 0
    };
    
    setDraggingId(null);
  };

  // Native touch prevention for browser bouncing/kinetic viewport scroll
  useEffect(() => {
    const cardEl = cardRef.current;
    if (!cardEl) return;

    const handlePreventScroll = (e: TouchEvent) => {
      if (draggingId || (e.touches.length === 2 && selectedElementId) || (interactionRef.current && interactionRef.current.mode)) {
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
  }, [draggingId, selectedElementId]);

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
    
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      setDraggingId(el.id);
      dragStartRef.current = {
        clientX: touch.clientX,
        clientY: touch.clientY,
        elX: el.x,
        elY: el.y
      };
      pinchStartRef.current = null;
    } else if (e.touches.length === 2) {
      setDraggingId(null);
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const initialDist = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
      const initialAngle = Math.atan2(touch2.clientY - touch1.clientY, touch2.clientX - touch1.clientX) * (180 / Math.PI);
      
      pinchStartRef.current = {
        distance: initialDist,
        angle: initialAngle,
        initialFontSize: el.fontSize || (el.type === 'sticker' ? 40 : 16),
        initialWidth: el.width || 120,
        initialHeight: el.height || 100,
        initialRotation: el.rotation || 0,
      };
    }
  };

  // Move element
  const handleMouseMove = (e: React.MouseEvent) => {
    if (interactionRef.current && interactionRef.current.mode) {
      const { mode, elementId, centerX, centerY, initialDist, initialAngle, initialWidth, initialHeight, initialFontSize, initialRotation } = interactionRef.current;
      const el = design.elements.find(item => item.id === elementId);
      if (!el) return;
      
      if (mode === 'resize') {
        const currentDist = Math.hypot(e.clientX - centerX, e.clientY - centerY);
        const ratio = currentDist / initialDist;
        
        if (el.type === 'image') {
          const newWidth = Math.max(30, Math.min(600, Math.round(initialWidth * ratio)));
          const newHeight = Math.max(25, Math.min(600, Math.round(initialHeight * ratio)));
          handleUpdateActiveElement({ width: newWidth, height: newHeight });
        } else {
          const newFontSize = Math.max(8, Math.min(120, Math.round(initialFontSize * ratio)));
          handleUpdateActiveElement({ fontSize: newFontSize });
        }
      } else if (mode === 'rotate') {
        const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
        const deltaAngle = (currentAngle - initialAngle) * (180 / Math.PI);
        let newRotation = Math.round((initialRotation + deltaAngle) % 360);
        if (newRotation < 0) newRotation += 360;
        handleUpdateActiveElement({ rotation: newRotation });
      }
      return;
    }

    if (!draggingId || !cardRef.current) return;
    
    const cardRect = cardRef.current.getBoundingClientRect();
    const deltaXPixels = e.clientX - dragStartRef.current.clientX;
    const deltaYPixels = e.clientY - dragStartRef.current.clientY;

    // Convert pixel delta to percentage
    const deltaXPercent = (deltaXPixels / cardRect.width) * 100;
    const deltaYPercent = (deltaYPixels / cardRect.height) * 100;

    let targetX = dragStartRef.current.elX + deltaXPercent;
    let targetY = dragStartRef.current.elY + deltaYPercent;

    // Bounds constraint (5 to 95 to keep item accessible with margin margin)
    targetX = Math.max(5, Math.min(95, targetX));
    targetY = Math.max(5, Math.min(95, targetY));

    updateElementPosition(draggingId, targetX, targetY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (interactionRef.current && interactionRef.current.mode) {
      if (e.cancelable) {
        e.preventDefault();
      }
      const { mode, elementId, centerX, centerY, initialDist, initialAngle, initialWidth, initialHeight, initialFontSize, initialRotation } = interactionRef.current;
      const el = design.elements.find(item => item.id === elementId);
      if (!el) return;
      
      const touch = e.touches[0];
      if (mode === 'resize') {
        const currentDist = Math.hypot(touch.clientX - centerX, touch.clientY - centerY);
        const ratio = currentDist / initialDist;
        
        if (el.type === 'image') {
          const newWidth = Math.max(30, Math.min(600, Math.round(initialWidth * ratio)));
          const newHeight = Math.max(25, Math.min(600, Math.round(initialHeight * ratio)));
          handleUpdateActiveElement({ width: newWidth, height: newHeight });
        } else {
          const newFontSize = Math.max(8, Math.min(120, Math.round(initialFontSize * ratio)));
          handleUpdateActiveElement({ fontSize: newFontSize });
        }
      } else if (mode === 'rotate') {
        const currentAngle = Math.atan2(touch.clientY - centerY, touch.clientX - centerX);
        const deltaAngle = (currentAngle - initialAngle) * (180 / Math.PI);
        let newRotation = Math.round((initialRotation + deltaAngle) % 360);
        if (newRotation < 0) newRotation += 360;
        handleUpdateActiveElement({ rotation: newRotation });
      }
      return;
    }

    if (!selectedElementId || !cardRef.current) return;
    const el = design.elements.find(item => item.id === selectedElementId);
    if (!el) return;

    if (e.touches.length === 1 && draggingId) {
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
    } else if (e.touches.length === 2 && pinchStartRef.current) {
      if (e.cancelable) {
        e.preventDefault();
      }

      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const currentDist = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY);
      const currentAngle = Math.atan2(touch2.clientY - touch1.clientY, touch2.clientX - touch1.clientX) * (180 / Math.PI);

      const scaleRatio = currentDist / pinchStartRef.current.distance;
      const angleDelta = currentAngle - pinchStartRef.current.angle;

      // Update rotation
      let targetRotation = Math.round((pinchStartRef.current.initialRotation + angleDelta) % 360);
      if (targetRotation < 0) targetRotation += 360;

      // Update dimensions
      if (el.type === 'image') {
        const targetWidth = Math.max(40, Math.min(500, Math.round(pinchStartRef.current.initialWidth * scaleRatio)));
        const targetHeight = Math.max(30, Math.min(400, Math.round(pinchStartRef.current.initialHeight * scaleRatio)));
        
        handleUpdateActiveElement({
          width: targetWidth,
          height: targetHeight,
          rotation: targetRotation
        });
      } else {
        const targetFontSize = Math.max(8, Math.min(100, Math.round(pinchStartRef.current.initialFontSize * scaleRatio)));
        handleUpdateActiveElement({
          fontSize: targetFontSize,
          rotation: targetRotation
        });
      }
    }
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    pinchStartRef.current = null;
    interactionRef.current = null;
  };

  const updateElementPosition = (id: string, x: number, y: number) => {
    const updatedElements = design.elements.map((el) =>
      el.id === id ? { ...el, x, y } : el
    );
    if (onUpdateDesign) {
      onUpdateDesign({ ...design, elements: updatedElements });
    }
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
    onUpdateDesign?.({ ...design, elements: updatedElements });
  };

  // Nudge / adjust element position, size, rotation directly right next to canvas
  const adjustElementPosition = (id: string, action: 'left' | 'right' | 'up' | 'down' | 'larger' | 'smaller' | 'rotateLeft' | 'rotateRight') => {
    if (!onUpdateDesign) return;
    const updatedElements = design.elements.map((el) => {
      if (el.id !== id) return el;
      let newX = el.x;
      let newY = el.y;
      let newFontSize = el.fontSize || (el.type === 'sticker' ? 40 : 18);
      let newWidth = el.width || 120;
      let newHeight = el.height || 100;
      let newRotation = el.rotation || 0;

      const step = 3;
      switch (action) {
        case 'left': newX = Math.max(0, el.x - step); break;
        case 'right': newX = Math.min(100, el.x + step); break;
        case 'up': newY = Math.max(0, el.y - step); break;
        case 'down': newY = Math.min(100, el.y + step); break;
        case 'larger':
          if (el.type === 'text' || el.type === 'sticker') {
            newFontSize = Math.min(150, newFontSize + 4);
          } else {
            newWidth = Math.min(500, newWidth + 15);
            newHeight = Math.min(500, newHeight + 12);
          }
          break;
        case 'smaller':
          if (el.type === 'text' || el.type === 'sticker') {
            newFontSize = Math.max(8, newFontSize - 4);
          } else {
            newWidth = Math.max(25, newWidth - 15);
            newHeight = Math.max(25, newHeight - 12);
          }
          break;
        case 'rotateLeft':
          newRotation = (newRotation - 15 + 360) % 360;
          break;
        case 'rotateRight':
          newRotation = (newRotation + 15) % 360;
          break;
      }

      return {
        ...el,
        x: newX,
        y: newY,
        fontSize: (el.type === 'text' || el.type === 'sticker') ? newFontSize : undefined,
        width: el.type === 'image' ? newWidth : undefined,
        height: el.type === 'image' ? newHeight : undefined,
        rotation: newRotation
      };
    });
    onUpdateDesign({ ...design, elements: updatedElements });
  };

  // Find currently selected element values
  const activeElement = design.elements.find((el) => el.id === selectedElementId);

  // Update properties
  const handleUpdateActiveElement = (properties: Partial<CardElement>) => {
    if (!selectedElementId || !onUpdateDesign) return;
    const updatedElements = design.elements.map((el) =>
      el.id === selectedElementId ? { ...el, ...properties } : el
    );
    onUpdateDesign({ ...design, elements: updatedElements });
  };

  const getFontFamilyClass = (fontId: string) => {
    const font = FONTS_LIST.find((f) => f.id === fontId);
    return font ? font.styleName : 'font-sans';
  };

  return (
    <div className={readOnly ? "flex flex-col items-center justify-center w-full" : "grid gap-6 lg:grid-cols-12 items-start text-stone-800"} onMouseUp={readOnly ? undefined : handleDragEnd}>
      
      {/* LEFT: WORKSPACE CANVAS PREVIEW (8/12 divisions or full centered width) */}
      <div className={readOnly ? "w-full max-w-xl flex flex-col items-center" : "lg:col-span-8 flex flex-col items-center"}>
        
        {/* CARD RATIO SELECTOR - RIGHT ABOVE CANVAS */}
        {!readOnly && (
          <div className="mb-2.5 w-full bg-stone-100/90 border border-stone-200/90 p-2 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow-2xs select-none">
            <div className="flex items-center gap-1.5 pl-1">
              <span className="text-sm">📐</span>
              <span className="text-xs font-bold text-stone-700 tracking-wide">Card Aspect Ratio:</span>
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
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-amber-400 text-stone-900 shadow-xs ring-2 ring-amber-500/40 scale-[1.02]'
                        : 'bg-white hover:bg-stone-200/80 text-stone-700 border border-stone-200/80 shadow-3xs'
                    }`}
                    title={`Change card ratio to ${rProfile.name}`}
                  >
                    <span>{rProfile.icon}</span>
                    <span>{rProfile.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Helper guide */}
        {!readOnly && (
          <div className="mb-2.5 w-full flex items-center justify-between text-[11px] text-stone-500 px-1 select-none">
            <div className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full bg-amber-400 animate-ping" />
              <span>Click or drag any text, photo, or stamp to move it</span>
            </div>
            {selectedElementId && onSelectElement && (
              <button
                onClick={() => onSelectElement(null)}
                className="text-stone-500 hover:text-stone-800 font-bold transition-colors cursor-pointer text-[10px] underline decoration-stone-300"
              >
                Deselect All
              </button>
            )}
          </div>
        )}

        {/* CANVAS AND POSITION CONTROLS DOCK ROW RIGHT NEXT TO CANVAS */}
        <div className="flex flex-row items-start gap-2 sm:gap-3 w-full">
          
          {/* Scalable frame workspace block */}
          <div className="flex-1 min-w-0">
            <div 
              ref={containerRef}
              className={`relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#faf8f4] to-[#f5f0e6] select-none touch-none border border-stone-200/50 ${readOnly ? '' : 'shadow-inner'}`}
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
                onClick={readOnly ? undefined : () => onSelectElement?.(null)}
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
                           style={{
                             fontSize: `${el.fontSize || 16}px`,
                             color: el.color || '#373234',
                             textAlign: el.align || 'center',
                           }}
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
                          {/* Outline bounding box */}
                          <div className="absolute inset-0 border border-amber-500/75 pointer-events-none rounded" style={{ borderStyle: 'dashed' }} />
                          
                          {/* Corners resize handles */}
                          <div 
                            onMouseDown={(e) => handleHandleStart(e, el, 'resize')}
                            onTouchStart={(e) => handleHandleStart(e, el, 'resize')}
                            className="absolute -top-1.5 -left-1.5 h-3.5 w-3.5 bg-white border-2 border-stone-950 rounded-full cursor-nwse-resize z-30 shadow-xs" 
                          />
                          <div 
                            onMouseDown={(e) => handleHandleStart(e, el, 'resize')}
                            onTouchStart={(e) => handleHandleStart(e, el, 'resize')}
                            className="absolute -bottom-1.5 -left-1.5 h-3.5 w-3.5 bg-white border-2 border-stone-950 rounded-full cursor-nesw-resize z-30 shadow-xs" 
                          />
                          <div 
                            onMouseDown={(e) => handleHandleStart(e, el, 'resize')}
                            onTouchStart={(e) => handleHandleStart(e, el, 'resize')}
                            className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 bg-white border-2 border-stone-950 rounded-full cursor-nwse-resize z-30 shadow-xs" 
                          />
                          
                          {/* Top-Right Rotate handle with a rotate icon */}
                          <div 
                            onMouseDown={(e) => handleHandleStart(e, el, 'rotate')}
                            onTouchStart={(e) => handleHandleStart(e, el, 'rotate')}
                            className="absolute -top-2.5 -right-2.5 h-6 w-6 bg-stone-950 text-white rounded-full flex items-center justify-center cursor-alias z-30 shadow-md hover:scale-110 active:scale-95 transition-transform animate-fadeIn"
                            title="Drag to rotate"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="h-3 w-3 select-none pointer-events-none">
                              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                            </svg>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* DEDICATED POSITION CONTROLS DOCK RIGHT NEXT TO THE CANVAS (NEVER BLOCKS CANVAS) */}
          {!readOnly && (
            <div className="flex-shrink-0 w-12 sm:w-16 md:w-44 bg-white border border-stone-200/90 shadow-sm rounded-2xl p-1 sm:p-2 md:p-2.5 flex flex-col items-center gap-1.5 select-none animate-fadeIn text-stone-800">
              {activeElement ? (
                <>
                  {/* Selected element indicator header */}
                  <div className="hidden md:flex items-center justify-between w-full border-b border-stone-100 pb-1 text-left">
                    <span className="text-[10px] font-bold font-mono text-stone-700 uppercase tracking-wider">
                      🎮 Position
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectElement?.(null)}
                      className="text-[9px] text-stone-400 hover:text-stone-700 font-bold cursor-pointer"
                      title="Done"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Active Badge */}
                  <div className="flex items-center justify-center bg-amber-50 border border-amber-200/60 rounded-xl p-1 w-full text-center">
                    {activeElement.type === 'sticker' ? (
                      <EmojiImage emoji={activeElement.src || '✨'} className="h-5 w-5" />
                    ) : activeElement.type === 'image' ? (
                      <img src={activeElement.src} className="h-5 w-5 object-cover rounded" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="text-[10px] font-bold text-amber-900 truncate">✍️ {activeElement.text?.slice(0,6) || 'Text'}</span>
                    )}
                  </div>

                  {/* Nudge Direction Pad */}
                  <div className="flex flex-col items-center gap-1 w-full bg-stone-50 p-1 rounded-xl border border-stone-200/80">
                    <span className="hidden md:block text-[8px] font-bold text-stone-400 uppercase tracking-wider">Move</span>
                    
                    {/* UP */}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); adjustElementPosition(activeElement.id, 'up'); }}
                      className="w-full h-8 sm:h-9 bg-white hover:bg-amber-100 border border-stone-200 active:scale-95 text-stone-800 rounded-lg flex items-center justify-center font-bold text-xs sm:text-sm shadow-2xs cursor-pointer transition-colors"
                      title="Move Up"
                    >
                      ⬆️
                    </button>

                    {/* LEFT / RIGHT */}
                    <div className="grid grid-cols-2 gap-1 w-full">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); adjustElementPosition(activeElement.id, 'left'); }}
                        className="w-full h-8 sm:h-9 bg-white hover:bg-amber-100 border border-stone-200 active:scale-95 text-stone-800 rounded-lg flex items-center justify-center font-bold text-xs sm:text-sm shadow-2xs cursor-pointer transition-colors"
                        title="Move Left"
                      >
                        ⬅️
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); adjustElementPosition(activeElement.id, 'right'); }}
                        className="w-full h-8 sm:h-9 bg-white hover:bg-amber-100 border border-stone-200 active:scale-95 text-stone-800 rounded-lg flex items-center justify-center font-bold text-xs sm:text-sm shadow-2xs cursor-pointer transition-colors"
                        title="Move Right"
                      >
                        ➡️
                      </button>
                    </div>

                    {/* DOWN */}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); adjustElementPosition(activeElement.id, 'down'); }}
                      className="w-full h-8 sm:h-9 bg-white hover:bg-amber-100 border border-stone-200 active:scale-95 text-stone-800 rounded-lg flex items-center justify-center font-bold text-xs sm:text-sm shadow-2xs cursor-pointer transition-colors"
                      title="Move Down"
                    >
                      ⬇️
                    </button>
                  </div>

                  {/* Size buttons */}
                  <div className="grid grid-cols-2 gap-1 w-full">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); adjustElementPosition(activeElement.id, 'larger'); }}
                      className="w-full h-7 bg-stone-100 hover:bg-amber-100 border border-stone-200 active:scale-95 text-stone-800 rounded-lg flex items-center justify-center font-bold text-xs shadow-3xs cursor-pointer transition-colors"
                      title="Make Larger"
                    >
                      ➕
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); adjustElementPosition(activeElement.id, 'smaller'); }}
                      className="w-full h-7 bg-stone-100 hover:bg-amber-100 border border-stone-200 active:scale-95 text-stone-800 rounded-lg flex items-center justify-center font-bold text-xs shadow-3xs cursor-pointer transition-colors"
                      title="Make Smaller"
                    >
                      ➖
                    </button>
                  </div>

                  {/* Rotation buttons */}
                  <div className="grid grid-cols-2 gap-1 w-full">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); adjustElementPosition(activeElement.id, 'rotateLeft'); }}
                      className="w-full h-7 bg-stone-100 hover:bg-amber-100 border border-stone-200 active:scale-95 text-stone-800 rounded-lg flex items-center justify-center font-bold text-xs shadow-3xs cursor-pointer transition-colors"
                      title="Rotate Counter-Clockwise"
                    >
                      ↺
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); adjustElementPosition(activeElement.id, 'rotateRight'); }}
                      className="w-full h-7 bg-stone-100 hover:bg-amber-100 border border-stone-200 active:scale-95 text-stone-800 rounded-lg flex items-center justify-center font-bold text-xs shadow-3xs cursor-pointer transition-colors"
                      title="Rotate Clockwise"
                    >
                      ↻
                    </button>
                  </div>

                  {/* Layering & Delete */}
                  <div className="flex flex-col gap-1 w-full pt-1 border-t border-stone-100">
                    <div className="grid grid-cols-2 gap-1 w-full">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handleBringToFront(activeElement.id); }}
                        className="w-full h-6 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded text-[9px] font-bold flex items-center justify-center cursor-pointer"
                        title="Bring to Front"
                      >
                        🔝
                      </button>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handleSendToBack(activeElement.id); }}
                        className="w-full h-6 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded text-[9px] font-bold flex items-center justify-center cursor-pointer"
                        title="Send to Back"
                      >
                        🔙
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleDeleteElement(activeElement.id); }}
                      className="w-full h-7 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors mt-0.5"
                      title="Delete Element"
                    >
                      <Trash2 size={11} />
                      <span className="hidden md:inline">Delete</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-6 px-1 text-center text-stone-400 flex flex-col items-center justify-center h-full gap-1.5">
                  <span className="text-base">👆</span>
                  <span className="text-[9px] font-bold text-stone-500 leading-tight hidden md:block">
                    Click item on card to adjust position
                  </span>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* RIGHT: ATTRIBUTES CONTROL PANEL (4/12 divisions) */}
      {!readOnly && (
        <div className="lg:col-span-4 space-y-4">
        
        {activeElement ? (
          /* Parameter configurator */
          <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs space-y-5 animate-fadeIn text-stone-850">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex gap-2.5 items-center">
                <span className="rounded-xl bg-stone-50 p-1.5 text-stone-700 border border-stone-200 font-mono">
                  {activeElement.type === 'text' ? <Type size={12} /> : <Smile size={12} />}
                </span>
                <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-stone-900">
                  {activeElement.type} Properties
                </span>
              </div>
              <button
                onClick={() => handleDeleteElement(activeElement.id)}
                className="rounded-xl p-2 text-stone-400 hover:bg-rose-50 hover:text-rose-600 transition duration-150 cursor-pointer"
                title="Delete layer"
              >
                <Trash2 size={14} />
              </button>
            </div>

            {/* MESSAGE PROPERTIES */}
            {activeElement.type === 'text' && (
              <div className="space-y-3.5 text-xs font-sans text-stone-800">
                {/* Text string */}
                <div>
                  <label className="block text-stone-500 mb-1 font-mono text-[9px] uppercase tracking-wide">Message Text</label>
                  <textarea
                    rows={2}
                    value={activeElement.text || ''}
                    onChange={(e) => handleUpdateActiveElement({ text: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-white p-2 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-300 resize-none shadow-inner"
                    placeholder="Type wishes here..."
                  />
                </div>

                {/* Font Style Selection */}
                <div>
                  <label className="block text-stone-500 mb-1.5 font-mono text-[9px] uppercase tracking-wide">Font Style</label>
                  <select
                    value={activeElement.fontFamily || 'font-sans'}
                    onChange={(e) => handleUpdateActiveElement({ fontFamily: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-white text-stone-900 p-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-300 transition"
                  >
                    {FONTS_LIST.map((font) => (
                      <option key={font.id} value={font.styleName}>
                        {font.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Alignment, Formatting, & Color row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-100">
                  {/* Align & Format */}
                  <div>
                    <label className="block text-stone-500 mb-1 font-mono text-[9px] uppercase tracking-wide">Format & Align</label>
                    <div className="flex items-center gap-1.5">
                      {/* Align buttons */}
                      <div className="flex bg-stone-100 p-0.5 rounded-lg border border-stone-200">
                        {['left', 'center', 'right'].map((al) => (
                          <button
                            key={al}
                            onClick={() => handleUpdateActiveElement({ align: al as any })}
                            className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase transition cursor-pointer ${
                              activeElement.align === al
                                ? 'bg-stone-950 text-white'
                                : 'text-stone-500 hover:text-stone-900'
                            }`}
                            title={`Align ${al}`}
                          >
                            {al[0].toUpperCase()}
                          </button>
                        ))}
                      </div>

                      {/* Weight buttons */}
                      <div className="flex bg-stone-100 p-0.5 rounded-lg border border-stone-200">
                        <button
                          onClick={() => handleUpdateActiveElement({ bold: !activeElement.bold })}
                          className={`rounded px-2 py-0.5 text-[9px] font-bold transition cursor-pointer ${
                            activeElement.bold
                              ? 'bg-stone-950 text-white shadow-sm'
                              : 'text-stone-500 hover:text-stone-900'
                          }`}
                          title="Toggle Bold"
                        >
                          B
                        </button>
                        <button
                          onClick={() => handleUpdateActiveElement({ italic: !activeElement.italic })}
                          className={`rounded px-2 py-0.5 text-[9px] font-bold italic transition cursor-pointer ${
                            activeElement.italic
                              ? 'bg-stone-950 text-white shadow-sm'
                              : 'text-stone-500 hover:text-stone-900'
                          }`}
                          title="Toggle Italic"
                        >
                          I
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Color Picker */}
                  <div>
                    <label className="block text-stone-500 mb-1 font-mono text-[9px] uppercase tracking-wide">Text Color</label>
                    <div className="flex gap-1.5 items-center">
                      <input
                        type="color"
                        value={activeElement.color || '#334155'}
                        onChange={(e) => handleUpdateActiveElement({ color: e.target.value })}
                        className="h-6 w-6 cursor-pointer rounded-md border border-stone-200 bg-white p-0 overflow-hidden"
                      />
                      <input
                        type="text"
                        value={activeElement.color || '#334155'}
                        onChange={(e) => handleUpdateActiveElement({ color: e.target.value })}
                        className="flex-1 rounded-lg border border-stone-200 bg-white px-2 py-1 font-mono text-[10px] uppercase text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-300"
                      />
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* STICKER PROPERTIES */}
            {activeElement.type === 'sticker' && (
              <div className="text-[10px] text-stone-500 italic bg-stone-50/50 p-3 rounded-2xl border border-stone-200/40 font-sans text-center">
                💡 Drag corners on the canvas to resize this sticker.
              </div>
            )}

            {/* PHOTO CUSTOM PROPERTIES */}
            {activeElement.type === 'image' && (
              <div className="space-y-4 text-xs text-stone-800 font-sans">
                <div>
                  <button
                    onClick={() => handleUpdateActiveElement({
                      x: 50,
                      y: 50,
                      width: profile.editorWidth - 28,
                      height: profile.editorHeight - 28,
                      rotation: 0,
                      borderRadius: 0
                    })}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-stone-900 hover:bg-stone-850 text-white font-extrabold py-2.5 px-4 text-[10px] uppercase tracking-wider transition-all duration-150 active:scale-95 cursor-pointer shadow-sm"
                  >
                    <span>Fit to Canvas Full Size</span>
                  </button>
                  <p className="text-[9px] text-stone-400 mt-1 text-center font-sans">
                    Stretches this image to occupy the full inside canvas.
                  </p>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-stone-600 mb-1 font-mono text-[10px] uppercase">
                    <span>Frame Radius (Corners)</span>
                    <span>{activeElement.borderRadius || 0}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="150"
                    value={activeElement.borderRadius || 0}
                    onChange={(e) => handleUpdateActiveElement({ borderRadius: parseInt(e.target.value) })}
                    className="w-full h-1 bg-stone-200 rounded accent-stone-900 cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* LAYER ARRANGEMENT */}
            <div className="space-y-3.5 border-t border-stone-200 pt-3.5 text-xs text-stone-850 font-sans">
              <div>
                <label className="block font-bold text-stone-600 mb-1.5 font-mono text-[10px] uppercase">Arrange order</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleBringToFront(activeElement.id)}
                    className="rounded-xl border border-stone-200 bg-white hover:bg-stone-50 p-2 font-mono text-[10px] font-bold text-stone-800 transition cursor-pointer uppercase tracking-wider text-center"
                  >
                    Bring Forward
                  </button>
                  <button
                    onClick={() => handleSendToBack(activeElement.id)}
                    className="rounded-xl border border-stone-200 bg-white hover:bg-stone-50 p-2 font-mono text-[10px] font-bold text-stone-800 transition cursor-pointer uppercase tracking-wider text-center"
                  >
                    Send Backward
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Neutral state - Card Canvas Theme & Background Studio */
          <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs space-y-4 animate-fadeIn font-sans">
            <div className="border-b border-stone-100 pb-2">
              <p className="font-extrabold text-stone-900 text-xs font-serif">Canvas Theme & Background Studio</p>
              <p className="text-[10px] text-stone-500 font-light mt-0.5">
                Customize solid hex colors, gradients, grid lines, and pattern overlays for your card canvas.
              </p>
            </div>

            {onUpdateDesign ? (
              <ColorAndStyleStudio
                design={design}
                onChangeDesign={(updated) => onUpdateDesign({ ...design, ...updated })}
              />
            ) : (
              <p className="text-[10px] text-stone-400 italic">
                Click any text message or sticker to edit properties.
              </p>
            )}
          </div>
        )}
      </div>
      )}

    </div>
  );
}
