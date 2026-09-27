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
  Sliders,
  Plus,
  Minus,
  Crop,
  Cake,
  ZoomIn,
  ZoomOut,
  Hand,
  Check
} from 'lucide-react';
import { CardDesign, CardElement } from '../types';
import { FONTS_LIST, TEXT_GRADIENTS, RATIO_PROFILES } from '../constants';
import EmojiImage from './EmojiImage';
import ColorSpectrumPicker from './ColorSpectrumPicker';
import { buildTextStyle } from '../utils';
import { RatioIcon } from './RatioIcon';
import { CropImageModal } from './CropImageModal';
import { HelpTooltip } from './HelpTooltip';

interface CardWorkspaceProps {
  design: CardDesign;
  onUpdateDesign?: (newDesign: CardDesign, saveHistory?: boolean) => void;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
  readOnly?: boolean;
  onRequestBackgroundTab?: () => void;
  onRequestCakesTab?: () => void;
  hideToolbar?: boolean;
  userZoom?: number;
  onZoomChange?: (newZoom: number) => void;
}

export default function CardWorkspace({
  design,
  onUpdateDesign,
  selectedElementId = null,
  onSelectElement,
  readOnly = false,
  onRequestBackgroundTab,
  onRequestCakesTab,
  hideToolbar = false,
  userZoom,
  onZoomChange
}: CardWorkspaceProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gestureHistorySavedRef = useRef<boolean>(false);
  const currentRatio = design.aspectRatio || 'portrait';
  const profile = RATIO_PROFILES[currentRatio] || RATIO_PROFILES.portrait || RATIO_PROFILES.landscape;

  // Zoom management (syncs with userZoom prop if provided or manages internal state)
  const [internalZoom, setInternalZoom] = useState<number>(userZoom ?? 1);
  const activeZoom = userZoom ?? internalZoom;

  const handleSetZoom = (newZoom: number | ((prev: number) => number)) => {
    const resolved = typeof newZoom === 'function' ? newZoom(activeZoom) : newZoom;
    const clamped = Math.max(0.4, Math.min(3.0, Number(resolved.toFixed(2))));
    if (onZoomChange) {
      onZoomChange(clamped);
    } else {
      setInternalZoom(clamped);
    }
  };

  // Canvas Pan & Hand Tool State
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [isPanToolActive, setIsPanToolActive] = useState<boolean>(false);
  const [isSpacePressed, setIsSpacePressed] = useState<boolean>(false);
  const [showZoomMenu, setShowZoomMenu] = useState<boolean>(false);

  const panStartRef = useRef<{ clientX: number; clientY: number; startPanX: number; startPanY: number; moved: boolean }>({
    clientX: 0,
    clientY: 0,
    startPanX: 0,
    startPanY: 0,
    moved: false
  });

  const touchStartRef = useRef<{
    dist: number;
    initialZoom: number;
    midX: number;
    midY: number;
    initialPanX: number;
    initialPanY: number;
  } | null>(null);

  // Auto recenter view on aspect ratio change
  useEffect(() => {
    setPanOffset({ x: 0, y: 0 });
  }, [design.aspectRatio]);

  const [scale, setScale] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const isMobile = window.innerWidth < 1024;
      const availW = (isMobile ? window.innerWidth : window.innerWidth - 420) - 24;
      const availH = (isMobile ? window.innerHeight * 0.42 : window.innerHeight * 0.78) - 24;
      const edW = (RATIO_PROFILES[design.aspectRatio || 'portrait'] || RATIO_PROFILES.portrait).editorWidth;
      const edH = (RATIO_PROFILES[design.aspectRatio || 'portrait'] || RATIO_PROFILES.portrait).editorHeight;
      return Math.max(0.18, Math.min(1.15, Math.min(availW / edW, availH / edH)));
    }
    return 0.5;
  });
  const [clipboardElement, setClipboardElement] = useState<CardElement | null>(null);
  const [openTextOptionsId, setOpenTextOptionsId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [floatingTextTab, setFloatingTextTab] = useState<'font' | 'effects'>('font');
  const [croppingImageEl, setCroppingImageEl] = useState<CardElement | null>(null);

  const handleApplyImageCrop = (croppedDataUrl: string, width?: number, height?: number) => {
    if (!croppingImageEl || !onUpdateDesign) return;
    const updatedElements = design.elements.map((item) => {
      if (item.id === croppingImageEl.id) {
        return {
          ...item,
          src: croppedDataUrl,
          width: width || item.width,
          height: height || item.height
        };
      }
      return item;
    });
    onUpdateDesign({ ...design, elements: updatedElements }, true);
    setCroppingImageEl(null);
  };

  const longPressTimerRef = useRef<Record<string, NodeJS.Timeout>>({});

  const handleTextTouchStart = (e: React.TouchEvent, elId: string) => {
    if (readOnly) return;
    if (longPressTimerRef.current[elId]) {
      clearTimeout(longPressTimerRef.current[elId]);
    }
    longPressTimerRef.current[elId] = setTimeout(() => {
      onSelectElement?.(elId);
      setEditingTextId(elId);
      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        try { navigator.vibrate(40); } catch {}
      }
    }, 400);
  };

  const handleTextTouchEndOrCancel = (elId: string) => {
    if (longPressTimerRef.current[elId]) {
      clearTimeout(longPressTimerRef.current[elId]);
      delete longPressTimerRef.current[elId];
    }
  };

  const activeTextEl = design.elements.find((e) => e.id === openTextOptionsId);
  const [snapLines, setSnapLines] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });

  // Dynamically scale the fixed size layout space to perfectly preserve proportions on any device width and height
  useEffect(() => {
    if (!containerRef.current) return;
    const updateScale = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const w = containerRef.current.clientWidth || rect.width;
      const h = containerRef.current.clientHeight || rect.height;
      if (w <= 0 || h <= 0) return;

      // Provide generous breathing room on mobile and desktop so the entire card,
      // white border, shadow, handles, and rotation handle never touch or cut off at edges
      const isMobile = w < 640;
      const padX = isMobile ? 32 : 48;
      const padY = isMobile ? 36 : 48;

      const availW = Math.max(80, w - padX);
      const availH = Math.max(80, h - padY);

      const fitW = availW / profile.editorWidth;
      const fitH = availH / profile.editorHeight;
      const autoFit = Math.min(fitW, fitH, 1.15);
      const targetScale = Math.max(0.18, Math.min(4.0, autoFit * activeZoom));

      setScale(targetScale);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(containerRef.current);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [profile.editorWidth, profile.editorHeight, activeZoom, design.aspectRatio]);

  // Spacebar pan toggle & Zoom keyboard shortcuts (Ctrl + / -, Ctrl 0)
  useEffect(() => {
    if (readOnly) return;

    const handleKeyEvt = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || editingTextId) {
        return;
      }

      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        setIsSpacePressed(true);
      }

      if (e.ctrlKey || e.metaKey) {
        if (e.key === '=' || e.key === '+') {
          e.preventDefault();
          handleSetZoom(prev => Math.min(3.0, Number((prev + 0.25).toFixed(2))));
        } else if (e.key === '-') {
          e.preventDefault();
          handleSetZoom(prev => Math.max(0.4, Number((prev - 0.25).toFixed(2))));
        } else if (e.key === '0') {
          e.preventDefault();
          handleSetZoom(1.0);
          setPanOffset({ x: 0, y: 0 });
        }
      }
    };

    const handleKeyRelease = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyEvt);
    window.addEventListener('keyup', handleKeyRelease);
    return () => {
      window.removeEventListener('keydown', handleKeyEvt);
      window.removeEventListener('keyup', handleKeyRelease);
    };
  }, [editingTextId, activeZoom, readOnly]);

  // Mouse wheel: Ctrl/Cmd + Wheel to zoom in/out, wheel to pan when zoomed in
  useEffect(() => {
    const container = containerRef.current;
    if (!container || readOnly) return;

    const handleWheelEvt = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.15 : 0.85;
        handleSetZoom(prev => {
          const next = prev * factor;
          return Math.max(0.4, Math.min(3.0, Number(next.toFixed(2))));
        });
      } else if (activeZoom > 1.05 || panOffset.x !== 0 || panOffset.y !== 0) {
        e.preventDefault();
        setPanOffset(prev => ({
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY
        }));
      }
    };

    container.addEventListener('wheel', handleWheelEvt, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheelEvt);
    };
  }, [activeZoom, panOffset, readOnly]);
  
  // Dragging state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragStartRef = useRef<{ clientX: number; clientY: number; elX: number; elY: number }>({
    clientX: 0,
    clientY: 0,
    elX: 50,
    elY: 50
  });

  type HandleType = 'tl' | 'tr' | 'bl' | 'br' | 'rotate';

  const interactionRef = useRef<{
    mode: 'resize' | 'rotate' | null;
    handle: HandleType;
    elementId: string | null;
    centerX: number;
    centerY: number;
    initialClientX: number;
    initialClientY: number;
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
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || editingTextId) {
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
    mode: 'resize' | 'rotate',
    handle: HandleType = 'br'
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
      handle,
      elementId: el.id,
      centerX,
      centerY,
      initialClientX: clientX,
      initialClientY: clientY,
      initialDist: initialDist || 1,
      initialAngle,
      initialWidth: el.width || Math.round(rect.width) || 120,
      initialHeight: el.height || Math.round(rect.height) || 100,
      initialFontSize: el.fontSize || (el.type === 'sticker' ? 40 : 18),
      initialRotation: el.rotation || 0
    };
    
    gestureHistorySavedRef.current = false;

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
      
      const {
        mode,
        handle,
        elementId,
        centerX,
        centerY,
        initialClientX,
        initialClientY,
        initialDist,
        initialAngle,
        initialWidth,
        initialHeight,
        initialFontSize,
        initialRotation
      } = interactionRef.current;
      
      const shouldSaveHistory = !gestureHistorySavedRef.current;
      if (shouldSaveHistory) {
        gestureHistorySavedRef.current = true;
      }

      if (mode === 'resize') {
        // DIAGONAL CORNER RESIZE -> Scales font size (for text/stickers) or width/height (for images)
        const currentDist = Math.hypot(mX - centerX, mY - centerY);
        const ratio = currentDist / initialDist;
        
        const updatedElements = design.elements.map((item) => {
          if (item.id !== elementId) return item;
          if (item.type === 'text' || item.type === 'sticker') {
            const newFS = Math.max(10, Math.min(160, Math.round(initialFontSize * ratio)));
            const newW = item.width ? Math.max(40, Math.min(800, Math.round(initialWidth * ratio))) : item.width;
            return { ...item, fontSize: newFS, width: newW };
          } else {
            const newW = Math.max(30, Math.min(800, Math.round(initialWidth * ratio)));
            const newH = Math.max(30, Math.min(800, Math.round(initialHeight * ratio)));
            return { ...item, width: newW, height: newH };
          }
        });
        onUpdateDesign({ ...design, elements: updatedElements }, shouldSaveHistory);
      } else if (mode === 'rotate') {
        const currentAngle = Math.atan2(mY - centerY, mX - centerX);
        const angleDiffRad = currentAngle - initialAngle;
        const angleDiffDeg = (angleDiffRad * 180) / Math.PI;
        let newRot = Math.round((initialRotation + angleDiffDeg) % 360);
        if (newRot < 0) newRot += 360;
        
        // Snap rotation into place at 0, 90, 180, 270, 360 degrees
        const snapAngles = [0, 90, 180, 270, 360];
        const ROT_SNAP_THRESHOLD = 6;
        for (const snap of snapAngles) {
          if (Math.abs(newRot - snap) <= ROT_SNAP_THRESHOLD) {
            newRot = snap % 360;
            break;
          }
        }

        const updatedElements = design.elements.map((item) => {
          if (item.id !== elementId) return item;
          return { ...item, rotation: newRot };
        });
        onUpdateDesign({ ...design, elements: updatedElements }, shouldSaveHistory);
      }
    };
    
    const handleWindowEnd = () => {
      interactionRef.current = null;
      gestureHistorySavedRef.current = false;
      setSnapLines({ x: false, y: false });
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
    if (isSpacePressed || isPanToolActive || e.button === 1) {
      return;
    }
    e.stopPropagation();
    if (onSelectElement) {
      onSelectElement(el.id);
    }

    gestureHistorySavedRef.current = false;
    setDraggingId(el.id);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      elX: el.x,
      elY: el.y
    };
  };

  const handleElementTouchStart = (e: React.TouchEvent, el: CardElement) => {
    if (isPanToolActive || e.touches.length >= 2) {
      return;
    }
    e.stopPropagation();
    if (onSelectElement) {
      onSelectElement(el.id);
    }

    gestureHistorySavedRef.current = false;
    if (e.touches.length === 1) {
      setDraggingId(el.id);
      dragStartRef.current = {
        clientX: e.touches[0].clientX,
        clientY: e.touches[0].clientY,
        elX: el.x,
        elY: el.y
      };
    }
  };

  // Canvas Mouse and Touch Pan Handling
  const handleContainerMouseDown = (e: React.MouseEvent) => {
    if (readOnly) return;
    if ((e.target as HTMLElement).closest('button, input, select, textarea, .floating-popover')) {
      return;
    }

    const isMiddleClick = e.button === 1;
    const isTargetingCardElement = !!(e.target as HTMLElement).closest('.selectable-card-element');

    if (isMiddleClick || isPanToolActive || isSpacePressed || !isTargetingCardElement) {
      if (isMiddleClick || isPanToolActive || isSpacePressed) {
        e.preventDefault();
      }
      setIsPanning(true);
      panStartRef.current = {
        clientX: e.clientX,
        clientY: e.clientY,
        startPanX: panOffset.x,
        startPanY: panOffset.y,
        moved: false
      };

      const handleWindowPanMove = (moveEvt: MouseEvent) => {
        const dx = moveEvt.clientX - panStartRef.current.clientX;
        const dy = moveEvt.clientY - panStartRef.current.clientY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
          panStartRef.current.moved = true;
        }
        setPanOffset({
          x: panStartRef.current.startPanX + dx,
          y: panStartRef.current.startPanY + dy
        });
      };

      const handleWindowPanEnd = () => {
        setIsPanning(false);
        window.removeEventListener('mousemove', handleWindowPanMove);
        window.removeEventListener('mouseup', handleWindowPanEnd);
      };

      window.addEventListener('mousemove', handleWindowPanMove);
      window.addEventListener('mouseup', handleWindowPanEnd);
    }
  };

  const handleContainerTouchStart = (e: React.TouchEvent) => {
    if (readOnly) return;
    if ((e.target as HTMLElement).closest('button, input, select, textarea, .floating-popover')) {
      return;
    }

    if (e.touches.length === 2) {
      // Clear any single-element drag state when initiating 2-finger pinch
      setDraggingId(null);
      gestureHistorySavedRef.current = false;
      setSnapLines({ x: false, y: false });

      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const midX = (t1.clientX + t2.clientX) / 2;
      const midY = (t1.clientY + t2.clientY) / 2;

      touchStartRef.current = {
        dist: dist || 1,
        initialZoom: activeZoom,
        midX,
        midY,
        initialPanX: panOffset.x,
        initialPanY: panOffset.y
      };
      return;
    }

    const isTargetingCardElement = !!(e.target as HTMLElement).closest('.selectable-card-element');
    if (isPanToolActive || !isTargetingCardElement) {
      if (e.touches.length === 1) {
        setIsPanning(true);
        panStartRef.current = {
          clientX: e.touches[0].clientX,
          clientY: e.touches[0].clientY,
          startPanX: panOffset.x,
          startPanY: panOffset.y,
          moved: false
        };
      }
    }
  };

  const handleContainerTouchMove = (e: React.TouchEvent) => {
    if (readOnly) return;
    if (e.touches.length === 2 && touchStartRef.current) {
      e.preventDefault();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const currentDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const ratio = currentDist / touchStartRef.current.dist;
      const nextZoom = Math.max(0.4, Math.min(3.0, Number((touchStartRef.current.initialZoom * ratio).toFixed(2))));
      handleSetZoom(nextZoom);

      const curMidX = (t1.clientX + t2.clientX) / 2;
      const curMidY = (t1.clientY + t2.clientY) / 2;
      const deltaX = curMidX - touchStartRef.current.midX;
      const deltaY = curMidY - touchStartRef.current.midY;
      setPanOffset({
        x: touchStartRef.current.initialPanX + deltaX,
        y: touchStartRef.current.initialPanY + deltaY
      });
      return;
    }

    if (isPanning && e.touches.length === 1) {
      const dx = e.touches[0].clientX - panStartRef.current.clientX;
      const dy = e.touches[0].clientY - panStartRef.current.clientY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        panStartRef.current.moved = true;
      }
      setPanOffset({
        x: panStartRef.current.startPanX + dx,
        y: panStartRef.current.startPanY + dy
      });
    }
  };

  const handleContainerTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      touchStartRef.current = null;
    }
    if (e.touches.length === 0) {
      setIsPanning(false);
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

    // SNAP TO EXACT CENTER (50%) IF WITHIN 2%
    let isSnappedX = false;
    let isSnappedY = false;
    if (Math.abs(newX - 50) <= 2) {
      newX = 50;
      isSnappedX = true;
    }
    if (Math.abs(newY - 50) <= 2) {
      newY = 50;
      isSnappedY = true;
    }
    setSnapLines({ x: isSnappedX, y: isSnappedY });

    // ONLY update position (x, y) - element size NEVER changes when moving around
    const updatedElements = design.elements.map((el) =>
      el.id === draggingId ? { ...el, x: newX, y: newY } : el
    );

    const shouldSaveHistory = !gestureHistorySavedRef.current;
    if (shouldSaveHistory) {
      gestureHistorySavedRef.current = true;
    }

    onUpdateDesign({ ...design, elements: updatedElements }, shouldSaveHistory);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!draggingId || !cardRef.current || !onUpdateDesign) return;

    const shouldSaveHistory = !gestureHistorySavedRef.current;
    if (shouldSaveHistory) {
      gestureHistorySavedRef.current = true;
    }

    if (e.touches.length >= 1) {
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

      // SNAP TO EXACT CENTER (50%) IF WITHIN 2%
      let isSnappedX = false;
      let isSnappedY = false;
      if (Math.abs(newX - 50) <= 2) {
        newX = 50;
        isSnappedX = true;
      }
      if (Math.abs(newY - 50) <= 2) {
        newY = 50;
        isSnappedY = true;
      }
      setSnapLines({ x: isSnappedX, y: isSnappedY });

      // ONLY update position (x, y) - element size NEVER changes when moving around
      const updatedElements = design.elements.map((el) =>
        el.id === draggingId ? { ...el, x: newX, y: newY } : el
      );

      onUpdateDesign({ ...design, elements: updatedElements }, shouldSaveHistory);
    }
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    gestureHistorySavedRef.current = false;
    setSnapLines({ x: false, y: false });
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
    <div className="w-full h-full flex flex-col items-center justify-center text-stone-800 relative min-h-0" onMouseUp={readOnly ? undefined : handleDragEnd}>
      
      {/* ASPECT RATIO SELECTOR BAR */}
      {!readOnly && !hideToolbar && (
        <div className="w-full bg-white border border-stone-200/90 p-2.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow-2xs select-none">
          <div className="flex items-center gap-1.5 pl-1">
            <Sliders size={14} className="text-amber-600" />
            <span className="text-xs font-bold text-stone-800 tracking-wide">Card Aspect Ratio:</span>
            <HelpTooltip
              title="Card Shape & Ratio"
              text="Pick Portrait (tall greeting card), Landscape (wide photo card), or Square (1:1). Your downloaded card will match this exact shape!"
              position="top"
            />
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
                  <RatioIcon ratio={ratioKey} className="w-4 h-4" />
                  <span className="capitalize">{ratioKey}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* DOCKED ACTIVE ELEMENT CONTROLS BAR (Always 100% visible & accessible across all aspect ratios) */}
      {!readOnly && !hideToolbar && selectedElementId && (() => {
        const selEl = design.elements.find((e) => e.id === selectedElementId);
        if (!selEl) return null;

        return (
          <div className="w-full bg-stone-900 text-white p-2 sm:px-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 shadow-md border border-stone-700 animate-fadeIn select-none">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-amber-400 text-stone-950 font-mono">
                {selEl.type === 'image' ? 'Photo' : selEl.type === 'text' ? 'Text' : 'Sticker'}
              </span>
              <span className="text-xs text-stone-300 font-medium truncate max-w-[120px] sm:max-w-[200px]">
                {selEl.type === 'text' ? `"${selEl.text?.slice(0, 18) || 'Text'}"` : selEl.type === 'image' ? 'Image Layer' : `Sticker ${selEl.src || ''}`}
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {selEl.type === 'image' && (
                <>
                  <button
                    type="button"
                    onClick={() => setCroppingImageEl(selEl)}
                    className="px-3 py-1 bg-amber-400 hover:bg-amber-300 text-stone-950 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs transition active:scale-95"
                    title="Crop and adjust photo dimensions"
                  >
                    <Crop size={13} className="text-stone-950" />
                    <span>Crop Image</span>
                  </button>

                  {onRequestCakesTab && (
                    <button
                      type="button"
                      onClick={onRequestCakesTab}
                      className="px-2.5 py-1 bg-stone-800 hover:bg-amber-400 hover:text-stone-950 text-stone-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition active:scale-95 border border-stone-700 hover:border-amber-400"
                      title="Choose or swap birthday cake style"
                    >
                      <Cake size={13} className="text-amber-400" />
                      <span>Change Cake</span>
                    </button>
                  )}
                </>
              )}

              {selEl.type === 'text' && (
                <button
                  type="button"
                  onClick={() => setOpenTextOptionsId(openTextOptionsId === selEl.id ? null : selEl.id)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition ${
                    openTextOptionsId === selEl.id ? 'bg-amber-400 text-stone-950' : 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                  }`}
                  title="Open font and styling options"
                >
                  <Type size={13} />
                  <span>Text Options</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleBringToFront(selEl.id)}
                className="px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-white rounded-xl text-xs font-medium flex items-center gap-1 cursor-pointer transition"
                title="Bring to Front"
              >
                <BringToFront size={12} className="text-amber-400" />
                <span className="hidden sm:inline">Front</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendToBack(selEl.id)}
                className="px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-white rounded-xl text-xs font-medium flex items-center gap-1 cursor-pointer transition"
                title="Send to Back"
              >
                <SendToBack size={12} className="text-amber-400" />
                <span className="hidden sm:inline">Back</span>
              </button>

              <button
                type="button"
                onClick={() => handleDuplicateElement(selEl.id)}
                className="px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-white rounded-xl text-xs font-medium flex items-center gap-1 cursor-pointer transition"
                title="Duplicate Element"
              >
                <Copy size={12} />
                <span className="hidden sm:inline">Duplicate</span>
              </button>

              <button
                type="button"
                onClick={() => handleDeleteElement(selEl.id)}
                className="px-2.5 py-1 bg-rose-600/90 hover:bg-rose-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                title="Delete Element"
              >
                <Trash2 size={12} />
                <span className="hidden sm:inline">Delete</span>
              </button>

              <HelpTooltip 
                title="Element Controls"
                text="Use these buttons to crop your photo, change layers (bring forward or send back), duplicate, or delete this item from your card."
                position="bottom"
              />
            </div>
          </div>
        );
      })()}

      {/* CANVAS CONTAINER */}
      <div className="w-full flex-1 flex flex-col items-center justify-center min-h-0 relative overflow-hidden">
        <div 
          ref={containerRef}
          onMouseDown={handleContainerMouseDown}
          onTouchStart={handleContainerTouchStart}
          onTouchMove={handleContainerTouchMove}
          onTouchEnd={handleContainerTouchEnd}
          className={`relative w-full h-full flex items-center justify-center p-1 sm:p-4 select-none overflow-hidden touch-none ${
            isPanning ? 'cursor-grabbing' : isSpacePressed || isPanToolActive ? 'cursor-grab' : ''
          }`}
        >
          {/* Status banner when zoomed in or panned */}
          {(activeZoom > 1.05 || panOffset.x !== 0 || panOffset.y !== 0) && !readOnly && (
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 sm:left-auto sm:right-3 sm:translate-x-0 z-30 pointer-events-auto flex items-center gap-1.5 sm:gap-2 bg-stone-900/90 backdrop-blur-md text-white text-[10px] sm:text-[11px] px-3 py-1.5 rounded-full shadow-md border border-stone-700/80 animate-fadeIn whitespace-nowrap">
              <span className="font-semibold text-amber-400">Zoomed {Math.round(activeZoom * 100)}%</span>
              <span className="text-stone-400 hidden sm:inline">•</span>
              <span className="text-stone-300 hidden sm:inline">Pinch or drag to explore</span>
              <button
                type="button"
                onClick={() => {
                  handleSetZoom(1.0);
                  setPanOffset({ x: 0, y: 0 });
                }}
                className="ml-1 px-2 py-0.5 rounded-md bg-stone-700 hover:bg-amber-400 hover:text-stone-950 font-bold transition text-[10px] cursor-pointer"
                title="Reset view to 100% and center"
              >
                Reset
              </button>
            </div>
          )}

          <div
            style={{
              width: `${profile.editorWidth * scale}px`,
              height: `${profile.editorHeight * scale}px`,
              position: 'relative',
              flexShrink: 0,
              transform: `translate(${panOffset.x}px, ${panOffset.y}px)`,
              transition: isPanning ? 'none' : 'transform 0.1s ease-out'
            }}
            className="transition-all duration-75 ease-out shadow-2xl rounded-2xl"
          >
            <div 
              ref={cardRef}
              id="preciouswishes-print-card"
              className="absolute left-0 top-0 overflow-visible rounded-2xl shadow-2xl border-[12px] border-white select-none touch-none transition-shadow ring-1 ring-black/5"
              style={{
                width: `${profile.editorWidth}px`,
                height: `${profile.editorHeight}px`,
                background: design.backgroundGradient || design.backgroundColor || '#FFFFFF',
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
              onMouseMove={readOnly ? undefined : handleMouseMove}
              onTouchMove={readOnly ? undefined : handleTouchMove}
              onMouseUp={readOnly ? undefined : handleDragEnd}
              onTouchEnd={readOnly ? undefined : handleDragEnd}
              onClick={readOnly ? undefined : (e) => {
                if (panStartRef.current.moved) return;
                onSelectElement?.(null);
                setOpenTextOptionsId(null);
              }}
            >
            {/* Center Snap Guide Lines */}
            {snapLines.x && (
              <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] bg-amber-500/90 shadow-sm z-40 animate-pulse border-r border-stone-900/40" />
            )}
            {snapLines.y && (
              <div className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-amber-500/90 shadow-sm z-40 animate-pulse border-b border-stone-900/40" />
            )}

            {/* Inner Clipped Surface for Background Image & Textures (so handles/controls never clip) */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl z-0">
              {/* Custom Background Image Layer with fine-tuning opacity, blur, brightness, contrast, and fit */}
              {design.backgroundImage && (
                <div 
                  className="pointer-events-none absolute inset-0 z-0"
                  style={{
                    backgroundImage: `url('${design.backgroundImage}')`,
                    backgroundSize: design.backgroundImageFit === 'tile' ? 'auto' : (design.backgroundImageFit || 'cover'),
                    backgroundRepeat: design.backgroundImageFit === 'tile' ? 'repeat' : 'no-repeat',
                    backgroundPosition: 'center',
                    opacity: (design.backgroundImageOpacity ?? 100) / 100,
                    filter: `blur(${design.backgroundImageBlur || 0}px) brightness(${design.backgroundImageBrightness ?? 100}%) contrast(${design.backgroundImageContrast ?? 100}%)`
                  }}
                />
              )}

              {/* Pattern layers on layout */}
              {design.backgroundPattern === 'dots' && (
                <div className="pointer-events-none absolute inset-0 pattern-dots opacity-40 z-0" />
              )}
              {design.backgroundPattern === 'dots-white' && (
                <div className="pointer-events-none absolute inset-0 pattern-dots-white opacity-40 z-0" />
              )}
              {design.backgroundPattern === 'grid' && (
                <div className="pointer-events-none absolute inset-0 pattern-grid opacity-50 z-0" />
              )}
              {design.backgroundPattern === 'grid-white' && (
                <div className="pointer-events-none absolute inset-0 pattern-grid-white opacity-50 z-0" />
              )}
              {design.backgroundPattern === 'stripes' && (
                <div className="pointer-events-none absolute inset-0 pattern-stripes opacity-40 z-0" />
              )}
              {design.backgroundPattern === 'stripes-white' && (
                <div className="pointer-events-none absolute inset-0 pattern-stripes-white opacity-40 z-0" />
              )}
              {design.backgroundPattern === 'crosshatch' && (
                <div className="pointer-events-none absolute inset-0 pattern-crosshatch opacity-40 z-0" />
              )}
              {design.backgroundPattern === 'mesh' && (
                <div className="pointer-events-none absolute inset-0 pattern-mesh opacity-70 z-0" />
              )}
            </div>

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
                  className={`absolute p-2 select-none touch-none transition-shadow duration-75 selectable-card-element ${
                    readOnly ? '' : 'cursor-pointer'
                  } ${
                    isSelected 
                      ? 'ring-2 ring-amber-400 ring-offset-2 rounded-lg bg-amber-50/10 backdrop-blur-[0.5px] shadow-sm' 
                      : (!readOnly ? 'hover:ring-1 hover:ring-stone-300 rounded' : '')
                  }`}
                >
                  {el.type === 'text' ? (
                    editingTextId === el.id && !readOnly ? (
                      <textarea
                        autoFocus
                        value={el.text || ''}
                        onChange={(e) => {
                          if (!onUpdateDesign) return;
                          const updatedElements = design.elements.map((item) =>
                            item.id === el.id ? { ...item, text: e.target.value } : item
                          );
                          onUpdateDesign({ ...design, elements: updatedElements }, false);
                        }}
                        onBlur={() => setEditingTextId(null)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            setEditingTextId(null);
                          }
                        }}
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                        style={{
                          ...buildTextStyle(el),
                          width: el.width ? `${el.width}px` : undefined,
                          minWidth: '120px',
                          maxWidth: el.width ? `${el.width}px` : '320px',
                          background: 'rgba(255, 255, 255, 0.95)',
                          boxShadow: '0 0 0 2px #f59e0b, 0 4px 14px rgba(0,0,0,0.18)',
                          borderRadius: '8px',
                          padding: '4px 8px',
                          outline: 'none',
                          resize: 'none',
                        }}
                        className={`${fontClass} leading-relaxed whitespace-pre-wrap ${el.bold ? 'font-bold' : ''} ${el.italic ? 'italic' : ''}`}
                        rows={Math.max(1, (el.text || '').split('\n').length)}
                      />
                    ) : (
                      <div
                        onClick={(e) => {
                          if (!readOnly) {
                            e.stopPropagation();
                            onSelectElement?.(el.id);
                          }
                        }}
                        onDoubleClick={(e) => {
                          if (!readOnly) {
                            e.stopPropagation();
                            onSelectElement?.(el.id);
                            setEditingTextId(el.id);
                          }
                        }}
                        onTouchStart={(e) => handleTextTouchStart(e, el.id)}
                        onTouchMove={() => handleTextTouchEndOrCancel(el.id)}
                        onTouchEnd={() => handleTextTouchEndOrCancel(el.id)}
                        onTouchCancel={() => handleTextTouchEndOrCancel(el.id)}
                        className="group/text relative cursor-text"
                        title="Double-click on PC or tap & hold on mobile to edit text"
                      >
                        <p
                          style={{
                            ...buildTextStyle(el),
                            width: el.width ? `${el.width}px` : (el.fontSize && el.fontSize > 24 ? '360px' : '260px'),
                            maxWidth: '100%',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                          }}
                          className={`${fontClass} leading-relaxed ${el.bold ? 'font-bold' : ''} ${el.italic ? 'italic' : ''}`}
                        >
                          {el.text || 'Type Message...'}
                        </p>
                        {!readOnly && (
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold bg-amber-400 text-stone-900 px-1.5 py-0.5 rounded-full shadow opacity-0 group-hover/text:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                            Double-click or Tap & Hold to edit
                          </span>
                        )}
                      </div>
                    )
                  ) : el.type === 'sticker' ? (
                    <div
                      style={{
                        width: `${el.width || el.fontSize || 40}px`,
                        height: `${el.height || el.fontSize || 40}px`,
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
                      <div className="absolute inset-0 border-2 border-amber-500/90 pointer-events-none rounded" style={{ borderStyle: 'dashed' }} />
                      
                      {/* 4 CORNER RESIZE HANDLES (Corner resize only) */}
                      {/* Top-Left */}
                      <div 
                        onMouseDown={(e) => handleHandleStart(e, el, 'resize', 'tl')}
                        onTouchStart={(e) => handleHandleStart(e, el, 'resize', 'tl')}
                        className="absolute -top-4 -left-4 h-8 w-8 flex items-center justify-center cursor-nwse-resize z-50 touch-none"
                        title="Drag corner to resize"
                      >
                        <div className="h-4 w-4 bg-amber-400 border-2 border-stone-900 rounded-full shadow-md hover:scale-125 transition-transform" />
                      </div>
                      {/* Top-Right */}
                      <div 
                        onMouseDown={(e) => handleHandleStart(e, el, 'resize', 'tr')}
                        onTouchStart={(e) => handleHandleStart(e, el, 'resize', 'tr')}
                        className="absolute -top-4 -right-4 h-8 w-8 flex items-center justify-center cursor-nesw-resize z-50 touch-none"
                        title="Drag corner to resize"
                      >
                        <div className="h-4 w-4 bg-amber-400 border-2 border-stone-900 rounded-full shadow-md hover:scale-125 transition-transform" />
                      </div>
                      {/* Bottom-Left */}
                      <div 
                        onMouseDown={(e) => handleHandleStart(e, el, 'resize', 'bl')}
                        onTouchStart={(e) => handleHandleStart(e, el, 'resize', 'bl')}
                        className="absolute -bottom-4 -left-4 h-8 w-8 flex items-center justify-center cursor-nesw-resize z-50 touch-none"
                        title="Drag corner to resize"
                      >
                        <div className="h-4 w-4 bg-amber-400 border-2 border-stone-900 rounded-full shadow-md hover:scale-125 transition-transform" />
                      </div>
                      {/* Bottom-Right */}
                      <div 
                        onMouseDown={(e) => handleHandleStart(e, el, 'resize', 'br')}
                        onTouchStart={(e) => handleHandleStart(e, el, 'resize', 'br')}
                        className="absolute -bottom-4 -right-4 h-8 w-8 flex items-center justify-center cursor-nwse-resize z-50 touch-none"
                        title="Drag corner to resize"
                      >
                        <div className="h-4 w-4 bg-amber-400 border-2 border-stone-900 rounded-full shadow-md hover:scale-125 transition-transform" />
                      </div>

                      {/* ROTATION HANDLE - Guaranteed visible inside canvas */}
                      {el.y <= 24 ? (
                        <div 
                          onMouseDown={(e) => handleHandleStart(e, el, 'rotate', 'rotate')}
                          onTouchStart={(e) => handleHandleStart(e, el, 'rotate', 'rotate')}
                          className="absolute -bottom-10 left-1/2 -translate-x-1/2 h-7 w-7 bg-stone-900 text-amber-400 border-2 border-amber-400 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing z-50 shadow-md hover:scale-110 transition-transform animate-fadeIn touch-none"
                          title="Click & Drag to Rotate"
                        >
                          <RotateCw size={12} />
                        </div>
                      ) : (
                        <>
                          <div className="absolute -top-7 left-1/2 -translate-x-1/2 w-[2px] h-2 bg-amber-500 pointer-events-none z-40" />
                          <div 
                            onMouseDown={(e) => handleHandleStart(e, el, 'rotate', 'rotate')}
                            onTouchStart={(e) => handleHandleStart(e, el, 'rotate', 'rotate')}
                            style={{ transform: 'translateX(-50%)' }}
                            className="absolute -top-12 left-1/2 h-7 w-7 bg-stone-900 text-amber-400 border-2 border-amber-400 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing z-50 shadow-md hover:scale-110 transition-transform animate-fadeIn touch-none"
                            title="Click & Drag to Rotate"
                          >
                            <RotateCw size={12} />
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              );
            })}

            {/* CANVAS OVERLAY CONTROL BAR FOR SELECTED ELEMENT (Strictly constrained inside canvas boundaries) */}
            {selectedElementId && !readOnly && (() => {
              const selEl = design.elements.find((e) => e.id === selectedElementId);
              if (!selEl) return null;

              // Calculate boundaries with ratio awareness (Landscape 800w, Portrait 500w, Square 600w)
              const cardW = profile.editorWidth;
              const cardH = profile.editorHeight;
              
              // Approx half width of toolbar in pixels (toolbar is ~240px)
              const halfBarW = selEl.type === 'text' || selEl.type === 'image' ? 125 : 100;
              const currentXPx = (selEl.x / 100) * cardW;
              const clampedXPx = Math.max(halfBarW + 20, Math.min(cardW - halfBarW - 20, currentXPx));
              const leftPct = (clampedXPx / cardW) * 100;

              // Determine Y position: if element is in upper third, place control bar below element, else above
              const currentYPx = (selEl.y / 100) * cardH;
              const elHeight = selEl.height || (selEl.fontSize ? selEl.fontSize * 1.5 : 40);
              const placeBelow = currentYPx < cardH * 0.35 || (currentYPx - elHeight / 2 < 60);
              
              let targetYPx: number;
              if (placeBelow) {
                targetYPx = currentYPx + elHeight / 2 + 34;
              } else {
                targetYPx = currentYPx - elHeight / 2 - 34;
              }
              const clampedYPx = Math.max(34, Math.min(cardH - 34, targetYPx));
              const topPct = (clampedYPx / cardH) * 100;

              // Dynamic scale so buttons are comfortably touchable and legible on mobile
              const counterScale = scale < 0.65 ? Math.min(1.4, Number((0.65 / scale).toFixed(2))) : 1.0;

              return (
                <div
                  onClick={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: `translate(-50%, -50%) scale(${counterScale})`,
                    transformOrigin: 'center center',
                  }}
                  className="absolute bg-stone-900/95 backdrop-blur-md border border-stone-700/80 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 sm:gap-2 text-white z-[9990] shadow-2xl whitespace-nowrap animate-fadeIn select-none touch-auto"
                >
                  {selEl.type === 'image' && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCroppingImageEl(selEl);
                        }}
                        className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-stone-950 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer shadow-xs active:scale-95 transition"
                        title="Crop Image"
                      >
                        <Crop size={11} className="text-stone-950" />
                        <span>Crop</span>
                      </button>
                      <div className="w-[1px] h-3 bg-stone-700" />
                    </>
                  )}
                  {selEl.type === 'text' && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenTextOptionsId(openTextOptionsId === selEl.id ? null : selEl.id);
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
                    onClick={(e) => { e.stopPropagation(); handleBringToFront(selEl.id); }}
                    className="px-2 py-0.5 hover:bg-stone-700 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer text-stone-200 hover:text-white"
                    title="Bring to Front"
                  >
                    <BringToFront size={11} className="text-amber-400" />
                    <span className="hidden sm:inline">Front</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleSendToBack(selEl.id); }}
                    className="px-2 py-0.5 hover:bg-stone-700 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer text-stone-200 hover:text-white"
                    title="Send to Back"
                  >
                    <SendToBack size={11} className="text-amber-400" />
                    <span className="hidden sm:inline">Back</span>
                  </button>
                  <div className="w-[1px] h-3 bg-stone-700" />
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleDuplicateElement(selEl.id); }}
                    className="px-2 py-0.5 hover:bg-stone-700 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer text-stone-200 hover:text-white"
                    title="Duplicate Element"
                  >
                    <Copy size={11} />
                    <span className="hidden sm:inline">Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleDeleteElement(selEl.id); }}
                    className="px-2 py-0.5 bg-rose-600/80 hover:bg-rose-600 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer text-white"
                    title="Delete Element"
                  >
                    <Trash2 size={11} />
                    <span>Delete</span>
                  </button>
                </div>
              );
            })()}

            {/* FLOATING TEXT OPTIONS & EFFECTS POPOVER - ULTRA COMPACT (50% SMALLER) & SAFE BOUNDS */}
            {activeTextEl && selectedElementId === activeTextEl.id && !readOnly && (
              <div
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  left: `${Math.max(22, Math.min(78, activeTextEl.x))}%`,
                  ...(activeTextEl.y > 50 ? {
                    bottom: `${Math.min(85, Math.max(2, 100 - activeTextEl.y + 3))}%`,
                    maxHeight: 'min(220px, calc(100% - 16px))',
                  } : {
                    top: `${Math.min(85, Math.max(2, activeTextEl.y + 3))}%`,
                    maxHeight: 'min(220px, calc(100% - 16px))',
                  }),
                  transform: 'translateX(-50%)',
                }}
                className="z-[9999] bg-white/98 backdrop-blur-xl border border-stone-200/90 rounded-xl p-2 shadow-xl w-[210px] sm:w-[230px] max-w-[calc(100vw-24px)] animate-fadeIn text-stone-900 pointer-events-auto overflow-y-auto scrollbar-thin space-y-1.5"
              >
                {/* Popover Header */}
                <div className="flex justify-between items-center pb-1 border-b border-stone-200/80">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-stone-800 font-serif">
                    <Type size={11} className="text-amber-600" />
                    <span>Text Formatting</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenTextOptionsId(null);
                    }}
                    className="text-stone-400 hover:text-stone-700 text-[10px] font-bold px-1 rounded hover:bg-stone-100 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                {/* Sub-tab switcher: Font & Style vs Text Effects */}
                <div className="flex bg-stone-100 p-0.5 rounded-lg border border-stone-200 gap-0.5">
                  <button
                    type="button"
                    onClick={() => setFloatingTextTab('font')}
                    className={`flex-1 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                      floatingTextTab === 'font' ? 'bg-white text-stone-900 shadow-3xs' : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    Font & Style
                  </button>
                  <button
                    type="button"
                    onClick={() => setFloatingTextTab('effects')}
                    className={`flex-1 py-0.5 rounded text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                      floatingTextTab === 'effects' ? 'bg-white text-stone-900 shadow-3xs' : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    <Sliders size={10} className="text-amber-600" />
                    <span>Effects</span>
                  </button>
                </div>

                {floatingTextTab === 'font' ? (
                  <div className="space-y-1.5 pt-0.5">
                    {/* Font Family Dropdown */}
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-bold text-stone-400 uppercase block">Font Family</label>
                      <select
                        value={activeTextEl.fontFamily || 'font-sans'}
                        onChange={(e) => {
                          if (!onUpdateDesign) return;
                          const val = e.target.value;
                          const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, fontFamily: val } : item);
                          onUpdateDesign({ ...design, elements: updated });
                        }}
                        className="w-full rounded-md border border-stone-200 bg-stone-50 p-1 text-[10px] font-bold text-stone-800 focus:bg-white focus:outline-none cursor-pointer h-6"
                      >
                        {FONTS_LIST.map((f) => (
                          <option key={f.id} value={f.styleName}>{f.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Font Size Number Input with Incrementor / Decrementor */}
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-bold text-stone-400 uppercase block">
                        Size (px)
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const newSize = Math.max(8, (activeTextEl.fontSize || 18) - 1);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, fontSize: newSize } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold flex items-center justify-center cursor-pointer shrink-0 border border-stone-200 transition"
                          title="Decrease font size"
                        >
                          <Minus size={10} />
                        </button>
                        <input
                          type="number"
                          min={8}
                          max={140}
                          value={activeTextEl.fontSize || 18}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = parseInt(e.target.value) || 16;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, fontSize: Math.max(8, Math.min(140, val)) } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="flex-1 rounded-md border border-stone-200 bg-stone-50 h-6 px-1 text-center text-[10px] font-extrabold text-stone-900 focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const newSize = Math.min(140, (activeTextEl.fontSize || 18) + 1);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, fontSize: newSize } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold flex items-center justify-center cursor-pointer shrink-0 border border-stone-200 transition"
                          title="Increase font size"
                        >
                          <Plus size={10} />
                        </button>
                      </div>
                    </div>

                    {/* Formatting Toggles: Bold, Italic, Alignment */}
                    <div className="flex items-center justify-between gap-1 pt-0.5">
                      <div className="flex items-center gap-0.5 bg-stone-100 p-0.5 rounded-md border border-stone-200">
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, bold: !item.bold } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className={`p-1 rounded text-[10px] font-bold transition cursor-pointer ${
                            activeTextEl.bold ? 'bg-amber-400 text-stone-950 shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                          }`}
                          title="Toggle Bold"
                        >
                          <Bold size={10} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, italic: !item.italic } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className={`p-1 rounded text-[10px] font-bold transition cursor-pointer ${
                            activeTextEl.italic ? 'bg-amber-400 text-stone-950 shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                          }`}
                          title="Toggle Italic"
                        >
                          <Italic size={10} />
                        </button>
                      </div>

                      {/* Alignment */}
                      <div className="flex items-center gap-0.5 bg-stone-100 p-0.5 rounded-md border border-stone-200">
                        {(['left', 'center', 'right'] as const).map((alignDir) => (
                          <button
                            key={alignDir}
                            type="button"
                            onClick={() => {
                              if (!onUpdateDesign) return;
                              const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, align: alignDir } : item);
                              onUpdateDesign({ ...design, elements: updated });
                            }}
                            className={`p-1 rounded text-[10px] font-bold transition cursor-pointer ${
                              (activeTextEl.align || 'center') === alignDir ? 'bg-amber-400 text-stone-950 shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                            }`}
                            title={`Align ${alignDir}`}
                          >
                            {alignDir === 'left' && <AlignLeft size={10} />}
                            {alignDir === 'center' && <AlignCenter size={10} />}
                            {alignDir === 'right' && <AlignRight size={10} />}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Spectrum Picker */}
                    <div className="pt-1 border-t border-stone-100 space-y-0.5">
                      <label className="text-[8px] font-bold text-stone-400 uppercase block">Solid Color Spectrum</label>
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
                  /* REDONE TEXT EFFECTS TAB - 50% SMALLER & COMPACT */
                  <div className="space-y-1.5 pt-0.5 animate-fadeIn">
                    
                    {/* TEXT BORDER / STROKE */}
                    <div className="p-1.5 bg-stone-50 rounded-lg border border-stone-200/90 space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-bold text-stone-800">
                        <span>Outline / Stroke</span>
                        <span className="text-[8px] font-mono font-bold text-amber-700 bg-amber-50 px-1 py-0.2 rounded border border-amber-200">
                          {activeTextEl.textBorderWidth || 0}px
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const val = Math.max(0, (activeTextEl.textBorderWidth || 0) - 1);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, textBorderWidth: val, textBorderColor: item.textBorderColor || '#000000' } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-5 h-5 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Minus size={9} />
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={12}
                          value={activeTextEl.textBorderWidth || 0}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = parseInt(e.target.value) || 0;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, textBorderWidth: Math.max(0, Math.min(12, val)), textBorderColor: item.textBorderColor || '#000000' } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="flex-1 rounded border border-stone-200 bg-white h-5 text-center text-[9px] font-bold text-stone-900"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const val = Math.min(12, (activeTextEl.textBorderWidth || 0) + 1);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, textBorderWidth: val, textBorderColor: item.textBorderColor || '#000000' } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-5 h-5 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Plus size={9} />
                        </button>
                        <input
                          type="color"
                          value={activeTextEl.textBorderColor || '#000000'}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = e.target.value;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, textBorderColor: val } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="h-5 w-5 rounded border border-stone-300 bg-white cursor-pointer p-0 shrink-0 overflow-hidden"
                          title="Border Color"
                        />
                      </div>
                    </div>

                    {/* DROP SHADOW */}
                    <div className="p-1.5 bg-stone-50 rounded-lg border border-stone-200/90 space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-bold text-stone-800">
                        <span>Drop Shadow</span>
                        <span className="text-[8px] font-mono font-bold text-amber-700 bg-amber-50 px-1 py-0.2 rounded border border-amber-200">
                          {activeTextEl.textShadowBlur || 0}px
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const val = Math.max(0, (activeTextEl.textShadowBlur || 0) - 1);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { 
                              ...item, 
                              textShadowBlur: val, 
                              textShadowColor: item.textShadowColor || '#000000',
                              textShadowOffsetX: 2,
                              textShadowOffsetY: 2
                            } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-5 h-5 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Minus size={9} />
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={30}
                          value={activeTextEl.textShadowBlur || 0}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = parseInt(e.target.value) || 0;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { 
                              ...item, 
                              textShadowBlur: Math.max(0, Math.min(30, val)), 
                              textShadowColor: item.textShadowColor || '#000000',
                              textShadowOffsetX: 2,
                              textShadowOffsetY: 2
                            } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="flex-1 rounded border border-stone-200 bg-white h-5 text-center text-[9px] font-bold text-stone-900"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const val = Math.min(30, (activeTextEl.textShadowBlur || 0) + 1);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { 
                              ...item, 
                              textShadowBlur: val, 
                              textShadowColor: item.textShadowColor || '#000000',
                              textShadowOffsetX: 2,
                              textShadowOffsetY: 2
                            } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-5 h-5 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Plus size={9} />
                        </button>
                        <input
                          type="color"
                          value={activeTextEl.textShadowColor && activeTextEl.textShadowColor.startsWith('#') ? activeTextEl.textShadowColor : '#000000'}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = e.target.value;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, textShadowColor: val } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="h-5 w-5 rounded border border-stone-300 bg-white cursor-pointer p-0 shrink-0 overflow-hidden"
                          title="Shadow Color"
                        />
                      </div>
                    </div>

                    {/* GLOW EFFECT */}
                    <div className="p-1.5 bg-stone-50 rounded-lg border border-stone-200/90 space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-bold text-stone-800">
                        <span>Glow Effect</span>
                        <span className="text-[8px] font-mono font-bold text-amber-700 bg-amber-50 px-1 py-0.2 rounded border border-amber-200">
                          {activeTextEl.textGlowRadius || 0}px
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const val = Math.max(0, (activeTextEl.textGlowRadius || 0) - 1);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { 
                              ...item, 
                              textGlowRadius: val, 
                              textGlowColor: item.textGlowColor || '#f59e0b' 
                            } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-5 h-5 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Minus size={9} />
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={35}
                          value={activeTextEl.textGlowRadius || 0}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = parseInt(e.target.value) || 0;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { 
                              ...item, 
                              textGlowRadius: Math.max(0, Math.min(35, val)), 
                              textGlowColor: item.textGlowColor || '#f59e0b' 
                            } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="flex-1 rounded border border-stone-200 bg-white h-5 text-center text-[9px] font-bold text-stone-900"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!onUpdateDesign) return;
                            const val = Math.min(35, (activeTextEl.textGlowRadius || 0) + 1);
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { 
                              ...item, 
                              textGlowRadius: val, 
                              textGlowColor: item.textGlowColor || '#f59e0b' 
                            } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="w-5 h-5 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Plus size={9} />
                        </button>
                        <input
                          type="color"
                          value={activeTextEl.textGlowColor || '#f59e0b'}
                          onChange={(e) => {
                            if (!onUpdateDesign) return;
                            const val = e.target.value;
                            const updated = design.elements.map(item => item.id === activeTextEl.id ? { ...item, textGlowColor: val } : item);
                            onUpdateDesign({ ...design, elements: updated });
                          }}
                          className="h-5 w-5 rounded border border-stone-300 bg-white cursor-pointer p-0 shrink-0 overflow-hidden"
                          title="Glow Color"
                        />
                      </div>
                    </div>

                    {/* GRADIENT TEXT PRESETS */}
                    <div className="p-1.5 bg-stone-50 rounded-lg border border-stone-200/90 space-y-1">
                      <label className="text-[8px] font-bold text-stone-800 block">Gradient Text</label>
                      <div className="grid grid-cols-2 gap-1">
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
                              className={`p-1 rounded text-[8px] font-bold transition flex items-center gap-1 border cursor-pointer ${
                                isActive ? 'border-amber-500 ring-1 ring-amber-400/30 bg-white' : 'border-stone-200 bg-white hover:border-amber-300'
                              }`}
                            >
                              <div
                                className="w-2.5 h-2.5 rounded-full border border-stone-300 shrink-0"
                                style={{ background: grad.value === 'none' ? '#1c1917' : grad.value }}
                              />
                              <span className="truncate text-stone-800 font-medium">{grad.name}</span>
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

        {/* FLOATING CANVAS VIEWPORT & ZOOM CONTROLS (Hidden on mobile - mobile uses pinch-to-zoom) */}
        {!readOnly && (
          <div className="hidden sm:flex absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-30 items-center gap-1 bg-white/95 backdrop-blur-md px-1.5 py-1 sm:px-2 sm:py-1.5 rounded-2xl shadow-xl border border-stone-200/90 text-stone-700 select-none">
            {/* Pan / Hand tool toggle */}
            <button
              type="button"
              onClick={() => setIsPanToolActive(prev => !prev)}
              className={`p-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-1 ${
                isPanToolActive
                  ? 'bg-amber-400 text-stone-950 font-bold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
              }`}
              title={isPanToolActive ? 'Pan Tool Active (Click to switch to Select)' : 'Pan / Hand Tool (Hold Space or click to drag canvas)'}
              aria-label="Toggle Pan Tool"
            >
              <Hand size={14} />
            </button>

            <div className="w-px h-4 bg-stone-200 my-auto" />

            {/* Zoom Out Button */}
            <button
              type="button"
              onClick={() => handleSetZoom(prev => Math.max(0.4, Number((prev - 0.25).toFixed(2))))}
              disabled={activeZoom <= 0.4}
              className="p-1.5 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 disabled:opacity-40 disabled:hover:bg-transparent transition cursor-pointer"
              title="Zoom Out (Ctrl + -)"
              aria-label="Zoom Out"
            >
              <ZoomOut size={14} />
            </button>

            {/* Zoom Level Indicator & Preset Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowZoomMenu(prev => !prev)}
                className="px-2 py-1 rounded-xl text-stone-800 hover:bg-stone-100 text-xs font-mono font-bold transition flex items-center gap-1 cursor-pointer"
                title="Choose preset zoom level"
              >
                <span>{Math.round(activeZoom * 100)}%</span>
              </button>

              {/* Dropdown Menu */}
              {showZoomMenu && (
                <div 
                  className="floating-popover absolute bottom-full right-0 mb-2 w-36 bg-white rounded-2xl shadow-2xl border border-stone-200 py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-150"
                  onClick={() => setShowZoomMenu(false)}
                >
                  <div className="px-3 py-1.5 text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono border-b border-stone-100 mb-1">
                    Zoom Presets
                  </div>
                  {[
                    { label: 'Fit to View', value: 1.0 },
                    { label: '50%', value: 0.5 },
                    { label: '75%', value: 0.75 },
                    { label: '100%', value: 1.0 },
                    { label: '125%', value: 1.25 },
                    { label: '150%', value: 1.5 },
                    { label: '200%', value: 2.0 },
                    { label: '250%', value: 2.5 },
                    { label: '300%', value: 3.0 },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        handleSetZoom(item.value);
                        if (item.value === 1.0) setPanOffset({ x: 0, y: 0 });
                      }}
                      className={`w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-amber-50 hover:text-amber-900 transition cursor-pointer ${
                        Math.abs(activeZoom - item.value) < 0.05 ? 'font-bold text-amber-600 bg-amber-50/60' : 'text-stone-700'
                      }`}
                    >
                      <span>{item.label}</span>
                      {Math.abs(activeZoom - item.value) < 0.05 && (
                        <Check size={13} className="text-amber-600" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Zoom In Button */}
            <button
              type="button"
              onClick={() => handleSetZoom(prev => Math.min(3.0, Number((prev + 0.25).toFixed(2))))}
              disabled={activeZoom >= 3.0}
              className="p-1.5 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 disabled:opacity-40 disabled:hover:bg-transparent transition cursor-pointer"
              title="Zoom In (Ctrl + +)"
              aria-label="Zoom In"
            >
              <ZoomIn size={14} />
            </button>

            <div className="w-px h-4 bg-stone-200 my-auto" />

            {/* Reset / Fit to Screen */}
            <button
              type="button"
              onClick={() => {
                handleSetZoom(1.0);
                setPanOffset({ x: 0, y: 0 });
              }}
              className="p-1.5 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition cursor-pointer"
              title="Reset View & Fit to Screen (Ctrl + 0)"
              aria-label="Reset View"
            >
              <Maximize2 size={13} />
            </button>
          </div>
        )}
      </div>
    </div>

      {/* CROP IMAGE MODAL */}
      <CropImageModal
        isOpen={Boolean(croppingImageEl)}
        onClose={() => setCroppingImageEl(null)}
        imageSrc={croppingImageEl?.src || ''}
        onApplyCrop={handleApplyImageCrop}
      />

    </div>
  );
}
