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
  Undo
} from 'lucide-react';
import html2canvas from 'html2canvas';

import { CardDesign, CardElement, CardOccasion } from '../types';
import { OCCASIONS_LIST, PRESET_GRADIENTS, STICKERS_GALLERY, TEMPLATES_PRESETS, RATIO_PROFILES } from '../constants';
import CardWorkspace from '../components/CardWorkspace';
import EmojiImage from '../components/EmojiImage';
import CardOpeningSimulation from '../components/CardOpeningSimulation';
import { getEmojiSvgUrl, serializeCard, compressImageBase64 } from '../utils';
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

  const currentRatio = design.aspectRatio || 'landscape';
  const profile = RATIO_PROFILES[currentRatio] || RATIO_PROFILES.landscape;

  // Custom Confirmation & Dialog States
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<any | null>(null);
  const [customAlert, setCustomAlert] = useState<{ message: string; title?: string } | null>(null);
  const [snapshotImage, setSnapshotImage] = useState<string | null>(null);

  // Sticker filter
  const [stickerFilter, setStickerFilter] = useState<'all' | 'birthday' | 'wedding' | 'congratulations' | 'goodluck' | 'getwell'>('all');

  // Document Metadata SEO setup
  useDocumentMetadata({
    title: "Design Custom 3D Greeting Cards Online",
    description: "Design personalized virtual greeting cards. Place custom text, pictures, stickers, choose ambient soundtracks, and share in an immersive 3D folding envelope.",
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

      // Compress the image data to 380px maximum dimension at 60% quality
      const compressedDataUrl = await compressImageBase64(rawDataUrl, 380);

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

    const targetId = is3D ? 'preciouswishes-fold-printable-card' : 'preciouswishes-print-card';
    const element = document.getElementById(targetId);
    if (!element) {
      console.warn('Export target not found in DOM:', targetId);
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 150));
    const originalTransform = element.style.transform;

    try {
      if (!is3D) {
        element.style.transform = 'none';
      }

      const canvas = await html2canvas(element, {
        useCORS: true,
        allowTaint: true,
        scale: 2.0, // 2.0x is robust and high-definition
        backgroundColor: is3D ? '#ffffff' : null,
        logging: false,
        width: is3D ? profile.editorWidth * 2 : profile.editorWidth,
        height: profile.editorHeight
      });
      
      if (!is3D) {
        element.style.transform = originalTransform;
      }
      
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
      if (!is3D) {
        element.style.transform = originalTransform;
      }
      console.error('Failed to snapshot card frame', err);
      setCustomAlert({
        title: 'Snapshot Action Needed',
        message: 'Snapshot creation failed due to sandbox constraints. If downloading doesn\'t trigger, please open the app in a new browser tab and try again.'
      });
    }
  };

  return (
    <div id="preciouswishes_app_applet" className="min-h-screen text-stone-850 flex flex-col font-sans selection:bg-amber-100 selection:text-stone-900 overflow-x-hidden">
      
      {/* OCCASION QUICK SWITCH BAR */}
      <div className="bg-stone-50 border-b border-stone-200/50 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <ChevronLeft size={16} className="text-stone-400 cursor-pointer hover:text-stone-900" onClick={() => navigate(-1)} />
            <div>
              <span className="text-[10px] text-stone-400 font-mono tracking-wider block uppercase">Active occasion</span>
              <span className="text-xs font-bold text-stone-900 capitalize flex items-center gap-1.5">
                <span>{OCCASIONS_LIST.find(o => o.id === selectedOccasion)?.icon || '🎉'}</span>
                <span>{selectedOccasion} Theme</span>
              </span>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto max-w-full pb-1 sm:pb-0 scrollbar-none">
            {OCCASIONS_LIST.map((occ) => (
              <button
                key={occ.id}
                onClick={() => handleSelectOccasion(occ.id as CardOccasion)}
                className={`rounded-full px-3 py-1.5 text-[10px] font-semibold tracking-wide transition whitespace-nowrap cursor-pointer ${
                  selectedOccasion === occ.id
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'bg-white border border-stone-200 text-stone-600 hover:text-stone-900 hover:border-stone-300'
                }`}
              >
                {occ.icon} {occ.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 pb-20 overflow-x-hidden">
        
        {/* CANVAS INTERACTIVE FORMAT PICKER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-stone-200/60 rounded-3xl p-6 shadow-xs font-sans transition-all mb-6">
          <div className="space-y-1 text-left">
            <h3 className="text-sm font-bold uppercase tracking-wider text-stone-900 font-mono">
              {canvasOption === 'flat' ? '🎨 Editor Workspace' : '🎁 3D Envelope Presentation'}
            </h3>
            <p className="text-[11px] text-stone-500 max-w-md">
              {canvasOption === 'flat' 
                ? 'Drag text layers, place cozy emoji stamps, change proportions and paint background colors.' 
                : 'Preview realistic double-sided folding cover details, envelope slide physics, and synth melodies.'}
            </p>
          </div>

          {/* Segmented Switch Control */}
          <div className="flex bg-stone-100 p-1 rounded-2xl border border-stone-200/50 self-start sm:self-auto">
            <button
              onClick={() => setCanvasOption('flat')}
              className={`px-4.5 py-1.5 text-[11px] font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                canvasOption === 'flat'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Layout size={11} />
              <span>Flat Canvas</span>
            </button>

            <button
              onClick={() => {
                setCanvasOption('3D');
                setSelectedElementId(null);
              }}
              className={`px-4.5 py-1.5 text-[11px] font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                canvasOption === '3D'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Mail size={11} />
              <span>3D Envelope</span>
            </button>
          </div>
        </div>
        {/* UNIFIED TACTILE 3D ACTIONS BAR */}
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 bg-stone-50/60 p-4 rounded-3xl border border-stone-200/50 mb-6 font-sans">
          <button
            onClick={handleResetCard}
            className="w-full sm:w-auto relative inline-flex items-center justify-center gap-2 rounded-xl border border-rose-950 bg-rose-50 text-rose-950 px-5 py-2.5 text-xs font-bold shadow-[3px_3px_0px_0px_rgba(159,18,57,1)] hover:shadow-[1px_1px_0px_0px_rgba(159,18,57,1)] hover:translate-x-[1px] hover:translate-y-[1px] active:shadow-[0px_0px_0px_0px_rgba(159,18,57,1)] active:translate-x-[2px] active:translate-y-[2px] transition-all cursor-pointer tracking-wide duration-100"
            title="Reset layout canvas to defaults"
          >
            <Trash2 size={13} className="text-rose-700" />
            <span>Reset Canvas</span>
          </button>

          <button
            onClick={() => executeCardSnapshot()}
            className="w-full sm:w-auto relative inline-flex items-center justify-center gap-2 rounded-xl border border-stone-900 bg-stone-100 text-stone-900 px-5 py-2.5 text-xs font-bold shadow-[3px_3px_0px_0px_rgba(28,25,23,1)] hover:shadow-[1px_1px_0px_0px_rgba(28,25,23,1)] hover:translate-x-[1px] hover:translate-y-[1px] active:shadow-[0px_0px_0px_0px_rgba(28,25,23,1)] active:translate-x-[2px] active:translate-y-[2px] transition-all cursor-pointer tracking-wide duration-100"
            title="Save PNG image file"
          >
            <Download size={13} />
            <span>Download HD Image</span>
          </button>

          <button
            onClick={() => generateShareableLink()}
            className="w-full sm:w-auto relative inline-flex items-center justify-center gap-2 rounded-xl border border-stone-900 bg-stone-900 text-white px-6 py-2.5 text-xs font-bold shadow-[3px_3px_0px_0px_rgba(0,0,0,0.25)] hover:shadow-[1px_1px_0px_0px_rgba(0,0,0,0.25)] hover:translate-x-[1px] hover:translate-y-[1px] active:shadow-[0px_0px_0px_0px_rgba(0,0,0,0.25)] active:translate-x-[2px] active:translate-y-[2px] transition-all cursor-pointer tracking-wide duration-100"
            title="Generate custom share link for current canvas view"
          >
            <Send size={13} className="text-amber-300" />
            <span>Copy Share Link</span>
          </button>
        </div>

        {canvasOption === 'flat' ? (
          <div className="space-y-6">
            {/* Canvas design workspace board */}
            <CardWorkspace
              design={design}
              onUpdateDesign={setDesign}
              selectedElementId={selectedElementId}
              onSelectElement={setSelectedElementId}
            />

            {/* CARD PROPERTIES SIDE-BY-SIDE CONTAINER */}
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs space-y-6">
              
              <div className="border-b border-stone-100 pb-3 flex flex-wrap gap-2 items-center justify-between">
                <h3 className="text-xs uppercase tracking-wider font-bold text-stone-900 font-mono flex items-center gap-1.5">
                  <Palette size={13} className="text-stone-700" />
                  <span>Card Backgrounds & Decorative Elements</span>
                </h3>
                <span className="text-[10px] text-stone-400 font-sans font-light hidden sm:inline">
                  Customize card backgrounds, frames, ratios, presets, text layers, photos, and emoji stickers simultaneously
                </span>
              </div>

              {/* TWO COHESIVE COLUMNS SIDE-BY-SIDE ON DESKTOP, STACKED ON MOBILE */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs font-sans text-stone-800">
                
                {/* COLUMN 1: BACKGROUND CUSTOMIZATION */}
                <div className="space-y-6">
                  <div className="border-b border-stone-100 pb-2 mb-2">
                    <h4 className="text-[11px] font-bold text-stone-950 font-serif tracking-wide flex items-center gap-1">
                      <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>1. Custom Canvas Style & Shape</span>
                    </h4>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    {/* Colors */}
                    <div className="space-y-3">
                      <h5 className="font-bold text-stone-900">Background Base</h5>
                      <div className="flex flex-wrap gap-1.5">
                        {PRESET_GRADIENTS.map((pre, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              if (pre.value.includes('gradient')) {
                                setDesign({ ...design, backgroundColor: '#ffffff', backgroundGradient: pre.value });
                              } else {
                                setDesign({ ...design, backgroundColor: pre.value, backgroundGradient: undefined });
                              }
                            }}
                            className="h-7 w-12 rounded-lg border border-stone-200 transition-transform hover:scale-105 active:scale-95 shadow-xs overflow-hidden cursor-pointer"
                            style={{ background: pre.value }}
                            title={pre.name}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-2 pt-1 border-t border-stone-150">
                        <span className="text-stone-500 text-[10px]">Solid Hex:</span>
                        <input
                          type="color"
                          value={design.backgroundColor}
                          onChange={(e) => setDesign({ ...design, backgroundColor: e.target.value, backgroundGradient: undefined })}
                          className="h-5 w-5 cursor-pointer rounded border border-stone-255 p-0 overflow-hidden bg-transparent"
                        />
                        <span className="font-mono text-[10px] text-stone-900">{design.backgroundColor}</span>
                      </div>
                    </div>

                    {/* Proportions Ratio */}
                    <div className="space-y-3">
                      <h5 className="font-bold text-stone-900">Card Ratio Shape</h5>
                      <div className="space-y-1.5 max-h-[120px] overflow-y-auto scrollbar-none">
                        {Object.values(RATIO_PROFILES).map((prof) => {
                          const isActive = design.aspectRatio === prof.id || (!design.aspectRatio && prof.id === 'landscape');
                          return (
                            <button
                              key={prof.id}
                              onClick={() => setDesign({ ...design, aspectRatio: prof.id })}
                              className={`w-full rounded-xl border p-2 flex items-center gap-2 text-left transition cursor-pointer text-[10px] ${
                                isActive
                                  ? 'border-stone-900 bg-[#fff9f0] font-bold text-[#92400e] shadow-xs'
                                  : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                              }`}
                            >
                              <span className="text-sm">{prof.icon}</span>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold truncate leading-tight">{prof.label}</p>
                                <p className="text-[8px] text-amber-700/80 font-mono mt-0.5">{prof.editorWidth} × {prof.editorHeight} px</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 pt-2 border-t border-stone-100">
                    {/* Patterns */}
                    <div className="space-y-3">
                      <h5 className="font-bold text-stone-900">Overlay Patterns</h5>
                      <div className="grid grid-cols-1 gap-1.5 max-h-[140px] overflow-y-auto scrollbar-none">
                        {[
                          { id: 'none', label: 'Solid Color Only', sample: 'bg-white' },
                          { id: 'dots', label: 'Charcoal Microdots ⬝', sample: 'pattern-dots bg-white' },
                          { id: 'dots-white', label: 'White Magicdots ⬝', sample: 'pattern-dots-white bg-amber-50' },
                          { id: 'stripes', label: 'Atmosphere Stripes //', sample: 'pattern-stripes bg-white' },
                          { id: 'stripes-white', label: 'Elegance Stripes //', sample: 'pattern-stripes-white bg-amber-50' },
                        ].map((pat) => (
                          <button
                            key={pat.id}
                            onClick={() => setDesign({ ...design, backgroundPattern: pat.id })}
                            className={`rounded-xl border px-2 py-1.5 flex items-center justify-between text-left transition cursor-pointer text-[10px] ${
                              design.backgroundPattern === pat.id || (!design.backgroundPattern && pat.id === 'none')
                                ? 'border-stone-900 bg-stone-100/30 font-bold text-stone-950 shadow-sm'
                                : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                            }`}
                          >
                            <span>{pat.label}</span>
                            <div className={`h-3 w-3 rounded border border-stone-200/60 ${pat.sample}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Layout presets */}
                    <div className="space-y-3">
                      <h5 className="font-bold text-stone-900">Preset Layouts</h5>
                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto scrollbar-none">
                        {TEMPLATES_PRESETS[selectedOccasion]?.map((tem, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setPendingTemplate(tem);
                            }}
                            style={{ background: tem.backgroundGradient || tem.backgroundColor }}
                            className="w-full text-left rounded-xl p-2 border border-stone-200 hover:border-amber-400 hover:scale-[1.01] flex justify-between items-center transition-all font-bold text-[10px] bg-[#fffdfa] text-stone-900 shadow-sm cursor-pointer"
                          >
                            <span className="text-stone-900 bg-stone-50 shadow-xs px-2 py-0.5 rounded-md border border-stone-250">
                              Preset #{idx + 1}
                            </span>
                            <span className="text-amber-700 font-mono text-[8px] uppercase">Load</span>
                          </button>
                        )) || (
                          <p className="text-stone-400 italic">No templates configured for this custom event.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* COVER PAGE (FRONT) CUSTOMIZATION */}
                  <div className="space-y-4 pt-4 border-t border-stone-200">
                    <div className="border-b border-stone-100 pb-1.5">
                      <h4 className="text-[11px] font-bold text-stone-950 font-serif tracking-wide flex items-center gap-1">
                        <div className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                        <span>3. Cover Page Design (Front Face)</span>
                      </h4>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label className="block text-stone-500 font-mono text-[9px] uppercase tracking-wide">Cover Title</label>
                        <input
                          type="text"
                          value={design.coverTitle || ''}
                          onChange={(e) => setDesign({ ...design, coverTitle: e.target.value })}
                          className="w-full rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-rose-300 shadow-sm"
                          placeholder="A Special Greeting..."
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-stone-500 font-mono text-[9px] uppercase tracking-wide">Cover Subtitle</label>
                        <input
                          type="text"
                          value={design.coverSubtitle || ''}
                          onChange={(e) => setDesign({ ...design, coverSubtitle: e.target.value })}
                          className="w-full rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-rose-300 shadow-sm"
                          placeholder="For Someone Beautiful"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <h5 className="font-bold text-stone-900 text-[10px] uppercase font-mono">Cover Base Color</h5>
                        <div className="flex flex-wrap gap-1">
                          {PRESET_GRADIENTS.slice(0, 8).map((pre, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                if (pre.value.includes('gradient')) {
                                  setDesign({ ...design, coverColor: '#ffffff', coverGradient: pre.value });
                                } else {
                                  setDesign({ ...design, coverColor: pre.value, coverGradient: undefined });
                                }
                              }}
                              className="h-6 w-10 rounded-md border border-stone-200 transition-transform hover:scale-105 active:scale-95 shadow-xs overflow-hidden cursor-pointer"
                              style={{ background: pre.value }}
                              title={pre.name}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h5 className="font-bold text-stone-900 text-[10px] uppercase font-mono">Cover Patterns</h5>
                        <div className="flex gap-1.5">
                          {[
                            { id: 'none', label: 'Solid' },
                            { id: 'stars', label: '⭐ Stars' },
                            { id: 'stripes', label: '斜 Stripes' },
                          ].map((pat) => (
                            <button
                              key={pat.id}
                              onClick={() => setDesign({ ...design, coverPattern: pat.id })}
                              className={`flex-1 rounded-lg border px-2 py-1 text-[9px] text-center font-bold transition cursor-pointer ${
                                design.coverPattern === pat.id || (!design.coverPattern && pat.id === 'none')
                                  ? 'border-stone-900 bg-stone-100 font-bold text-stone-950 shadow-sm'
                                  : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                              }`}
                            >
                              {pat.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* COVER CUSTOM BACKDROP IMAGE UPLOAD */}
                    <div className="space-y-2.5 pt-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-stone-900 text-[10px] uppercase font-mono">Cover Graphic / Image</span>
                        {design.coverImage && (
                          <button
                            onClick={() => setDesign({ ...design, coverImage: undefined, coverImageFull: false })}
                            className="text-red-500 hover:text-red-700 text-[9px] font-bold cursor-pointer"
                          >
                            Remove Cover Image
                          </button>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 items-center">
                        <label className="flex-1 w-full flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white p-2.5 hover:border-rose-400 hover:bg-rose-50/5 text-center transition cursor-pointer shadow-xs text-[10px]">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = async (event) => {
                                  if (event.target?.result) {
                                    const rawDataUrl = event.target.result as string;
                                    const compressedDataUrl = await compressImageBase64(rawDataUrl, 380);
                                    setDesign({ ...design, coverImage: compressedDataUrl });
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                          <ImageIcon size={12} className="text-rose-500" />
                          <span className="font-bold text-stone-700">Upload Cover Image</span>
                        </label>

                        {design.coverImage && (
                          <button
                            onClick={() => setDesign({ ...design, coverImageFull: !design.coverImageFull })}
                            className={`flex-1 w-full rounded-xl border p-2 text-center text-[10px] font-bold transition cursor-pointer ${
                              design.coverImageFull
                                ? 'border-rose-500 bg-rose-50 text-rose-700 shadow-xs'
                                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                            }`}
                          >
                            {design.coverImageFull ? "✓ Full Cover Layout" : "Thumbnail Graphic Layout"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                </div>

                {/* COLUMN 2: ADD ELEMENTS (TEXT, PHOTOS, STAMPS) */}
                <div className="space-y-6 md:border-l md:border-stone-200 md:pl-8">
                  <div className="border-b border-stone-100 pb-2 mb-2">
                    <h4 className="text-[11px] font-bold text-stone-950 font-serif tracking-wide flex items-center gap-1">
                      <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                      <span>2. Decorate & Add Elements</span>
                    </h4>
                  </div>

                  {/* Add elements buttons row */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={handleAddNewText}
                      className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white p-3 hover:border-amber-400 hover:bg-amber-50/10 text-center transition cursor-pointer shadow-xs"
                    >
                      <div className="h-8 w-8 rounded-full bg-amber-50 text-amber-700 border border-stone-200 flex items-center justify-center">
                        <Type size={14} />
                      </div>
                      <div>
                        <span className="font-bold text-stone-900 text-[11px] block">Insert Text Layer</span>
                        <span className="text-[9px] text-stone-500 font-sans">Type wishes anywhere</span>
                      </div>
                    </button>

                    <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white p-3 hover:border-amber-400 hover:bg-amber-50/10 text-center transition cursor-pointer shadow-xs">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePictureUpload}
                        className="hidden"
                      />
                      <div className="h-8 w-8 rounded-full bg-amber-50 text-amber-700 border border-stone-200 flex items-center justify-center">
                        <ImageIcon size={14} />
                      </div>
                      <div>
                        <span className="font-bold text-stone-900 text-[11px] block">Upload Photo</span>
                        <span className="text-[9px] text-stone-500 font-sans">Insert custom JPG/PNG</span>
                      </div>
                    </label>
                  </div>

                  {/* Stickers / Stamps container */}
                  <div className="space-y-3 pt-2 border-t border-stone-100">
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <h5 className="font-bold text-stone-900">Charming Stamps & Decals</h5>
                      <div className="flex gap-1 bg-[#fffbf6] border border-stone-200 p-0.5 rounded-lg text-[9px] max-w-full overflow-x-auto scrollbar-none">
                        {['all', 'birthday', 'wedding', 'congratulations', 'goodluck', 'getwell'].map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setStickerFilter(cat as any)}
                            className={`px-1 rounded transition cursor-pointer font-sans uppercase text-[8px] tracking-wide ${
                              stickerFilter === cat 
                                ? 'bg-stone-900 text-white shadow-sm font-bold' 
                                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/50'
                            }`}
                          >
                            {cat[0].toUpperCase() + cat.substring(1, 3)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-6 gap-1.5 bg-stone-50/50 p-2.5 rounded-2xl border border-stone-200 max-h-[135px] overflow-y-auto">
                      {STICKERS_GALLERY.filter((st) => stickerFilter === 'all' || st.category === stickerFilter)
                        .map((st) => (
                          <button
                            key={st.id}
                            onClick={() => handleAddSticker(st.emoji)}
                            className="h-9 flex items-center justify-center rounded-xl bg-white border border-stone-200 shadow-xs hover:scale-[1.08] hover:bg-amber-50/20 hover:border-amber-300 transition active:scale-90 cursor-pointer p-1"
                            title={st.label}
                          >
                            <EmojiImage
                              emoji={st.emoji}
                              className="h-6 w-6 pointer-events-none select-none"
                            />
                          </button>
                        ))}
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </div>
        ) : (
          <div className="space-y-6 animate-fadeIn font-sans">
            {/* 3D INTERACTIVE CARD PRESENTATION BLOCK */}
            <div className="bg-stone-50/80 border border-stone-200/60 rounded-3xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
              <div className="space-y-1 text-left">
                <span className="text-stone-400 text-[10px] font-mono tracking-wider font-semibold uppercase block">3D Interactive Presentation</span>
                <h3 className="text-sm font-extrabold font-serif text-stone-900">
                  🎁 Immersive Envelope Experience
                </h3>
                <p className="text-[11px] text-stone-500 leading-relaxed max-w-xl">
                  Recipients will experience interactive folding cover pages, sliding physics envelope transitions, and beautiful synthesized soundtrack melodies. You can test opening and sharing it using the controls above.
                </p>
              </div>
            </div>

            <CardOpeningSimulation design={design} onUpdateDesign={setDesign} readOnly={false} />

            <div className="flex justify-center pt-8 pb-3 border-t border-stone-200/50 mt-8 font-sans">
              <button
                onClick={() => setCanvasOption('flat')}
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-stone-300 text-stone-700 hover:border-stone-400 hover:text-stone-900 px-6 py-3 text-xs font-bold transition duration-150 active:scale-95 shadow-xs cursor-pointer hover:bg-stone-50"
                title="Go back to flat editor layout"
              >
                <Layout size={14} className="text-stone-500 transition-transform group-hover:-translate-x-0.5" />
                <span>Back to Flat Canvas Editor</span>
              </button>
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
          zIndex: -9999
        }}
      >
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

          <div className="absolute top-6 left-6 w-8 h-8 border-t-4 border-l-4 border-white/30 rounded-tl-sm pointer-events-none" />
          <div className="absolute bottom-6 right-6 w-8 h-8 border-b-4 border-r-4 border-white/30 rounded-br-sm pointer-events-none" />

          <div className="flex justify-between items-center relative z-10 w-full font-sans">
            <span className="text-xs font-mono tracking-widest text-[#fffdfa]/80 bg-white/10 px-3.5 py-1 rounded-full capitalize">
              🎉 {design.occasion} Edition
            </span>
            <div className="h-9 w-9 rounded-full bg-white/15 flex items-center justify-center">
              <Heart size={16} className="text-rose-100" />
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-6 text-center py-6 relative z-10 font-sans">
            {design.coverImage ? (
              <div className="h-44 w-36 rounded-2xl border-4 border-white/85 shadow-lg overflow-hidden bg-rose-50/20 rotate-[-2deg]">
              <img src={design.coverImage} alt="Cover layout graphic" className="h-full w-full object-cover" crossOrigin="anonymous" referrerPolicy="no-referrer" />
              </div>
            ) : (
              <div className="h-24 w-24 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner">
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
            <div className="h-0.5 bg-[#fffdfa]/40 flex-1" />
            <span className="px-4 text-[10px] uppercase font-bold tracking-widest text-white/85 font-sans">Delivered With Love</span>
            <div className="h-0.5 bg-[#fffdfa]/40 flex-1" />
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

          <div className="w-full h-full relative" style={{ transform: `scale(${profile.blockScale})`, transformOrigin: 'top left', width: `${profile.editorWidth}px`, height: `${profile.editorHeight}px` }}>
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
                    <img src={el.src} className="w-full h-full object-cover" alt="Custom Card Element" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                  </div>
                );
              }
              return null;
            })}
          </div>
        </div>
      </div>
      </div>

    </div>
  );
}
