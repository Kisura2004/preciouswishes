import React, { useState, useRef, useEffect } from 'react';
import { 
  Crop, 
  X, 
  Check, 
  RotateCw, 
  RotateCcw, 
  FlipHorizontal, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Square, 
  Circle, 
  Image as ImageIcon,
  RotateCcw as ResetIcon,
  Sparkles
} from 'lucide-react';
import { compressImageBase64 } from '../utils';

interface CropImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string;
  onApplyCrop: (croppedDataUrl: string, width?: number, height?: number) => void;
}

type CropAspect = 'free' | '1:1' | '4:3' | '3:4' | '16:9' | 'circle';

export function CropImageModal({ isOpen, onClose, imageSrc, onApplyCrop }: CropImageModalProps) {
  const [aspect, setAspect] = useState<CropAspect>('free');
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Crop box in percentage (0 to 100) relative to image container
  const [cropRect, setCropRect] = useState<{ x: number; y: number; width: number; height: number }>({
    x: 10,
    y: 10,
    width: 80,
    height: 80
  });

  const [imgNaturalSize, setImgNaturalSize] = useState<{ width: number; height: number }>({ width: 800, height: 600 });
  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({ width: 400, height: 300 });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    type: 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'w' | 'e' | null;
    startX: number;
    startY: number;
    startCrop: { x: number; y: number; width: number; height: number };
  }>({
    type: null,
    startX: 0,
    startY: 0,
    startCrop: { x: 10, y: 10, width: 80, height: 80 }
  });

  // Reset state when opening with a new image
  useEffect(() => {
    if (isOpen && imageSrc) {
      setZoom(1);
      setRotation(0);
      setFlipH(false);
      setAspect('free');
      setCropRect({ x: 10, y: 10, width: 80, height: 80 });

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        setImgNaturalSize({
          width: img.naturalWidth || img.width || 800,
          height: img.naturalHeight || img.height || 600
        });
      };
      img.src = imageSrc;
    }
  }, [isOpen, imageSrc]);

  // Adjust crop aspect ratio dynamically
  const applyAspectRatio = (newAspect: CropAspect) => {
    setAspect(newAspect);
    let targetRatio = 1;
    if (newAspect === 'free') return;
    if (newAspect === '1:1' || newAspect === 'circle') targetRatio = 1;
    else if (newAspect === '4:3') targetRatio = 4 / 3;
    else if (newAspect === '3:4') targetRatio = 3 / 4;
    else if (newAspect === '16:9') targetRatio = 16 / 9;

    const imgAspect = imgNaturalSize.width / (imgNaturalSize.height || 1);
    
    // Calculate width and height in percentage to match targetRatio
    let newWidth = 80;
    let newHeight = (newWidth / targetRatio) * (imgAspect);

    if (newHeight > 90) {
      newHeight = 80;
      newWidth = (newHeight * targetRatio) / (imgAspect);
    }

    newWidth = Math.min(95, Math.max(15, newWidth));
    newHeight = Math.min(95, Math.max(15, newHeight));

    const newX = (100 - newWidth) / 2;
    const newY = (100 - newHeight) / 2;

    setCropRect({
      x: Math.max(0, newX),
      y: Math.max(0, newY),
      width: newWidth,
      height: newHeight
    });
  };

  // Dragging / Resizing the Crop Box
  const handlePointerDown = (
    e: React.MouseEvent | React.TouchEvent, 
    type: 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'w' | 'e'
  ) => {
    e.stopPropagation();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    dragRef.current = {
      type,
      startX: clientX,
      startY: clientY,
      startCrop: { ...cropRect }
    };

    const handlePointerMove = (moveEvent: MouseEvent | TouchEvent) => {
      if (!dragRef.current.type || !containerRef.current) return;

      const currentX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : (moveEvent as MouseEvent).clientX;
      const currentY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : (moveEvent as MouseEvent).clientY;

      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const deltaXPct = ((currentX - dragRef.current.startX) / rect.width) * 100;
      const deltaYPct = ((currentY - dragRef.current.startY) / rect.height) * 100;

      const { type: handleType, startCrop } = dragRef.current;

      setCropRect((prev) => {
        let { x, y, width, height } = startCrop;

        if (handleType === 'move') {
          x = Math.max(0, Math.min(100 - width, startCrop.x + deltaXPct));
          y = Math.max(0, Math.min(100 - height, startCrop.y + deltaYPct));
          return { x, y, width, height };
        }

        // Resizing
        if (handleType.includes('e')) {
          width = Math.max(10, Math.min(100 - startCrop.x, startCrop.width + deltaXPct));
        }
        if (handleType.includes('w')) {
          const maxDelta = startCrop.width - 10;
          const clampedDelta = Math.max(-startCrop.x, Math.min(maxDelta, deltaXPct));
          x = startCrop.x + clampedDelta;
          width = startCrop.width - clampedDelta;
        }
        if (handleType.includes('s')) {
          height = Math.max(10, Math.min(100 - startCrop.y, startCrop.height + deltaYPct));
        }
        if (handleType.includes('n')) {
          const maxDelta = startCrop.height - 10;
          const clampedDelta = Math.max(-startCrop.y, Math.min(maxDelta, deltaYPct));
          y = startCrop.y + clampedDelta;
          height = startCrop.height - clampedDelta;
        }

        // Maintain fixed aspect ratio if locked
        if (aspect !== 'free') {
          let targetRatio = 1;
          if (aspect === '1:1' || aspect === 'circle') targetRatio = 1;
          else if (aspect === '4:3') targetRatio = 4 / 3;
          else if (aspect === '3:4') targetRatio = 3 / 4;
          else if (aspect === '16:9') targetRatio = 16 / 9;

          const imgAspect = imgNaturalSize.width / (imgNaturalSize.height || 1);
          height = (width / targetRatio) * imgAspect;

          if (y + height > 100) {
            height = 100 - y;
            width = (height * targetRatio) / imgAspect;
          }
        }

        return {
          x: Math.max(0, Math.min(90, x)),
          y: Math.max(0, Math.min(90, y)),
          width: Math.max(10, Math.min(100 - x, width)),
          height: Math.max(10, Math.min(100 - y, height))
        };
      });
    };

    const handlePointerUp = () => {
      dragRef.current.type = null;
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchmove', handlePointerMove);
    window.addEventListener('touchend', handlePointerUp);
  };

  // Perform Crisp High-Resolution Canvas Crop Export
  const handleApply = async () => {
    if (!imageSrc) return;
    setIsProcessing(true);

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Failed to load image for cropping'));
        img.src = imageSrc;
      });

      const natWidth = img.naturalWidth || img.width;
      const natHeight = img.naturalHeight || img.height;

      // 1. Calculate Crop Pixel Coordinates on source image
      const cropX = Math.round((cropRect.x / 100) * natWidth);
      const cropY = Math.round((cropRect.y / 100) * natHeight);
      const cropW = Math.round((cropRect.width / 100) * natWidth);
      const cropH = Math.round((cropRect.height / 100) * natHeight);

      // 2. Offscreen Canvas for cropping and transformations
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) throw new Error('Could not initialize canvas context');

      const isRotated90or270 = Math.abs(rotation % 180) === 90;
      canvas.width = isRotated90or270 ? cropH : cropW;
      canvas.height = isRotated90or270 ? cropW : cropH;

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Circle Mask if aspect is circle
      if (aspect === 'circle') {
        ctx.beginPath();
        const radius = Math.min(canvas.width, canvas.height) / 2;
        ctx.arc(canvas.width / 2, canvas.height / 2, radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
      }

      // Handle Rotation and Flip
      ctx.translate(canvas.width / 2, canvas.height / 2);
      if (rotation !== 0) {
        ctx.rotate((rotation * Math.PI) / 180);
      }
      if (flipH) {
        ctx.scale(-1, 1);
      }

      // Draw cropped slice of original image
      ctx.drawImage(
        img,
        cropX,
        cropY,
        cropW,
        cropH,
        -cropW / 2,
        -cropH / 2,
        cropW,
        cropH
      );

      ctx.restore();

      const exportedDataUrl = canvas.toDataURL(aspect === 'circle' ? 'image/png' : 'image/jpeg', 0.92);
      const optimizedUrl = await compressImageBase64(exportedDataUrl, 1600, 0.9);

      // Calculate suggested width/height for workspace display
      const targetAspect = canvas.width / canvas.height;
      let displayW = 160;
      let displayH = Math.round(displayW / targetAspect);
      if (displayH > 220) {
        displayH = 200;
        displayW = Math.round(displayH * targetAspect);
      }

      onApplyCrop(optimizedUrl, displayW, displayH);
      setIsProcessing(false);
      onClose();
    } catch (err) {
      console.error('Crop export failed:', err);
      setIsProcessing(false);
      alert('Unable to crop this image. Please try again.');
    }
  };

  const resetCrop = () => {
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setAspect('free');
    setCropRect({ x: 10, y: 10, width: 80, height: 80 });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99999] bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
      <div className="bg-white border border-stone-200 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="p-4 border-b border-stone-150 flex items-center justify-between bg-stone-50/70">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-xs">
              <Crop size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-900 font-serif">Crop & Adjust Photo</h3>
              <p className="text-[11px] text-stone-500">Drag frame corners or choose an aspect ratio preset</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-stone-200 text-stone-500 hover:text-stone-900 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Aspect Ratio Presets Toolbar */}
        <div className="p-2.5 bg-white border-b border-stone-150 flex items-center justify-between gap-1.5 overflow-x-auto scrollbar-none select-none">
          <div className="flex items-center gap-1">
            {[
              { id: 'free', label: 'Freeform', icon: Maximize2 },
              { id: '1:1', label: '1:1 Square', icon: Square },
              { id: '4:3', label: '4:3 Landscape', icon: ImageIcon },
              { id: '3:4', label: '3:4 Portrait', icon: ImageIcon },
              { id: '16:9', label: '16:9 Banner', icon: ImageIcon },
              { id: 'circle', label: 'Circle Cutout', icon: Circle }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => applyAspectRatio(item.id as CropAspect)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition flex items-center gap-1 cursor-pointer shrink-0 ${
                  aspect === item.id
                    ? 'bg-amber-400 text-stone-950 shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                }`}
              >
                <item.icon size={12} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Quick Transformations */}
          <div className="flex items-center gap-1 border-l border-stone-200 pl-2">
            <button
              type="button"
              onClick={() => setRotation((r) => (r - 90) % 360)}
              className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-stone-900 transition cursor-pointer"
              title="Rotate 90° Counter-Clockwise"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-stone-900 transition cursor-pointer"
              title="Rotate 90° Clockwise"
            >
              <RotateCw size={14} />
            </button>
            <button
              type="button"
              onClick={() => setFlipH((f) => !f)}
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                flipH ? 'bg-amber-400 text-stone-950' : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
              }`}
              title="Flip Horizontally"
            >
              <FlipHorizontal size={14} />
            </button>
          </div>
        </div>

        {/* Interactive Crop Canvas Area */}
        <div className="flex-1 bg-stone-950 p-4 sm:p-6 flex items-center justify-center overflow-hidden min-h-[320px] max-h-[50vh] relative select-none">
          <div
            ref={containerRef}
            className="relative max-w-full max-h-full flex items-center justify-center"
            style={{
              transform: `scale(${zoom})`,
              transition: 'transform 0.1s ease-out'
            }}
          >
            {/* Base Image Display */}
            <img
              src={imageSrc}
              alt="Cropping target"
              crossOrigin="anonymous"
              style={{
                transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1})`,
                maxHeight: '42vh',
                maxWidth: '100%',
                objectFit: 'contain'
              }}
              className="pointer-events-none rounded shadow-md"
            />

            {/* Dark Mask Backdrop overlay */}
            <div className="absolute inset-0 bg-black/55 pointer-events-none" />

            {/* Draggable & Resizable Interactive Crop Box */}
            <div
              style={{
                left: `${cropRect.x}%`,
                top: `${cropRect.y}%`,
                width: `${cropRect.width}%`,
                height: `${cropRect.height}%`,
                borderRadius: aspect === 'circle' ? '50%' : '4px'
              }}
              className="absolute border-2 border-amber-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] cursor-move select-none touch-none overflow-visible"
              onMouseDown={(e) => handlePointerDown(e, 'move')}
              onTouchStart={(e) => handlePointerDown(e, 'move')}
            >
              {/* Rule of Thirds Grid Lines */}
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-40">
                <div className="border-r border-b border-white/60" />
                <div className="border-r border-b border-white/60" />
                <div className="border-b border-white/60" />
                <div className="border-r border-b border-white/60" />
                <div className="border-r border-b border-white/60" />
                <div className="border-b border-white/60" />
                <div className="border-r border-white/60" />
                <div className="border-r border-white/60" />
                <div />
              </div>

              {/* 4 Corner Resize Handles */}
              <div
                onMouseDown={(e) => handlePointerDown(e, 'nw')}
                onTouchStart={(e) => handlePointerDown(e, 'nw')}
                className="absolute -top-2 -left-2 w-4 h-4 bg-amber-400 border-2 border-stone-900 rounded-full cursor-nwse-resize shadow-md hover:scale-125 transition-transform z-30"
              />
              <div
                onMouseDown={(e) => handlePointerDown(e, 'ne')}
                onTouchStart={(e) => handlePointerDown(e, 'ne')}
                className="absolute -top-2 -right-2 w-4 h-4 bg-amber-400 border-2 border-stone-900 rounded-full cursor-nesw-resize shadow-md hover:scale-125 transition-transform z-30"
              />
              <div
                onMouseDown={(e) => handlePointerDown(e, 'sw')}
                onTouchStart={(e) => handlePointerDown(e, 'sw')}
                className="absolute -bottom-2 -left-2 w-4 h-4 bg-amber-400 border-2 border-stone-900 rounded-full cursor-nesw-resize shadow-md hover:scale-125 transition-transform z-30"
              />
              <div
                onMouseDown={(e) => handlePointerDown(e, 'se')}
                onTouchStart={(e) => handlePointerDown(e, 'se')}
                className="absolute -bottom-2 -right-2 w-4 h-4 bg-amber-400 border-2 border-stone-900 rounded-full cursor-nwse-resize shadow-md hover:scale-125 transition-transform z-30"
              />

              {/* 4 Middle Side Handles */}
              <div
                onMouseDown={(e) => handlePointerDown(e, 'n')}
                onTouchStart={(e) => handlePointerDown(e, 'n')}
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-3 bg-amber-300 border-2 border-stone-900 rounded-full cursor-ns-resize z-30"
              />
              <div
                onMouseDown={(e) => handlePointerDown(e, 's')}
                onTouchStart={(e) => handlePointerDown(e, 's')}
                className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-6 h-3 bg-amber-300 border-2 border-stone-900 rounded-full cursor-ns-resize z-30"
              />
              <div
                onMouseDown={(e) => handlePointerDown(e, 'w')}
                onTouchStart={(e) => handlePointerDown(e, 'w')}
                className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-6 bg-amber-300 border-2 border-stone-900 rounded-full cursor-ew-resize z-30"
              />
              <div
                onMouseDown={(e) => handlePointerDown(e, 'e')}
                onTouchStart={(e) => handlePointerDown(e, 'e')}
                className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-3 h-6 bg-amber-300 border-2 border-stone-900 rounded-full cursor-ew-resize z-30"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions & Zoom Controller */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetCrop}
              className="px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
            >
              <ResetIcon size={12} />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-200 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={isProcessing}
              className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-bold shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? (
                <span>Processing...</span>
              ) : (
                <>
                  <Check size={14} />
                  <span>Apply Crop</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
