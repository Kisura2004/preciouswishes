import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Layers,
  Type,
  Smile,
  Image as ImageIcon,
  Clock,
  Download,
  Calendar,
  ChevronLeft,
  Sliders,
  Palette,
  Layout,
  Plus,
  Trash2,
  Mail,
  Send,
  Loader,
  Heart,
  Undo,
  ArrowLeft,
  ArrowRight,
  Volume2,
  Check,
  RotateCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Music
} from 'lucide-react';
import { CardDesign, CardElement, CardOccasion } from '../types';
import { OCCASIONS_LIST, PRESET_GRADIENTS, STICKERS_GALLERY, TEMPLATES_PRESETS, RATIO_PROFILES, FONTS_LIST } from '../constants';
import { MELODIES } from '../utils/audioSynth';
import CardWorkspace from '../components/CardWorkspace';
import EmojiImage from '../components/EmojiImage';
import CardOpeningSimulation from '../components/CardOpeningSimulation';
import { getEmojiSvgUrl, serializeCard, compressImageBase64, safeHtml2Canvas } from '../utils';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export default function Create() {
  const navigate = useNavigate();

  // Canvas View Mode: 'flat' (classic layout designer) or '3D' (interactive openable greeting with soundtrack)
  const [canvasOption, setCanvasOption] = useState<'flat' | '3D'>('flat');

  // Share link modal configurations
  const [shareConfig, setShareConfig] = useState<{ url: string; copied: boolean } | null>(null);

  // Custom design states
  const [selectedOccasion, setSelectedOccasion] = useState<CardOccasion>('birthday');
  const [design, setDesign] = useState<CardDesign>({
    occasion: 'birthday',
    backgroundColor: '#ffffff',
    elements: [
      {
        id: 'init_text',
        type: 'text',
        x: 50,
        y: 50,
        rotation: 0,
        zIndex: 1,
        text: 'Double tap to customize wish message...',
        fontFamily: 'font-sans',
        fontSize: 18,
        color: '#475569',
        align: 'center'
      }
    ]
  });
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(1);

  const adjustElement = (id: string, action: 'left' | 'right' | 'up' | 'down' | 'larger' | 'smaller' | 'rotateLeft' | 'rotateRight') => {
    setDesign(prev => {
      const updatedElements = prev.elements.map(el => {
        if (el.id !== id) return el;
        let newX = el.x;
        let newY = el.y;
        let newFontSize = el.fontSize || (el.type === 'sticker' ? 40 : 18);
        let newWidth = el.width || 120;
        let newHeight = el.height || 100;
        let newRotation = el.rotation || 0;

        switch (action) {
          case 'left': newX = Math.max(0, el.x - 4); break;
          case 'right': newX = Math.min(100, el.x + 4); break;
          case 'up': newY = Math.max(0, el.y - 4); break;
          case 'down': newY = Math.min(100, el.y + 4); break;
          case 'larger':
            if (el.type === 'text' || el.type === 'sticker') {
              newFontSize = Math.min(150, newFontSize + 5);
            } else {
              newWidth = Math.min(500, newWidth + 15);
              newHeight = Math.min(500, newHeight + 12);
            }
            break;
          case 'smaller':
            if (el.type === 'text' || el.type === 'sticker') {
              newFontSize = Math.max(8, newFontSize - 5);
            } else {
              newWidth = Math.max(25, newWidth - 15);
              newHeight = Math.max(25, newHeight - 12);
            }
            break;
          case 'rotateLeft': newRotation = (el.rotation - 15) % 360; break;
          case 'rotateRight': newRotation = (el.rotation + 15) % 360; break;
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
      return { ...prev, elements: updatedElements };
    });
  };

  const currentRatio = design.aspectRatio || 'landscape';
  const profile = RATIO_PROFILES[currentRatio] || RATIO_PROFILES.landscape;

  // Custom Confirmation & Dialog States
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<any | null>(null);
  const [customAlert, setCustomAlert] = useState<{ message: string; title?: string } | null>(null);
  const [snapshotImage, setSnapshotImage] = useState<string | null>(null);

  // Sticker filter
  const [stickerFilter, setStickerFilter] = useState<'all' | 'birthday' | 'wedding' | 'congratulations' | 'goodluck' | 'getwell'>('all');

  const bringToFront = (id: string) => {
    setDesign(prev => {
      const target = prev.elements.find(el => el.id === id);
      if (!target) return prev;
      const rest = prev.elements.filter(el => el.id !== id);
      return {
        ...prev,
        elements: [...rest, target]
      };
    });
  };

  const sendToBack = (id: string) => {
    setDesign(prev => {
      const target = prev.elements.find(el => el.id === id);
      if (!target) return prev;
      const rest = prev.elements.filter(el => el.id !== id);
      return {
        ...prev,
        elements: [target, ...rest]
      };
    });
  };

  const renderActiveElementAdjuster = () => {
    if (!selectedElementId) return null;
    const el = design.elements.find(item => item.id === selectedElementId);
    if (!el) return null;

    const elTypeName = el.type === 'text' ? '✍️ Text Box' : el.type === 'sticker' ? '🧸 Stamp / Sticker' : '📷 Photo';

    return (
      <div className="border border-amber-200 bg-amber-50/20 rounded-3xl p-6 shadow-sm text-left space-y-4 animate-fadeIn">
        <div className="flex justify-between items-center border-b border-amber-100/60 pb-2">
          <div>
            <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Currently Selected</span>
            <h4 className="text-xs font-bold text-stone-900 font-serif flex items-center gap-1.5">
              <span>{elTypeName}</span>
            </h4>
          </div>
          <button
            onClick={() => setSelectedElementId(null)}
            className="text-stone-700 hover:text-stone-900 text-xs font-bold flex items-center gap-1 bg-white border border-stone-200 hover:border-stone-300 px-2.5 py-1 rounded-xl cursor-pointer transition shadow-2xs"
          >
            <Check size={12} className="text-green-600" />
            <span>Done</span>
          </button>
        </div>

        {/* 1. Text Editor Block (Only for texts) */}
        {el.type === 'text' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-500 block uppercase">Edit Message Text</label>
              <textarea
                value={el.text || ''}
                onChange={(e) => {
                  const updated = design.elements.map(item => {
                    if (item.id === el.id) return { ...item, text: e.target.value };
                    return item;
                  });
                  setDesign({ ...design, elements: updated });
                }}
                className="w-full rounded-xl border border-stone-300 bg-white p-3 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-300 shadow-xs"
                rows={3}
                placeholder="Write your wishes here..."
              />
            </div>

            {/* Font Family selector */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-500 block uppercase">Font Style</label>
              <select
                value={el.fontFamily || 'font-sans'}
                onChange={(e) => {
                  const updated = design.elements.map(item => {
                    if (item.id === el.id) return { ...item, fontFamily: e.target.value };
                    return item;
                  });
                  setDesign({ ...design, elements: updated });
                }}
                className="w-full rounded-xl border border-stone-300 bg-white p-2 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-300 shadow-xs cursor-pointer"
              >
                {FONTS_LIST.map((font) => (
                  <option key={font.id} value={font.styleName}>
                    {font.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Bold / Italic / Align */}
            <div className="grid grid-cols-2 gap-2">
              <div className="flex gap-1 bg-stone-100/50 p-1 rounded-lg border border-stone-200">
                <button
                  type="button"
                  onClick={() => {
                    const updated = design.elements.map(item => {
                      if (item.id === el.id) return { ...item, bold: !item.bold };
                      return item;
                    });
                    setDesign({ ...design, elements: updated });
                  }}
                  className={`flex-1 text-center py-1 text-xs font-bold rounded cursor-pointer ${el.bold ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-600 hover:bg-stone-200'}`}
                >
                  B
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const updated = design.elements.map(item => {
                      if (item.id === el.id) return { ...item, italic: !item.italic };
                      return item;
                    });
                    setDesign({ ...design, elements: updated });
                  }}
                  className={`flex-1 text-center py-1 text-xs italic rounded cursor-pointer ${el.italic ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-600 hover:bg-stone-200'}`}
                >
                  I
                </button>
              </div>

              <div className="flex gap-1 bg-stone-100/50 p-1 rounded-lg border border-stone-200">
                {(['left', 'center', 'right'] as const).map((alignOpt) => (
                  <button
                    key={alignOpt}
                    type="button"
                    onClick={() => {
                      const updated = design.elements.map(item => {
                        if (item.id === el.id) return { ...item, align: alignOpt };
                        return item;
                      });
                      setDesign({ ...design, elements: updated });
                    }}
                    className={`flex-1 text-center py-1 text-[10px] uppercase font-bold rounded cursor-pointer ${el.align === alignOpt || (!el.align && alignOpt === 'center') ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-600 hover:bg-stone-200'}`}
                  >
                    {alignOpt[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Color selection */}
            <div className="space-y-1.5 pt-1">
              <label className="text-[10px] font-bold text-stone-500 block uppercase">Letter Color</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { hex: '#000000', label: 'Black' },
                  { hex: '#dc2626', label: 'Red' },
                  { hex: '#1e3a8a', label: 'Royal Blue' },
                  { hex: '#059669', label: 'Emerald' },
                  { hex: '#d97706', label: 'Gold' },
                  { hex: '#db2777', label: 'Pink' },
                  { hex: '#ffffff', label: 'White' },
                  { hex: '#7c3aed', label: 'Purple' },
                ].map(color => (
                  <button
                    key={color.hex}
                    type="button"
                    onClick={() => {
                      const updated = design.elements.map(item => {
                        if (item.id === el.id) return { ...item, color: color.hex };
                        return item;
                      });
                      setDesign({ ...design, elements: updated });
                    }}
                    className={`h-6 w-6 rounded-full border shadow-xs transition-transform hover:scale-110 cursor-pointer ${
                      el.color === color.hex ? 'ring-2 ring-stone-900 border-white' : 'border-stone-200'
                    }`}
                    style={{ backgroundColor: color.hex }}
                    title={color.label}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. Unified Position Adjuster Pad */}
        <div className="space-y-2 pt-1">
          <label className="text-[10px] font-bold text-stone-500 block uppercase">🎮 Position Control</label>
          <div className="flex items-center gap-2 justify-center bg-white p-3 rounded-2xl border border-stone-200 shadow-2xs">
            <button
              type="button"
              onClick={() => adjustElement(el.id, 'left')}
              className="bg-stone-100 hover:bg-stone-200 p-2.5 rounded-xl text-stone-700 text-xs font-bold cursor-pointer transition shadow-3xs"
              title="Move Left"
            >
              ⬅️ Left
            </button>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => adjustElement(el.id, 'up')}
                className="bg-stone-100 hover:bg-stone-200 px-4 py-2 rounded-xl text-stone-700 text-xs font-bold cursor-pointer transition shadow-3xs"
                title="Move Up"
              >
                ⬆️ Up
              </button>
              <button
                type="button"
                onClick={() => adjustElement(el.id, 'down')}
                className="bg-stone-100 hover:bg-stone-200 px-4 py-2 rounded-xl text-stone-700 text-xs font-bold cursor-pointer transition shadow-3xs"
                title="Move Down"
              >
                ⬇️ Down
              </button>
            </div>
            <button
              type="button"
              onClick={() => adjustElement(el.id, 'right')}
              className="bg-stone-100 hover:bg-stone-200 p-2.5 rounded-xl text-stone-700 text-xs font-bold cursor-pointer transition shadow-3xs"
              title="Move Right"
            >
              ➡️ Right
            </button>
          </div>
        </div>

        {/* 3. Scale, Rotate, Layer Row */}
        <div className="grid grid-cols-2 gap-3.5 pt-1">
          {/* Size Adjuster */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-stone-500 block uppercase">🔍 Resize</label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => adjustElement(el.id, 'smaller')}
                className="flex-1 bg-white hover:bg-stone-100 border border-stone-200 h-8 rounded-xl text-stone-800 font-bold text-xs cursor-pointer shadow-3xs flex items-center justify-center gap-1"
                title="Make Smaller"
              >
                <span>➖</span>
                <span>Smaller</span>
              </button>
              <button
                type="button"
                onClick={() => adjustElement(el.id, 'larger')}
                className="flex-1 bg-white hover:bg-stone-100 border border-stone-200 h-8 rounded-xl text-stone-800 font-bold text-xs cursor-pointer shadow-3xs flex items-center justify-center gap-1"
                title="Make Larger"
              >
                <span>➕</span>
                <span>Larger</span>
              </button>
            </div>
          </div>

          {/* Rotation Adjuster */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-stone-500 block uppercase">🔄 Rotation</label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => adjustElement(el.id, 'rotateLeft')}
                className="flex-1 bg-white hover:bg-stone-100 border border-stone-200 h-8 rounded-xl text-stone-800 font-bold text-xs cursor-pointer shadow-3xs flex items-center justify-center gap-1"
                title="Rotate Left"
              >
                <span>↺</span>
                <span>Left</span>
              </button>
              <button
                type="button"
                onClick={() => adjustElement(el.id, 'rotateRight')}
                className="flex-1 bg-white hover:bg-stone-100 border border-stone-200 h-8 rounded-xl text-stone-800 font-bold text-xs cursor-pointer shadow-3xs flex items-center justify-center gap-1"
                title="Rotate Right"
              >
                <span>↻</span>
                <span>Right</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4. Layer Ordering & Discard */}
        <div className="grid grid-cols-2 gap-3.5 pt-1 border-t border-amber-100/60 mt-2">
          {/* Layer order */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-stone-500 block uppercase font-mono">🥞 Layering</label>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => bringToFront(el.id)}
                className="flex-1 bg-stone-100 hover:bg-stone-200 h-8 rounded-xl text-stone-800 font-bold text-[10px] uppercase cursor-pointer flex items-center justify-center gap-1"
                title="Bring to Front"
              >
                <span>🔝</span>
                <span>Front</span>
              </button>
              <button
                type="button"
                onClick={() => sendToBack(el.id)}
                className="flex-1 bg-stone-100 hover:bg-stone-200 h-8 rounded-xl text-stone-800 font-bold text-[10px] uppercase cursor-pointer flex items-center justify-center gap-1"
                title="Send to Back"
              >
                <span>🔙</span>
                <span>Back</span>
              </button>
            </div>
          </div>

          {/* Discard button */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-stone-500 block uppercase font-mono">🗑️ Actions</label>
            <button
              type="button"
              onClick={() => {
                setDesign({ ...design, elements: design.elements.filter(item => item.id !== el.id) });
                setSelectedElementId(null);
              }}
              className="w-full bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 hover:text-red-700 h-8 rounded-xl font-bold text-[10px] uppercase cursor-pointer flex items-center justify-center gap-1 shadow-3xs"
            >
              <Trash2 size={11} />
              <span>Delete Element</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Document Metadata SEO setup
  useDocumentMetadata({
    title: "Design Custom 3D Greeting Cards Online",
    description: "Design personalized virtual greeting cards. Place custom text, pictures, stickers, choose ambient soundtracks, and share in an immersive 3D folding envelope.",
    keywords: "E cards, free ecards, wishes, online wishes, free online wishes, e card maker, e wish maker, birthday wishes, wedding wishes, 3D greeting cards, digital greeting cards, precious wishes",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "PreciousWishes Card Studio",
      "description": "Design custom interactive 3D folding cards with background synthesizers.",
      "url": `${window.location.origin}/create`
    }
  });

  // Handle preset category selection on load (from query params)
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const occasionParam = searchParams.get('occasion') as CardOccasion;
    if (occasionParam && OCCASIONS_LIST.some(o => o.id === occasionParam)) {
      handleSelectOccasion(occasionParam);
    } else {
      // Load standard birthday default on fresh start
      handleSelectOccasion('birthday');
    }
  }, []);

  // Generate compact short sharing ID or fallback URL, copy to clipboard, and open popup
  const generateShareableLink = async (forcedView?: 'flat' | '3D') => {
    const viewMode = forcedView || canvasOption;
    
    // 1. Attempt to provision a compact short URL via the backend sharing registry
    try {
      const response = await fetch('/api/share', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ design }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.id) {
          const shortUrl = `${window.location.origin}/?c=${data.id}&view=${viewMode}`;
          
          try {
            await navigator.clipboard.writeText(shortUrl);
            setShareConfig({ url: shortUrl, copied: true });
          } catch {
            setShareConfig({ url: shortUrl, copied: false });
          }
          return;
        }
      }
    } catch (apiErr) {
      console.warn('Backend shortener registry offline, resorting to local Base64 compilation:', apiErr);
    }

    // 2. Safe standalone fallback using client-side Hash parameters
    try {
      const serialized = serializeCard(design);
      const shareUrl = `${window.location.origin}/create#card=${serialized}&view=${viewMode}`;
      
      try {
        await navigator.clipboard.writeText(shareUrl);
        setShareConfig({ url: shareUrl, copied: true });
      } catch {
        setShareConfig({ url: shareUrl, copied: false });
      }
    } catch (unDataErr) {
      console.error('Packaging failed:', unDataErr);
      setCustomAlert({
        title: 'Share Generation Notice',
        message: 'Could not serialize card details. If you uploaded massive custom drawings or images, please consider designing with pre-defined layouts for instant link sharing.'
      });
    }
  };

  // Load standard preset empty design or default
  const handleSelectOccasion = (occ: CardOccasion, selectDefaultTemplate = true) => {
    setSelectedOccasion(occ);
    const defaultTrackId = occ;

    const presets = TEMPLATES_PRESETS[occ];
    if (presets && presets.length > 0 && selectDefaultTemplate) {
      const templateClone = JSON.parse(JSON.stringify(presets[0])) as CardDesign;
      const remapElements = templateClone.elements.map(el => ({
        ...el,
        id: 'el_' + Math.random().toString(36).substring(2, 9)
      }));
      setDesign({
        ...templateClone,
        musicTrack: defaultTrackId,
        elements: remapElements
      });
    } else {
      setDesign({
        occasion: occ,
        backgroundColor: '#ffffff',
        musicTrack: defaultTrackId,
        elements: [
          {
            id: 'init_text',
            type: 'text',
            x: 50,
            y: 50,
            rotation: 0,
            zIndex: 1,
            text: 'Double tap to customize wish message...',
            fontFamily: 'font-sans',
            fontSize: 18,
            color: '#475569',
            align: 'center'
          }
        ]
      });
    }
    
    setSelectedElementId(null);
  };

  const handleAddNewText = () => {
    const textId = 'txt_' + Math.random().toString(36).substring(2, 9);
    const newTextElement: CardElement = {
      id: textId,
      type: 'text',
      x: 50,
      y: 40 + (Math.random() * 15 - 7.5),
      rotation: 0,
      zIndex: design.elements.length + 1,
      text: 'Write personal greeting...',
      fontFamily: 'font-sans',
      fontSize: 18,
      color: '#0f172a',
      align: 'center',
      bold: false,
      italic: false
    };

    setDesign({
      ...design,
      elements: [...design.elements, newTextElement]
    });
    setSelectedElementId(textId);
  };

  const handleAddSticker = (emoji: string) => {
    const stickerId = 'stk_' + Math.random().toString(36).substring(2, 9);
    const newStickerElement: CardElement = {
      id: stickerId,
      type: 'sticker',
      x: 50 + (Math.random() * 20 - 10),
      y: 50 + (Math.random() * 20 - 10),
      rotation: Math.random() * 20 - 10,
      zIndex: design.elements.length + 1,
      src: emoji,
      fontSize: 45
    };

    setDesign({
      ...design,
      elements: [...design.elements, newStickerElement]
    });
    setSelectedElementId(stickerId);
  };

  const handlePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (uploadEvent) => {
      const rawDataUrl = uploadEvent.target?.result as string;
      if (!rawDataUrl) return;

      // Compress the image data to 200px maximum dimension at 45% quality
      const compressedDataUrl = await compressImageBase64(rawDataUrl, 200);

      const imgId = 'img_' + Math.random().toString(36).substring(2, 9);
      const newImgElement: CardElement = {
        id: imgId,
        type: 'image',
        x: 50,
        y: 50,
        rotation: 0,
        zIndex: design.elements.length + 1,
        src: compressedDataUrl,
        width: 130,
        height: 110,
        borderRadius: 8
      };

      setDesign({
        ...design,
        elements: [...design.elements, newImgElement]
      });
      setSelectedElementId(imgId);
      e.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleResetCard = () => {
    setShowResetConfirm(true);
  };

  const executeCardSnapshot = async () => {
    setSelectedElementId(null);
    const is3D = canvasOption === '3D';
    const currentRatio = design.aspectRatio || 'landscape';
    const profile = RATIO_PROFILES[currentRatio] || RATIO_PROFILES.landscape;

    const targetId = is3D ? 'preciouswishes-fold-printable-card' : 'preciouswishes-flat-printable-card';
    const element = document.getElementById(targetId);
    if (!element) {
      console.warn('Export target not found in DOM:', targetId);
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 150));

    try {
      const canvas = await safeHtml2Canvas(element, {
        useCORS: true,
        allowTaint: false,
        scale: 2.0, // 2.0x is robust and high-definition
        backgroundColor: '#ffffff',
        logging: false,
        scrollX: 0,
        scrollY: 0,
        width: is3D ? profile.editorWidth * 2 : profile.editorWidth,
        height: profile.editorHeight
      });
      
      const cardImgData = canvas.toDataURL('image/png');
      setSnapshotImage(cardImgData); // Show interactive modal to bypass cross-origin browser frame limitations

      // Attempt automatic download link
      try {
        const link = document.createElement('a');
        link.download = is3D 
          ? `preciouswishes_${selectedOccasion}_printable_folding_card.png`
          : `preciouswishes_${selectedOccasion}_flat_card.png`;
        link.href = cardImgData;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (dlErr) {
        console.warn("Direct browser file trigger blocked by active iframe sandboxing. Displaying manual fallback interface.", dlErr);
      }
    } catch (err) {
      console.error('Failed to snapshot card frame', err);
      setCustomAlert({
        title: 'Snapshot Action Needed',
        message: 'Snapshot creation failed due to sandbox constraints. If downloading doesn\'t trigger, please open the app in a new browser tab and try again.'
      });
    }
  };

  return (
    <div id="preciouswishes_app_applet" className="min-h-screen text-stone-800 flex flex-col font-sans selection:bg-amber-100 selection:text-stone-900 overflow-x-hidden bg-[#faf8f4]">
      
      {/* ARTISAN THEMATIC SELECTION BAR */}
      <div className="bg-gradient-to-r from-stone-100 via-[#fffdfa] to-stone-50 border-b border-stone-200 py-5 px-4 sm:px-6 relative shadow-[0_2px_10px_rgba(139,92,26,0.02)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-5">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(-1)}
              className="h-8 w-8 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-500 hover:text-stone-900 hover:border-stone-400 hover:scale-105 transition-all shadow-xs cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>
            <div>
              <span className="text-[9px] text-amber-800 font-bold font-mono tracking-widest block uppercase">Bespoke Occasions</span>
              <span className="text-sm font-extrabold text-stone-950 font-serif tracking-wide flex items-center gap-1.5">
                <span className="text-base animate-pulse">{OCCASIONS_LIST.find(o => o.id === selectedOccasion)?.icon || '🎉'}</span>
                <span>{selectedOccasion} Creative Suite</span>
              </span>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto max-w-full pb-1 sm:pb-0 scrollbar-none">
            {OCCASIONS_LIST.map((occ) => (
              <button
                key={occ.id}
                onClick={() => handleSelectOccasion(occ.id as CardOccasion)}
                className={`rounded-xl px-4 py-2 text-[11px] font-bold tracking-wide transition-all duration-200 whitespace-nowrap cursor-pointer flex items-center gap-1.5 border ${
                  selectedOccasion === occ.id
                    ? 'bg-stone-900 text-white border-stone-900 shadow-md scale-[1.02]'
                    : 'bg-white border-stone-200/80 text-stone-600 hover:text-stone-900 hover:border-stone-350 hover:bg-stone-50/50'
                }`}
              >
                <span className="text-xs">{occ.icon}</span>
                <span className="font-josefin uppercase tracking-wider text-[10px]">{occ.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 pb-20 overflow-x-hidden">
        
        {/* WIZARD PROGRESS STEP TRACKER */}
        <div className="bg-white border border-stone-200 rounded-[28px] p-6 shadow-sm mb-8 font-sans">
          {/* Progress Steps for Tablet and Desktop */}
          <div className="hidden md:flex items-center justify-between relative">
            <div className="absolute top-1/2 left-4 right-4 h-1 bg-stone-100 -translate-y-1/2 z-0" />
            <div 
              className="absolute top-1/2 left-4 h-1 bg-amber-500 -translate-y-1/2 z-0 transition-all duration-300"
              style={{ width: `${((currentStep - 1) / 4) * 96}%` }}
            />
            
            {[
              { num: 1, label: 'Celebration', icon: '🎈', desc: 'Pick occasion' },
              { num: 2, label: 'Greetings', icon: '✍️', desc: 'Cover & messages' },
              { num: 3, label: 'Photos & Stamps', icon: '🖼️', desc: 'Add decorations' },
              { num: 4, label: 'Music Tune', icon: '🎵', desc: 'Add background melody' },
              { num: 5, label: 'Send in 3D!', icon: '🎁', desc: 'Preview & share link' },
            ].map((step) => (
              <button
                key={step.num}
                onClick={() => {
                  setCurrentStep(step.num);
                  setCanvasOption(step.num === 5 ? '3D' : 'flat');
                  setSelectedElementId(null);
                }}
                className="relative z-10 flex flex-col items-center group cursor-pointer focus:outline-none"
              >
                <div 
                  className={`h-12 w-12 rounded-full flex items-center justify-center text-lg font-bold border-2 transition-all duration-200 ${
                    currentStep === step.num
                      ? 'bg-amber-500 border-amber-500 text-white shadow-md scale-110'
                      : currentStep > step.num
                      ? 'bg-stone-900 border-stone-900 text-white'
                      : 'bg-white border-stone-300 text-stone-500 hover:border-stone-400'
                  }`}
                >
                  {currentStep > step.num ? <Check size={18} /> : <span>{step.icon}</span>}
                </div>
                <span className={`text-[11px] font-bold mt-2 font-serif ${currentStep === step.num ? 'text-amber-800' : 'text-stone-600'}`}>
                  {step.label}
                </span>
                <span className="text-[9px] text-stone-400">{step.desc}</span>
              </button>
            ))}
          </div>

          {/* Simple Mobile Stepper */}
          <div className="md:hidden flex items-center justify-between text-left">
            <div>
              <span className="text-[9px] font-bold text-amber-800 uppercase tracking-widest block font-mono">Step {currentStep} of 5</span>
              <h3 className="text-lg font-bold font-serif text-stone-900 flex items-center gap-1.5 mt-0.5">
                <span>
                  {currentStep === 1 && '🎈 Choose Celebration'}
                  {currentStep === 2 && '✍️ Write Your Messages'}
                  {currentStep === 3 && '🖼️ Add Photos & Stamps'}
                  {currentStep === 4 && '🎵 Choose Sweet Melody'}
                  {currentStep === 5 && '🎁 Preview & Send Card'}
                </span>
              </h3>
            </div>
            <div className="text-[26px] font-serif bg-stone-50 h-12 w-12 rounded-2xl flex items-center justify-center border border-stone-200 shadow-inner">
              {currentStep === 1 && '🎈'}
              {currentStep === 2 && '✍️'}
              {currentStep === 3 && '🖼️'}
              {currentStep === 4 && '🎵'}
              {currentStep === 5 && '🎁'}
            </div>
          </div>
        </div>

        {/* STEPPER NAVIGATION BUTTONS FOR ACCESSIBILITY */}
        <div className="flex justify-between items-center gap-4 mb-8">
          <button
            onClick={() => {
              if (currentStep > 1) {
                const prev = currentStep - 1;
                setCurrentStep(prev);
                setCanvasOption(prev === 5 ? '3D' : 'flat');
                setSelectedElementId(null);
              }
            }}
            disabled={currentStep === 1}
            className={`flex items-center gap-2 rounded-2xl px-5 py-4 text-xs font-bold transition-all shadow-xs border ${
              currentStep === 1
                ? 'bg-stone-50 text-stone-300 border-stone-100 cursor-not-allowed'
                : 'bg-white hover:bg-stone-50 border-stone-300 text-stone-700 active:scale-[0.98] cursor-pointer'
            }`}
          >
            <ArrowLeft size={14} />
            <span className="font-josefin uppercase tracking-wider text-[11px]">Go Back</span>
          </button>

          {currentStep < 5 ? (
            <button
              onClick={() => {
                const next = currentStep + 1;
                setCurrentStep(next);
                setCanvasOption(next === 5 ? '3D' : 'flat');
                setSelectedElementId(null);
              }}
              className="flex items-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 text-xs font-bold transition-all shadow-md active:scale-[0.98] cursor-pointer border-2 border-amber-600 animate-pulse"
              style={{ animationDuration: '4s' }}
            >
              <span className="font-josefin uppercase tracking-wider text-[11px]">Next Step</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              onClick={() => generateShareableLink()}
              className="flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 text-xs font-bold transition-all shadow-md active:scale-[0.98] cursor-pointer border-2 border-emerald-700"
            >
              <Send size={14} />
              <span className="font-josefin uppercase tracking-wider text-[11px]">Get Shareable Link</span>
            </button>
          )}
        </div>

        {/* STEP CONTENT SWITCHER */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/60 rounded-3xl p-6 shadow-xs text-left">
              <h3 className="text-base font-bold font-serif text-amber-950 flex items-center gap-1.5">
                <span>🎈 Step 1: Choose What We Are Celebrating!</span>
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed mt-1">
                Select an occasion below. We will instantly load a beautiful, pre-made template with perfect colors, cute stickers, and background music so you don't have to start from scratch!
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {OCCASIONS_LIST.map((occ) => {
                const isSelected = selectedOccasion === occ.id;
                return (
                  <button
                    key={occ.id}
                    onClick={() => {
                      handleSelectOccasion(occ.id as CardOccasion);
                      // Automatically advance to Step 2 to keep it super simple!
                      setCurrentStep(2);
                      setCanvasOption('flat');
                    }}
                    className={`rounded-2xl p-5 border text-left transition-all duration-200 flex items-start gap-4 shadow-xs hover:shadow-md cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/70 shadow-md ring-2 ring-amber-400'
                        : 'border-stone-200 bg-white hover:border-amber-300 hover:bg-stone-50/50'
                    }`}
                  >
                    <span className="text-4xl bg-white h-14 w-14 rounded-2xl border border-stone-150 flex items-center justify-center shrink-0 shadow-xs">
                      {occ.icon}
                    </span>
                    <div className="space-y-1">
                      <h4 className="text-sm font-extrabold text-stone-900 capitalize font-serif">{occ.label}</h4>
                      <p className="text-[11px] text-stone-500 leading-normal">
                        {occ.id === 'birthday' && 'Celebrate birthdays with candle chimes & cute cake stickers.'}
                        {occ.id === 'christmas' && 'Send warm holiday blessings with beautiful Christmas music.'}
                        {occ.id === 'wedding' && 'Wish the lovely newlyweds a beautiful lifetime of happiness.'}
                        {occ.id === 'anniversary' && 'Honor sweet couples or your own marriage milestone.'}
                        {occ.id === 'getwell' && 'Bring a warm, quiet comfort to someone feeling unwell.'}
                        {occ.id === 'thankyou' && 'Show heartfelt appreciation to a sweet, helping hand.'}
                        {occ.id === 'congratulations' && 'Celebrate graduations, promotions, or big wins.'}
                        {occ.id === 'goodluck' && 'Say bon voyage and wish them best of luck for the future.'}
                        {occ.id === 'apology' && 'Send a quiet, gentle message of peace and comfort.'}
                        {!['birthday', 'christmas', 'wedding', 'anniversary', 'getwell', 'thankyou', 'congratulations', 'goodluck', 'apology'].includes(occ.id) && 'Design custom interactive congratulations and blessings.'}
                      </p>
                      <span className="text-[9px] text-amber-700 font-bold block pt-1 uppercase tracking-wider font-mono">
                        {isSelected ? '✓ Currently Selected' : 'Click to Load →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
            {/* Left Column: Visual Canvas Preview */}
            <div className="lg:col-span-7 space-y-4">
              <div className="border border-stone-200 bg-white rounded-3xl p-4 shadow-sm">
                <div className="flex justify-between items-center pb-2 mb-2 border-b border-stone-100">
                  <span className="text-xs font-bold font-serif text-stone-700 flex items-center gap-1.5">
                    <span>✨ Live Card Preview</span>
                  </span>
                  <span className="text-[10px] text-stone-400 font-sans">Inside layout</span>
                </div>
                <CardWorkspace
                  design={design}
                  onUpdateDesign={setDesign}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                />
              </div>

              {/* Quick Preset Layouts */}
              <div className="border border-stone-200 bg-white rounded-3xl p-5 shadow-sm text-left space-y-3">
                <h4 className="text-xs font-bold text-stone-900 font-serif flex items-center gap-1">
                  <span>🎨 Change Card Theme & Style</span>
                </h4>
                <p className="text-[11px] text-stone-500">
                  Want to instantly change the style? Select any designer theme below to update colors:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {TEMPLATES_PRESETS[selectedOccasion]?.map((tem, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPendingTemplate(tem)}
                      className="text-left rounded-xl p-2 border border-stone-200 hover:border-amber-400 flex items-center justify-between bg-stone-50/50 hover:bg-amber-50/20 text-stone-800 text-[10px] font-bold transition cursor-pointer"
                    >
                      <div className="h-4 w-4 rounded-full border border-stone-300" style={{ background: tem.backgroundGradient || tem.backgroundColor }} />
                      <span className="truncate ml-1.5 flex-1 text-left">Theme #{idx + 1}</span>
                      <span className="text-[8px] text-amber-700 font-mono uppercase">Load</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Super Simple inputs for Cover & Greetings */}
            <div className="lg:col-span-5 space-y-6">
              
              {selectedElementId && renderActiveElementAdjuster()}
              
              {/* Cover Face Customization */}
              <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm text-left space-y-4">
                <div className="border-b border-stone-100 pb-2">
                  <h3 className="text-sm font-bold text-stone-900 font-serif flex items-center gap-1.5">
                    <span>📬 Step A: Front Cover of the Card</span>
                  </h3>
                  <p className="text-[11px] text-stone-400 leading-normal">
                    This is what your friend sees on the front of the envelope before folding open!
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-700 block">Main Cover Heading (Large Text)</label>
                    <input
                      type="text"
                      value={design.coverTitle || ''}
                      onChange={(e) => setDesign({ ...design, coverTitle: e.target.value })}
                      className="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-300 shadow-sm"
                      placeholder="e.g. To a Wonderful Grandma..."
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-700 block">Cover Subtitle (Smaller text)</label>
                    <input
                      type="text"
                      value={design.coverSubtitle || ''}
                      onChange={(e) => setDesign({ ...design, coverSubtitle: e.target.value })}
                      className="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-300 shadow-sm"
                      placeholder="e.g. Wishing You a Happy 80th Birthday!"
                    />
                  </div>
                </div>

                {/* Cover Colors */}
                <div className="space-y-2 pt-2">
                  <label className="text-[11px] font-bold text-stone-700 block">Cover Background Color</label>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_GRADIENTS.map((pre, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          if (pre.value.includes('gradient')) {
                            setDesign({ ...design, coverColor: '#ffffff', coverGradient: pre.value });
                          } else {
                            setDesign({ ...design, coverColor: pre.value, coverGradient: undefined });
                          }
                        }}
                        className="h-8 w-14 rounded-lg border border-stone-200 transition hover:scale-105 active:scale-95 shadow-sm overflow-hidden cursor-pointer"
                        style={{ background: pre.value }}
                        title={pre.name}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Inside Greetings Messages */}
              <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm text-left space-y-4">
                <div className="border-b border-stone-100 pb-2">
                  <h3 className="text-sm font-bold text-stone-900 font-serif flex items-center gap-1.5">
                    <span>✍️ Step B: Personal Greeting Inside the Card</span>
                  </h3>
                  <p className="text-[11px] text-stone-400 leading-normal">
                    Edit the text blocks on your card inside. Click on any box to customize the message, font sizes, and position!
                  </p>
                </div>

                <div className="space-y-5 max-h-[400px] overflow-y-auto pr-1">
                  {design.elements.filter(el => el.type === 'text').map((el, textIdx) => (
                    <div key={el.id} className="bg-stone-50/80 p-4 rounded-2xl border border-stone-200 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold text-amber-800 font-mono">Message Box #{textIdx + 1}</span>
                        <button
                          onClick={() => {
                            setDesign({
                              ...design,
                              elements: design.elements.filter(item => item.id !== el.id)
                            });
                            if (selectedElementId === el.id) {
                              setSelectedElementId(null);
                            }
                          }}
                          className="text-red-500 hover:text-red-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 size={11} />
                          <span>Delete</span>
                        </button>
                      </div>

                      <textarea
                        value={el.text || ''}
                        onChange={(e) => {
                          const updated = design.elements.map(item => {
                            if (item.id === el.id) {
                              return { ...item, text: e.target.value };
                            }
                            return item;
                          });
                          setDesign({ ...design, elements: updated });
                        }}
                        className="w-full rounded-xl border border-stone-300 bg-white p-2.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-300 shadow-xs"
                        rows={2}
                        placeholder="Write your wishes here..."
                      />

                      {/* Giant Arrow buttons for easy position movement (Tremor-friendly) */}
                      <div className="space-y-2 pt-1 border-t border-stone-200/50">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-stone-500">✏️ Move Message on Card</span>
                          <span className="text-[9px] text-stone-400">Easy taps instead of dragging</span>
                        </div>
                        
                        <div className="flex items-center gap-2 justify-center bg-white p-2 rounded-xl border border-stone-150">
                          <button
                            onClick={() => adjustElement(el.id, 'left')}
                            className="bg-stone-100 hover:bg-stone-200 p-2 rounded-lg text-stone-700 text-xs font-bold cursor-pointer transition"
                            title="Move Left"
                          >
                            ⬅️ Left
                          </button>
                          <div className="flex flex-col gap-1">
                            <button
                              onClick={() => adjustElement(el.id, 'up')}
                              className="bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded-lg text-stone-700 text-xs font-bold cursor-pointer transition"
                              title="Move Up"
                            >
                              ⬆️ Up
                            </button>
                            <button
                              onClick={() => adjustElement(el.id, 'down')}
                              className="bg-stone-100 hover:bg-stone-200 px-3 py-1.5 rounded-lg text-stone-700 text-xs font-bold cursor-pointer transition"
                              title="Move Down"
                            >
                              ⬇️ Down
                            </button>
                          </div>
                          <button
                            onClick={() => adjustElement(el.id, 'right')}
                            className="bg-stone-100 hover:bg-stone-200 p-2 rounded-lg text-stone-700 text-xs font-bold cursor-pointer transition"
                            title="Move Right"
                          >
                            ➡️ Right
                          </button>
                        </div>
                      </div>

                      {/* Font size adjustments */}
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] font-bold text-stone-500">🔍 Text Size</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => adjustElement(el.id, 'smaller')}
                            className="bg-stone-100 hover:bg-stone-200 h-7 px-3 rounded-lg text-stone-800 font-bold text-xs cursor-pointer"
                          >
                            ➖ Smaller
                          </button>
                          <span className="font-mono text-xs font-bold px-2 text-stone-800">{el.fontSize || 18} px</span>
                          <button
                            onClick={() => adjustElement(el.id, 'larger')}
                            className="bg-stone-100 hover:bg-stone-200 h-7 px-3 rounded-lg text-stone-800 font-bold text-xs cursor-pointer"
                          >
                            ➕ Larger
                          </button>
                        </div>
                      </div>

                      {/* Colors selection */}
                      <div className="space-y-1.5 pt-1">
                        <span className="text-[10px] font-bold text-stone-500 block">🎨 Letter Color</span>
                        <div className="flex gap-1.5">
                          {[
                            { hex: '#000000', label: 'Black' },
                            { hex: '#dc2626', label: 'Red' },
                            { hex: '#1e3a8a', label: 'Royal Blue' },
                            { hex: '#059669', label: 'Emerald' },
                            { hex: '#d97706', label: 'Gold' },
                            { hex: '#db2777', label: 'Pink' },
                          ].map(color => (
                            <button
                              key={color.hex}
                              onClick={() => {
                                const updated = design.elements.map(item => {
                                  if (item.id === el.id) return { ...item, color: color.hex };
                                  return item;
                                });
                                setDesign({ ...design, elements: updated });
                              }}
                              className={`h-6 w-6 rounded-full border shadow-xs transition-transform hover:scale-110 cursor-pointer ${
                                el.color === color.hex ? 'ring-2 ring-stone-900 border-white' : 'border-stone-200'
                              }`}
                              style={{ backgroundColor: color.hex }}
                              title={color.label}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleAddNewText}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 p-4 hover:border-amber-400 hover:bg-amber-50/10 text-center transition cursor-pointer shadow-xs"
                >
                  <Plus size={16} className="text-amber-700" />
                  <span className="font-bold text-stone-900 text-xs">➕ Add Another Message Box</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
            {/* Left Column: Visual Card Canvas */}
            <div className="lg:col-span-7 space-y-4">
              <div className="border border-stone-200 bg-white rounded-3xl p-4 shadow-sm">
                <div className="flex justify-between items-center pb-2 mb-2 border-b border-stone-100">
                  <span className="text-xs font-bold font-serif text-stone-700 flex items-center gap-1.5">
                    <span>✨ Live Card Preview</span>
                  </span>
                  <span className="text-[10px] text-stone-400 font-sans">Photos and stamps placement</span>
                </div>
                <CardWorkspace
                  design={design}
                  onUpdateDesign={setDesign}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                />
              </div>
            </div>

            {/* Right Column: Photo uploading and stamp adding */}
            <div className="lg:col-span-5 space-y-6">
              
              {selectedElementId && renderActiveElementAdjuster()}
              
              {/* Photo Uploading Section */}
              <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm text-left space-y-4">
                <div className="border-b border-stone-100 pb-2">
                  <h3 className="text-sm font-bold text-stone-900 font-serif flex items-center gap-1.5">
                    <span>📸 Step A: Add a Family Photo or Picture</span>
                  </h3>
                  <p className="text-[11px] text-stone-450 leading-relaxed mt-0.5">
                    Choose any photo from your phone, tablet, or computer to place inside the card! We will format it beautifully.
                  </p>
                </div>

                <label className="w-full flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 p-6 hover:border-amber-400 hover:bg-amber-50/10 text-center transition cursor-pointer shadow-xs">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePictureUpload}
                    className="hidden"
                  />
                  <div className="h-12 w-12 rounded-full bg-white border border-stone-200 flex items-center justify-center shadow-xs">
                    <ImageIcon size={22} className="text-amber-700" />
                  </div>
                  <div>
                    <span className="font-bold text-stone-900 text-xs block">📷 Click here to select a Photo</span>
                    <span className="text-[10px] text-stone-500 font-sans mt-0.5 block">Select JPG or PNG picture</span>
                  </div>
                </label>
              </div>

              {/* Stamps / Stickers Section */}
              <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm text-left space-y-4">
                <div className="border-b border-stone-100 pb-2">
                  <h3 className="text-sm font-bold text-stone-900 font-serif flex items-center gap-1.5">
                    <span>🧸 Step B: Add Cute Stickers & Stamps</span>
                  </h3>
                  <p className="text-[11px] text-stone-450 leading-relaxed mt-0.5">
                    Click on any decorative stamp below to place it inside your card. You can add as many as you like!
                  </p>
                </div>

                {/* Stamp Categories Filter */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {['all', 'birthday', 'wedding', 'congratulations', 'goodluck', 'getwell'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setStickerFilter(cat as any)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                        stickerFilter === cat 
                          ? 'bg-stone-900 text-white border-stone-900 shadow-sm' 
                          : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {cat === 'all' ? '🌟 All Stamps' : cat.toUpperCase()}
                    </button>
                  ))}
                </div>

                {/* Stamps List Grid */}
                <div className="grid grid-cols-6 gap-2 bg-stone-50/50 p-3 rounded-2xl border border-stone-200 max-h-[160px] overflow-y-auto">
                  {STICKERS_GALLERY.filter((st) => stickerFilter === 'all' || st.category === stickerFilter)
                    .map((st) => (
                      <button
                        key={st.id}
                        onClick={() => handleAddSticker(st.emoji)}
                        className="h-11 flex items-center justify-center rounded-xl bg-white border border-stone-200 shadow-sm hover:scale-105 hover:border-amber-400 transition active:scale-95 cursor-pointer p-1"
                        title={st.label}
                      >
                        <EmojiImage
                          emoji={st.emoji}
                          className="h-8 w-8 pointer-events-none select-none"
                        />
                      </button>
                    ))}
                </div>
              </div>

              {/* Unified Added Elements Tracker List */}
              {design.elements.length > 0 && (
                <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm text-left space-y-4 animate-fadeIn">
                  <div className="border-b border-stone-100 pb-2">
                    <h3 className="text-sm font-bold text-stone-900 font-serif flex items-center gap-1.5">
                      <span>📋 Your Placed Elements ({design.elements.length})</span>
                    </h3>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      Most recently added is at the top. Click any item to open its adjustment controls.
                    </p>
                  </div>
                  
                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {[...design.elements].reverse().map((el) => {
                      const isSelected = selectedElementId === el.id;
                      
                      // Icon & Title resolution
                      let iconEl = null;
                      let titleText = "";
                      
                      if (el.type === 'sticker') {
                        iconEl = <EmojiImage emoji={el.src || '✨'} className="h-5 w-5" />;
                        titleText = STICKERS_GALLERY.find(s => s.emoji === el.src)?.label || "Decorative Stamp";
                      } else if (el.type === 'image') {
                        iconEl = <img src={el.src} className="h-5 w-5 object-cover rounded" referrerPolicy="no-referrer" />;
                        titleText = "Uploaded Photo";
                      } else {
                        iconEl = <span className="text-stone-500 font-bold text-xs">✍️</span>;
                        titleText = el.text ? (el.text.length > 22 ? el.text.slice(0, 22) + "..." : el.text) : "Custom Message";
                      }

                      return (
                        <div 
                          key={el.id}
                          onClick={() => setSelectedElementId(el.id)}
                          className={`flex items-center justify-between gap-3 p-3 rounded-2xl border transition cursor-pointer ${
                            isSelected 
                              ? 'bg-amber-50/45 border-amber-300 ring-1 ring-amber-300/30 shadow-2xs' 
                              : 'bg-stone-50 hover:bg-stone-100 border-stone-200'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="bg-white border border-stone-200 h-8 w-8 rounded-xl flex items-center justify-center shadow-3xs flex-shrink-0">
                              {iconEl}
                            </span>
                            <div className="text-left min-w-0">
                              <span className={`text-xs block font-bold truncate ${isSelected ? 'text-amber-950' : 'text-stone-800'}`}>
                                {titleText}
                              </span>
                              <span className="text-[9px] text-stone-450 font-sans block mt-0.5">
                                Position: {Math.round(el.x)}%, {Math.round(el.y)}%
                              </span>
                            </div>
                          </div>
                          
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDesign({ ...design, elements: design.elements.filter(item => item.id !== el.id) });
                              if (selectedElementId === el.id) setSelectedElementId(null);
                            }}
                            className="text-stone-400 hover:text-red-600 p-1.5 hover:bg-stone-100 rounded-lg transition flex-shrink-0 cursor-pointer"
                            title="Delete Element"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
            {/* Music block header */}
            <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm text-left space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 border-b border-stone-100 pb-4">
                <div className="h-16 w-16 rounded-full bg-amber-500 flex items-center justify-center text-white shrink-0 shadow-md">
                  <Volume2 size={32} className="animate-bounce" />
                </div>
                <div className="space-y-1 text-center sm:text-left">
                  <h3 className="text-lg font-bold text-stone-900 font-serif">
                    🎵 Step 4: Pick a Beautiful Background Melody
                  </h3>
                  <p className="text-xs text-stone-500 leading-relaxed">
                    When your friend opens this card online, beautiful background chimes will play automatically! Choose one of our soft melodies or upload your own song.
                  </p>
                </div>
              </div>

              {/* Melody selection buttons */}
              <div className="space-y-4 pt-2">
                <label className="text-xs font-bold text-stone-800 block">Select a Chime Composition Melody:</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      setDesign({ ...design, musicTrack: 'none' });
                    }}
                    className={`text-left rounded-2xl p-4 border transition-all duration-200 flex items-center justify-between cursor-pointer ${
                      (design.musicTrack === 'none' || !design.musicTrack)
                        ? 'border-red-400 bg-red-50/50 font-bold text-red-950 shadow-xs'
                        : 'border-stone-200 bg-stone-50/50 text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold block">🔇 Silent (No music)</span>
                      <span className="text-[10px] text-stone-500 font-normal">A peaceful, quiet card.</span>
                    </div>
                  </button>

                  {Object.entries(MELODIES).map(([id, melody]) => {
                    const isSelected = design.musicTrack === id;
                    return (
                      <button
                        key={id}
                        onClick={() => {
                          setDesign({ ...design, musicTrack: id });
                        }}
                        className={`text-left rounded-2xl p-4 border transition-all duration-200 flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'border-amber-500 bg-amber-50/60 font-bold text-amber-950 shadow-xs'
                            : 'border-stone-200 bg-stone-50/50 text-stone-700 hover:bg-stone-50'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-bold block truncate">🎵 {melody.title}</span>
                          <span className="text-[10px] text-stone-500 font-normal block truncate">
                            {id === 'birthday' && 'Happy Birthday classic music-box chimes.'}
                            {id === 'christmas' && 'Jingle bells and sweet Christmas magic.'}
                            {id === 'wedding' && 'Beautiful soft wedding chime chords.'}
                            {id === 'anniversary' && 'Loving ambient harp cords.'}
                            {id === 'getwell' && 'Soft comforting breeze chimes.'}
                            {id === 'thankyou' && 'Happy gratitude music-box bells.'}
                            {id === 'congratulations' && 'Upbeat victory chimes.'}
                            {id === 'goodluck' && 'Warm sailing music melodies.'}
                            {id === 'apology' && 'Gentle soft apologetic chimes.'}
                          </span>
                        </div>
                        {isSelected && (
                          <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping shrink-0 ml-2" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Song Uploading block */}
              <div className="border-t border-stone-100 pt-6 space-y-4 text-left">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-stone-800">OR: Upload Your Own Audio File 🎵</span>
                  {(design.customAudioUrl || design.customAudioBase64) && (
                    <button
                      onClick={() => {
                        if (design.customAudioUrl) {
                          try { URL.revokeObjectURL(design.customAudioUrl); } catch (e) {}
                        }
                        setDesign({
                          ...design,
                          customAudioUrl: undefined,
                          customAudioBase64: undefined,
                          customAudioName: undefined,
                          musicTrack: 'none'
                        });
                      }}
                      className="text-red-500 hover:text-red-700 text-[11px] font-bold cursor-pointer"
                    >
                      Remove My Song
                    </button>
                  )}
                </div>

                {(design.customAudioUrl || design.customAudioBase64) ? (
                  <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-800">
                        <Music size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-900 leading-tight">
                          {design.customAudioName || 'My Uploaded Song'}
                        </p>
                        <p className="text-[10px] text-stone-500 mt-0.5">Uploaded & ready to play! ✓</p>
                      </div>
                    </div>
                    <span className="text-xs text-amber-800 font-bold font-mono">Custom Track</span>
                  </div>
                ) : (
                  <label className="w-full flex flex-col items-center justify-center gap-2.5 border-2 border-dashed border-stone-200 rounded-2xl p-6 bg-stone-50/30 hover:border-amber-400 hover:bg-amber-50/5 transition cursor-pointer text-center">
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (file.size > 1.5 * 1024 * 1024) {
                            alert("Please select an audio file under 1.5MB to make sure your card loads quickly for friends!");
                            return;
                          }
                          const reader = new FileReader();
                          reader.onload = async (event) => {
                            if (event.target?.result) {
                              const base64Data = event.target.result as string;
                              const blobUrl = URL.createObjectURL(file);
                              setDesign({
                                ...design,
                                customAudioUrl: blobUrl,
                                customAudioBase64: base64Data,
                                customAudioName: file.name,
                                musicTrack: 'custom'
                              });
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                    <div className="h-10 w-10 rounded-full bg-white border border-stone-150 flex items-center justify-center shadow-xs text-amber-700">
                      <Music size={18} />
                    </div>
                    <div>
                      <span className="font-bold text-stone-800 text-xs block">🎵 Click here to upload a Custom Song or Voice Memo</span>
                      <span className="text-[10px] text-stone-400 font-sans mt-0.5 block">Accepts MP3, WAV or M4A files up to 1.5MB</span>
                    </div>
                  </label>
                )}
              </div>
            </div>
          </div>
        )}

        {currentStep === 5 && (
          <div className="space-y-8 animate-fadeIn text-center">
            
            {/* Visual description */}
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-3xl p-6 shadow-xs max-w-2xl mx-auto text-center space-y-2">
              <h3 className="text-base font-bold font-serif text-emerald-950 flex items-center justify-center gap-1.5">
                <span>🎁 Your Interactive 3D Card is Complete!</span>
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed max-w-xl mx-auto">
                Below, you can test opening, unfolding, and playing your greeting card. Click on the envelope below to try it out! When you are ready, use the sharing buttons below.
              </p>
            </div>

            {/* Immersive Simulation Block */}
            <div className="max-w-4xl mx-auto border border-stone-200 bg-white rounded-[32px] p-6 shadow-md relative overflow-hidden">
              <CardOpeningSimulation design={design} onUpdateDesign={setDesign} readOnly={false} />
            </div>

            {/* Ultimate Action Buttons */}
            <div className="max-w-xl mx-auto bg-[#fffbf6] border border-amber-200/60 p-6 rounded-[28px] shadow-sm text-center space-y-4">
              <h4 className="text-sm font-extrabold text-stone-900 font-serif">🎁 Ready to Send to Your Friends?</h4>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => generateShareableLink()}
                  className="flex-1 rounded-2xl bg-stone-950 hover:bg-stone-900 text-white p-4 text-xs font-bold shadow-md transition-all active:scale-[0.98] cursor-pointer border-2 border-stone-900 flex items-center justify-center gap-2"
                >
                  <Send size={14} className="text-yellow-400" />
                  <span className="font-josefin uppercase tracking-wider text-[11px]">Copy Link & Send It</span>
                </button>

                <button
                  onClick={() => executeCardSnapshot()}
                  className="flex-1 rounded-2xl bg-white hover:bg-stone-50 text-stone-800 p-4 text-xs font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer border border-stone-300 flex items-center justify-center gap-2"
                >
                  <Download size={14} className="text-stone-500" />
                  <span className="font-josefin uppercase tracking-wider text-[11px]">Download to Print</span>
                </button>
              </div>
              
              <p className="text-[10px] text-stone-500 leading-relaxed italic">
                💡 Note: Sending the link is the best experience! When they click the link, they will see the envelope slide open, revealing your folding cover page, custom images, cute stamps, and playing the background music.
              </p>
            </div>
          </div>
        )}

      </main>

      {/* SHARABLE LINK SUCCESS COPY MODAL */}
      {shareConfig && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs font-sans">
          <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl animate-fadeIn space-y-4">
            <div className="flex items-center gap-2.5 text-stone-800 font-sans">
              <div className="h-9 w-9 rounded-full bg-[#fbfaf7] border border-stone-200 flex items-center justify-center">
                <Send size={15} />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900 font-serif">Share Link Ready!</h3>
                <p className="text-[9px] font-mono uppercase tracking-wider text-stone-450">Digital card package is ready.</p>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed font-sans">
              {shareConfig.copied 
                ? "🎉 Share link copied to your clipboard! You can now paste and send this URL to your recipient by email, chat, or social media message." 
                : "Your unique presentation link has been generated! Copy the address from the container below to share it with your recipient."
              }
            </p>

            <div className="bg-stone-50 rounded-2xl p-3 border border-stone-200/60 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareConfig.url}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="bg-white border border-stone-200 rounded-xl px-3 py-2 text-[10px] font-mono text-stone-900 flex-1 outline-none select-all"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareConfig.url);
                  setShareConfig(prev => prev ? { ...prev, copied: true } : null);
                }}
                className="rounded-xl bg-stone-900 hover:bg-stone-850 text-white font-bold px-3.5 py-2 text-[11px] transition duration-150 whitespace-nowrap cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
              >
                {shareConfig.copied ? "Copied! ✓" : "Copy"}
              </button>
            </div>

            <p className="text-[10px] text-stone-500 leading-normal italic font-sans animate-fadeIn">
              💡 Tip: When the recipient opens this link, they will experience an elegant 3D folding card opening presentation with your custom layers, emojis, and organic procedural soundtrack!
            </p>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setShareConfig(null)}
                className="rounded-xl bg-stone-900 hover:bg-stone-800 px-5 py-2 text-xs font-bold text-white transition cursor-pointer shadow-sm"
              >
                Done, Send It!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM RESET WORKSPACE CONFIRMATION MODAL */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl animate-fadeIn">
            <h3 className="text-base font-bold text-stone-900 mb-2 font-serif">Reset Design Canvas?</h3>
            <p className="text-xs text-stone-600 leading-relaxed mb-5">
              Are you sure you want to reset the current canvas workspace? This will restore the default template design for this occasion.
            </p>
            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-stone-750 hover:bg-stone-50 transition cursor-pointer"
              >
                Keep Card
              </button>
              <button
                onClick={() => {
                  setShowResetConfirm(false);
                  handleSelectOccasion(selectedOccasion, true);
                }}
                className="rounded-xl bg-stone-900 hover:bg-stone-800 px-4 py-2 text-xs font-bold text-white transition cursor-pointer shadow-sm"
              >
                Yes, Reset Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM TEMPLATE OVERWRITE CONFIRMATION MODAL */}
      {pendingTemplate && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl animate-fadeIn">
            <h3 className="text-base font-bold text-stone-900 mb-2 font-serif">Load Preset Template?</h3>
            <p className="text-xs text-stone-600 leading-relaxed mb-5">
              Loading this preset will overwrite your current card workspace customizations. Do you want to proceed?
            </p>
            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setPendingTemplate(null)}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-stone-750 hover:bg-stone-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const templateClone = JSON.parse(JSON.stringify(pendingTemplate)) as CardDesign;
                  const defaultTrackId = templateClone.occasion;
                  setDesign({
                    ...templateClone,
                    musicTrack: defaultTrackId,
                    elements: templateClone.elements.map(el => ({
                      ...el,
                      id: 'el_' + Math.random().toString(36).substring(2, 9)
                    }))
                  });
                  setPendingTemplate(null);
                }}
                className="rounded-xl bg-stone-900 hover:bg-stone-800 px-4 py-2 text-xs font-bold text-white transition cursor-pointer shadow-sm"
              >
                Overwrite Layout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM ALERT WARNING MODAL */}
      {customAlert && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl animate-fadeIn">
            <h3 className="text-base font-bold text-slate-900 mb-2">{customAlert.title || 'Information'}</h3>
            <p className="text-xs text-slate-650 leading-relaxed mb-5">
              {customAlert.message}
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => setCustomAlert(null)}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 px-5 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                Dismiss Notice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SANDBOX-PROOF HD DOWNLOAD SUCCESS MODAL */}
      {snapshotImage && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl animate-fadeIn flex flex-col max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-stone-900 mb-2 font-serif text-center flex items-center justify-center gap-2">
              <span className="text-amber-500">✨</span>
              <span>Your HD Card Image is Ready!</span>
            </h3>
            <p className="text-[11px] text-stone-600 leading-relaxed mb-4 text-center">
              We have compiled a gorgeous high-definition copy of your card layout. If your browser restricts direct downloads within sandboxed environments, <strong>simply right-click (or tap and hold on mobile)</strong> the preview below to save it instantly!
            </p>
            
            <div className="flex-1 min-h-[180px] bg-stone-50 border border-stone-100 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center p-2 mb-5">
              <img 
                src={snapshotImage} 
                alt="Rendered card layout" 
                className="max-w-full max-h-[40vh] object-contain rounded-lg shadow-sm"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setSnapshotImage(null)}
                className="flex-1 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50 transition cursor-pointer text-center"
              >
                Close Window
              </button>
              <a
                href={snapshotImage}
                download={canvasOption === '3D' 
                  ? `preciouswishes_${selectedOccasion}_printable_folding_card.png`
                  : `preciouswishes_${selectedOccasion}_flat_card.png`
                }
                className="flex-1 rounded-xl bg-stone-900 hover:bg-stone-800 px-4 py-2.5 text-xs font-bold text-white text-center transition cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
              >
                <Download size={12} />
                <span>Save Image File</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* HIDDEN PRINTABLE COMPONENT FOR Snapshot Exports */}
      <div 
        style={{ 
          position: 'fixed', 
          top: '-9999px', 
          left: '-9999px', 
          width: `${profile.editorWidth * 2}px`, 
          height: `${profile.editorHeight}px`, 
          overflow: 'hidden', 
          pointerEvents: 'none',
        }}
      >
        {/* FOLDING PRINTABLE CARD (Double-sided) */}
        <div 
          id="preciouswishes-fold-printable-card" 
          style={{ 
            width: `${profile.editorWidth * 2}px`, 
            height: `${profile.editorHeight}px`, 
            background: '#ffffff',
            display: 'flex',
            overflow: 'hidden'
          }}
        >
          <div 
            style={{ 
              width: `${profile.editorWidth}px`, 
              height: `${profile.editorHeight}px`, 
              position: 'relative',
              background: design.coverColor || '#fb7185',
              backgroundImage: design.coverGradient || 'linear-gradient(to bottom right, #f43f5e, #fda4af)',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '50px 60px'
            }}
          >
            {design.coverPattern === 'stars' && (
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 10%, transparent 11%)', backgroundSize: '24px 24px' }} />
            )}
            {design.coverPattern === 'stripes' && (
              <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(45deg, white 25%, transparent 25%, transparent 75%, white 75%, white)', backgroundSize: '30px 30px' }} />
            )}

            <div className="absolute top-6 left-6 w-8 h-8 border-t-4 border-l-4 rounded-tl-sm pointer-events-none" style={{ borderColor: 'rgba(255, 255, 255, 0.3)' }} />
            <div className="absolute bottom-6 right-6 w-8 h-8 border-b-4 border-r-4 rounded-br-sm pointer-events-none" style={{ borderColor: 'rgba(255, 255, 255, 0.3)' }} />

            <div className="flex justify-between items-center relative z-10 w-full font-sans">
              <span className="text-xs font-mono tracking-widest px-3.5 py-1 rounded-full capitalize" style={{ color: 'rgba(255, 253, 250, 0.8)', backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                🎉 {design.occasion} Edition
              </span>
              <div className="h-9 w-9 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(255, 255, 255, 0.15)' }}>
                <Heart size={16} style={{ color: '#ffe4e6' }} />
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center gap-6 text-center py-6 relative z-10 font-sans">
              {design.coverImage ? (
                <div className="h-44 w-36 rounded-2xl border-4 shadow-lg overflow-hidden rotate-[-2deg]" style={{ borderColor: 'rgba(255, 255, 255, 0.85)', backgroundColor: 'rgba(255, 241, 242, 0.2)' }}>
                  <img src={design.coverImage} alt="Cover layout graphic" className="h-full w-full object-cover" crossOrigin={design.coverImage?.startsWith('data:') ? undefined : 'anonymous'} referrerPolicy="no-referrer" />
                </div>
              ) : (
                <div className="h-24 w-24 rounded-3xl backdrop-blur-md flex items-center justify-center shadow-inner" style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)' }}>
                  <EmojiImage emoji={design.elements?.[0]?.src || '💝'} className="h-16 w-16" />
                </div>
              )}

              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight font-serif font-playfair leading-tight text-white drop-shadow-md">
                  {design.coverTitle || 'A Special Greeting...'}
                </h2>
                <p className="text-sm text-white/80 font-sans tracking-wide">
                  {design.coverSubtitle || 'For Someone Beautiful'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center relative z-10 w-full font-sans">
              <div className="h-0.5 flex-1" style={{ backgroundColor: 'rgba(255, 253, 250, 0.4)' }} />
              <span className="px-4 text-[10px] uppercase font-bold tracking-widest font-sans" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>Delivered With Love</span>
              <div className="h-0.5 flex-1" style={{ backgroundColor: 'rgba(255, 253, 250, 0.4)' }} />
            </div>
          </div>

          <div style={{ width: '0px', position: 'relative', height: '100%', zIndex: 30, borderLeft: '2px dashed #94a3b8' }}>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-90deg)', background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#475569', padding: '4px 10px', borderRadius: '8px', fontSize: '10px', fontFamily: 'monospace', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
              ✂️ FOLD HERE
            </div>
          </div>

          <div 
            style={{ 
              width: `${profile.editorWidth}px`, 
              height: `${profile.editorHeight}px`, 
              position: 'relative',
              background: design.backgroundColor || '#ffffff',
              backgroundImage: design.backgroundGradient,
              padding: '40px'
            }}
          >
            {design.backgroundPattern === 'dots' && (
              <div className="absolute inset-0 pattern-dots pointer-events-none" />
            )}
            {design.backgroundPattern === 'dots-white' && (
              <div className="absolute inset-0 pattern-dots-white pointer-events-none" />
            )}
            {design.backgroundPattern === 'stripes' && (
              <div className="absolute inset-0 pattern-stripes pointer-events-none" />
            )}
            {design.backgroundPattern === 'stripes-white' && (
              <div className="absolute inset-0 pattern-stripes-white pointer-events-none" />
            )}

            <div className="w-full h-full relative" style={{ width: `${profile.editorWidth}px`, height: `${profile.editorHeight}px` }}>
              {design.elements.map((el) => {
                if (el.type === 'text') {
                  return (
                    <div
                      key={el.id}
                      style={{
                        position: 'absolute',
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                        transform: `translate(-50%, -50%) rotate(${el.rotation}deg)`,
                        fontFamily: el.fontFamily === 'font-sans' ? 'sans-serif' : el.fontFamily,
                        fontSize: `${el.fontSize}px`,
                        color: el.color || '#000000',
                        textAlign: el.align || 'center',
                        fontWeight: el.bold ? 'bold' : 'normal',
                        fontStyle: el.italic ? 'italic' : 'normal',
                        width: '80%'
                      }}
                    >
                      {el.text}
                    </div>
                  );
                } else if (el.type === 'sticker') {
                  return (
                    <div
                      key={el.id}
                      style={{
                        position: 'absolute',
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                        transform: `translate(-50%, -50%) rotate(${el.rotation}deg)`,
                        fontSize: `${el.fontSize || 40}px`
                      }}
                    >
                      <EmojiImage emoji={el.src || '✨'} className="h-12 w-12" />
                    </div>
                  );
                } else if (el.type === 'image') {
                  return (
                    <div
                      key={el.id}
                      style={{
                        position: 'absolute',
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                        transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`,
                        width: `${el.width || 120}px`,
                        height: `${el.height || 100}px`,
                        borderRadius: `${el.borderRadius || 8}px`,
                        overflow: 'hidden',
                        border: '3px solid white',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                      }}
                    >
                      <img src={el.src} className="w-full h-full object-cover" alt="Custom Card Element" crossOrigin={el.src?.startsWith('data:') ? undefined : 'anonymous'} referrerPolicy="no-referrer" />
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>
        </div>

        {/* FLAT LAYOUT PRINTABLE CARD (Inside only, no folds, no margins) */}
        <div 
          id="preciouswishes-flat-printable-card" 
          style={{ 
            width: `${profile.editorWidth}px`, 
            height: `${profile.editorHeight}px`, 
            position: 'relative',
            background: design.backgroundColor || '#ffffff',
            backgroundImage: design.backgroundGradient,
            overflow: 'hidden'
          }}
        >
          {design.backgroundPattern === 'dots' && (
            <div className="absolute inset-0 pattern-dots pointer-events-none" />
          )}
          {design.backgroundPattern === 'dots-white' && (
            <div className="absolute inset-0 pattern-dots-white pointer-events-none" />
          )}
          {design.backgroundPattern === 'stripes' && (
            <div className="absolute inset-0 pattern-stripes pointer-events-none" />
          )}
          {design.backgroundPattern === 'stripes-white' && (
            <div className="absolute inset-0 pattern-stripes-white pointer-events-none" />
          )}

          <div className="w-full h-full relative" style={{ width: `${profile.editorWidth}px`, height: `${profile.editorHeight}px` }}>
            {design.elements.map((el) => {
              if (el.type === 'text') {
                return (
                  <div
                    key={el.id}
                    style={{
                      position: 'absolute',
                      left: `${el.x}%`,
                      top: `${el.y}%`,
                      transform: `translate(-50%, -50%) rotate(${el.rotation}deg)`,
                      fontFamily: el.fontFamily === 'font-sans' ? 'sans-serif' : el.fontFamily,
                      fontSize: `${el.fontSize}px`,
                      color: el.color || '#000000',
                      textAlign: el.align || 'center',
                      fontWeight: el.bold ? 'bold' : 'normal',
                      fontStyle: el.italic ? 'italic' : 'normal',
                      width: '80%'
                    }}
                  >
                    {el.text}
                  </div>
                );
              } else if (el.type === 'sticker') {
                return (
                  <div
                    key={el.id}
                    style={{
                      position: 'absolute',
                      left: `${el.x}%`,
                      top: `${el.y}%`,
                      transform: `translate(-50%, -50%) rotate(${el.rotation}deg)`,
                      fontSize: `${el.fontSize || 40}px`
                    }}
                  >
                    <EmojiImage emoji={el.src || '✨'} className="h-12 w-12" />
                  </div>
                );
              } else if (el.type === 'image') {
                return (
                  <div
                    key={el.id}
                    style={{
                      position: 'absolute',
                      left: `${el.x}%`,
                      top: `${el.y}%`,
                      transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`,
                      width: `${el.width || 120}px`,
                      height: `${el.height || 100}px`,
                      borderRadius: `${el.borderRadius || 8}px`,
                      overflow: 'hidden',
                      border: '3px solid white',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                    }}
                  >
                    <img src={el.src} className="w-full h-full object-cover" alt="Custom Card Element" crossOrigin={el.src?.startsWith('data:') ? undefined : 'anonymous'} referrerPolicy="no-referrer" />
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>
      </div>

    </div>
  );
}
