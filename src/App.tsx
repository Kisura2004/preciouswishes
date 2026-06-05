import React, { useState, useEffect } from 'react';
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

import { CardDesign, CardElement, CardOccasion } from './types';
import { OCCASIONS_LIST, PRESET_GRADIENTS, STICKERS_GALLERY, TEMPLATES_PRESETS, RATIO_PROFILES, OCCASION_MUSIC_MAP } from './constants';
import CardWorkspace from './components/CardWorkspace';
import EmojiImage from './components/EmojiImage';
import CardOpeningSimulation from './components/CardOpeningSimulation';
import { getEmojiSvgUrl, serializeCard, deserializeCard } from './utils';

export default function App() {
  // Navigation State
  const [currentTab, setCurrentTab] = useState<'home' | 'studio'>('home');

  // Canvas View Mode: 'flat' (classic layout designer) or '3D' (interactive openable greeting with soundtrack)
  const [canvasOption, setCanvasOption] = useState<'flat' | '3D'>('flat');

  // Share link modal configurations
  const [shareConfig, setShareConfig] = useState<{ url: string; copied: boolean } | null>(null);

  // Receiver Mode Detection (When landing on generated URL link)
  const [isReceiverMode, setIsReceiverMode] = useState<boolean>(false);
  
  // Custom design states
  const [selectedOccasion, setSelectedOccasion] = useState<CardOccasion>('birthday');
  const [design, setDesign] = useState<CardDesign>({
    occasion: 'birthday',
    backgroundColor: '#ffffff',
    elements: []
  });
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  const currentRatio = design.aspectRatio || 'landscape';
  const profile = RATIO_PROFILES[currentRatio] || RATIO_PROFILES.landscape;

  // Active editor tab: 'background' | 'elements'
  const [studioTab, setStudioTab] = useState<'background' | 'elements'>('background');

  // Custom Iframe Safe Confirmation & Dialog States
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<any | null>(null);
  const [customAlert, setCustomAlert] = useState<{ message: string; title?: string } | null>(null);

  // Sticker filter
  const [stickerFilter, setStickerFilter] = useState<'all' | 'birthday' | 'wedding' | 'congratulations' | 'goodluck' | 'getwell'>('all');

  // Automatically check on component start if "card" parameter is specified to render specialized Receiver View
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const cardParam = searchParams.get('card');
    if (cardParam) {
      const decoded = deserializeCard(cardParam);
      if (decoded) {
        setDesign(decoded);
        setSelectedOccasion(decoded.occasion as CardOccasion);
        setIsReceiverMode(true);
      }
    }
  }, []);

  // Generate URL parameter base64 string, copy to clipboard, and open informational popup
  const generateShareableLink = () => {
    try {
      const serialized = serializeCard(design);
      const shareUrl = `${window.location.origin}${window.location.pathname}?card=${serialized}`;
      
      // Attempt copying to native device clipboard
      navigator.clipboard.writeText(shareUrl)
        .then(() => {
          setShareConfig({ url: shareUrl, copied: true });
        })
        .catch(() => {
          // If security rules or iframe block automatic writes, provide a manual dialog frame
          setShareConfig({ url: shareUrl, copied: false });
        });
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
    
    // Choose appropriate first default track for this occasion to play ambiently
    const tracksList = OCCASION_MUSIC_MAP[occ];
    const defaultTrackId = tracksList && tracksList.length > 0 ? tracksList[0].id : 'bday_pop';

    // Check if preset templates exist for this occasion
    const presets = TEMPLATES_PRESETS[occ];
    if (presets && presets.length > 0 && selectDefaultTemplate) {
      // Load deep cloned default template
      const templateClone = JSON.parse(JSON.stringify(presets[0])) as CardDesign;
      // Re-map IDs to prevent conflict issues on consecutive load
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
      // Empty fresh designer canvas state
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
    setCurrentTab('studio');
    setStudioTab('background');
  };



  // Element additions
  const handleAddNewText = () => {
    const textId = 'txt_' + Math.random().toString(36).substring(2, 9);
    const newTextElement: CardElement = {
      id: textId,
      type: 'text',
      x: 50,
      y: 40 + (Math.random() * 15 - 7.5), // cluster near center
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

  // Handle local picture uploads
  const handlePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const dataUrl = uploadEvent.target?.result as string;
      if (!dataUrl) return;

      const imgId = 'img_' + Math.random().toString(36).substring(2, 9);
      const newImgElement: CardElement = {
        id: imgId,
        type: 'image',
        x: 50,
        y: 50,
        rotation: 0,
        zIndex: design.elements.length + 1,
        src: dataUrl,
        width: 130,
        height: 110,
        borderRadius: 8
      };

      setDesign({
        ...design,
        elements: [...design.elements, newImgElement]
      });
      setSelectedElementId(imgId);
      
      // Clear inputs value for sequential additions
      e.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  // Reset/Clear Card Workspace
  const handleResetCard = () => {
    setShowResetConfirm(true);
  };

  // Direct High Fidelity Capture Flow with Adaptive Layouts
  const executeCardSnapshot = async () => {
    setSelectedElementId(null); // Remove selection handles instantly for clean export
    
    const is3D = canvasOption === '3D';
    const currentRatio = design.aspectRatio || 'landscape';
    const profile = RATIO_PROFILES[currentRatio] || RATIO_PROFILES.landscape;

    const targetId = is3D ? 'preciouswishes-fold-printable-card' : 'preciouswishes-print-card';
    const element = document.getElementById(targetId);
    if (!element) {
      console.warn('Export target not found in DOM:', targetId);
      return;
    }
 
    // Small delay to let React updates cycle through and unselect elements completely in DOM
    await new Promise((resolve) => setTimeout(resolve, 100));
 
    const originalTransform = element.style.transform;
 
    try {
      if (!is3D) {
        // Temporarily remove transform. This forces html2canvas to render the workspace at natural sizing
        element.style.transform = 'none';
      }
 
      const canvas = await html2canvas(element, {
        useCORS: true,
        scale: 3, // Ultra-crisp 3x high-definition format (for premium physical prints)
        backgroundColor: null,
        logging: false,
        scrollX: 0,
        scrollY: 0,
        windowWidth: is3D ? profile.editorWidth * 2 : profile.editorWidth,
        windowHeight: profile.editorHeight
      });
      
      if (!is3D) {
        // Restore original transform scale immediately
        element.style.transform = originalTransform;
      }
      
      const cardImgData = canvas.toDataURL('image/png');
 
      const link = document.createElement('a');
      link.download = is3D 
        ? `preciouswishes_${selectedOccasion}_printable_folding_card.png`
        : `preciouswishes_${selectedOccasion}_flat_card.png`;
      link.href = cardImgData;
      link.click();
    } catch (err) {
      if (!is3D) {
        // Safely restore transform even in case of error
        element.style.transform = originalTransform;
      }
      console.error('Failed to snapshot card frame', err);
      setCustomAlert({
        title: 'Snapshot Action Needed',
        message: 'Snapshot creation failed due to sandbox constraints. If downloading doesn\'t trigger, please open the app in a new browser tab and try again.'
      });
    }
  };

   if (isReceiverMode) {
    return (
      <div id="preciouswishes_receiver_app" className="min-h-screen text-[#4b2a33] flex flex-col font-sans selection:bg-pink-100 bg-[#fffdfa] overflow-x-hidden">
        {/* Simple elegant greeting banner */}
        <header className="bg-[#fffdfa]/85 backdrop-blur-md border-b border-pink-100 py-3.5 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-pink-400 to-rose-300 text-white shadow-sm">
              <Heart size={14} fill="currentColor" />
            </div>
            <span className="text-sm font-bold tracking-tight text-pink-950 font-playfair flex items-center gap-1.5 font-bold">
              PreciousWishes Presentation 🎁
            </span>
          </div>

          <button
            onClick={() => {
              // Delete parameters from URL cleanly
              window.history.replaceState(null, '', window.location.pathname);
              setIsReceiverMode(false);
              setCurrentTab('home');
            }}
            className="rounded-full bg-pink-400 hover:bg-pink-500 text-white text-[11px] font-bold px-4 py-2 transition active:scale-95 cursor-pointer shadow-sm"
          >
            Design My Own Greeting Card ✨
          </button>
        </header>

        <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center space-y-6">
          <div className="text-center space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1 bg-pink-100 border border-pink-200 px-3 py-0.5 rounded-full text-[10px] font-bold text-pink-700 animate-pulse">
              📬 You Received a Personalized Greeting Card!
            </span>
            <h1 className="text-2xl font-bold font-playfair text-pink-950">A Precious Gift Waiting For You</h1>
            <p className="text-xs text-pink-850 leading-relaxed font-sans">
              Someone special designed and sent you this custom digital greeting card. Tap the card envelope to reveal the interactive 3D folding wishes and background audio theme!
            </p>
          </div>

          <CardOpeningSimulation design={design} onUpdateDesign={setDesign} readOnly={true} />
        </main>

        <footer className="bg-pink-50 border-t border-pink-100/50 py-5 text-center text-pink-700/80 text-[11px] mt-auto">
          <p>© 2026 PreciousWishes. Share delightful moments with modern elements.</p>
        </footer>

        {/* CUSTOM ALERT WARNING MODAL FOR RECEIVING VIEW */}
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
      </div>
    );
  }

  return (
    <div id="preciouswishes_app_applet" className="min-h-screen text-[#4b2a33] flex flex-col font-sans selection:bg-pink-100 selection:text-pink-950 overflow-x-hidden">
      
      {/* GLOBAL BACKGROUND-SUPPORTED HEADER */}
      <header className="bg-[#fffdfa]/85 backdrop-blur-md border-b border-pink-100 py-3.5 px-4 sm:px-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-tr from-pink-400 to-rose-300 text-white shadow-sm shadow-pink-200">
            <Heart size={18} fill="currentColor" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-pink-950 flex items-center gap-1.5 animate-fadeIn font-playfair animate-pulse">
              PreciousWishes
            </span>
          </div>
        </div>

        {/* Global tab controllers */}
        <nav className="flex items-center gap-1 sm:gap-1.5 justify-center flex-wrap">
          <button
            onClick={() => setCurrentTab('home')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              currentTab === 'home'
                ? 'bg-pink-400 text-white shadow-sm'
                : 'text-pink-850 hover:bg-pink-50'
            }`}
          >
            Home Select
          </button>
          
          <button
            onClick={() => setCurrentTab('studio')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              currentTab === 'studio'
                ? 'bg-pink-400 text-white shadow-sm'
                : 'text-pink-850 hover:bg-pink-50'
            }`}
          >
            Studio Designer
          </button>
        </nav>
      </header>

      {/* CORE WORKSPACE SCREEN */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 pb-20 overflow-x-hidden">
        {currentTab === 'home' && (
          /* HOMEPAGE VIEW: CATEGORY BOARD & PRESET DISCOVERY */
          <div className="space-y-8 animate-fadeIn">
            
            {/* Elegant banner */}
            <div className="relative overflow-hidden rounded-3xl bg-white/75 border border-pink-100 p-8 text-[#4b2a33] text-center md:text-left md:p-12 shadow-sm">
              <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-pink-300/10 blur-3xl -mr-20 -mt-20" />
              <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-orange-200/10 blur-3xl -ml-20 -mb-20" />
              
              <div className="max-w-2xl relative space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100/80 border border-pink-200 px-3.5 py-1 text-xs font-bold text-pink-700 font-sans">
                  <Sparkles size={13} /> Delightful Card Creator
                </span>
                <h1 className="text-3xl font-bold md:text-5xl tracking-tight leading-none font-playfair text-pink-950">
                  Design Beautiful Custom Digital Greeting Cards
                </h1>
                <p className="text-pink-900/90 text-sm md:text-base leading-relaxed font-sans">
                  PreciousWishes provides you with beautiful templates, clean customized typography layers, cute stickers, and custom image layers to create perfect greeting cards. Download them instantly in high resolution!
                </p>
                
                <div className="pt-2">
                  <button
                    onClick={() => handleSelectOccasion('birthday')}
                    className="rounded-full bg-pink-400 hover:bg-pink-500 px-6 py-3 text-xs font-bold text-white hover:scale-105 active:scale-95 transition-all shadow-sm cursor-pointer font-sans"
                  >
                    Start Designing Birthday Cards
                  </button>
                </div>
              </div>
            </div>

            {/* OCCASION TILES GRIDS */}
            <div className="space-y-4 font-sans">
              <div className="flex flex-col gap-1">
                <h2 className="text-lg font-bold text-pink-950 tracking-tight font-playfair">Select Target Card Occasion</h2>
                <p className="text-xs text-pink-800">Pick a theme to custom-initialize your card workspace layout.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {OCCASIONS_LIST.map((occ) => (
                  <button
                    key={occ.id}
                    onClick={() => handleSelectOccasion(occ.id as CardOccasion)}
                    className="group border border-pink-100 rounded-2xl bg-white/70 p-5 flex flex-col items-center justify-center text-center hover:border-pink-300 hover:bg-white hover:shadow-sm transition-all active:scale-95 cursor-pointer relative"
                  >
                    <div className="h-14 w-14 rounded-2xl bg-pink-50 border border-pink-100/50 flex items-center justify-center mb-3.5 p-3">
                      <EmojiImage
                        emoji={occ.icon}
                        className="h-8 w-8 transition-transform group-hover:scale-110 pointer-events-none select-none"
                      />
                    </div>
                    <span className="text-xs font-bold text-pink-950 group-hover:text-pink-600 transition-colors font-playfair">
                      {occ.label}
                    </span>
                    <span className="text-[10px] text-pink-700/70 capitalize mt-0.5">
                      Open layout preset
                    </span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

        {currentTab === 'studio' && (
          /* CARD STUDIO DESIGNER VIEW - Directly focused on workspace canvas */
          <div className="space-y-6 animate-fadeIn">
            
            {/* CANVAS INTERACTIVE FORMAT PICKER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/75 border border-pink-100 rounded-3xl p-5 shadow-xs font-sans">
              <div className="space-y-0.5 text-left">
                <span className="inline-flex items-center gap-1 bg-pink-100/70 border border-pink-200 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-pink-700 font-sans">
                  ⚡ Card Presentational Layout Format
                </span>
                <h3 className="text-base font-bold font-playfair text-pink-950">
                  {canvasOption === 'flat' ? '🎨 Custom Static Card Designer' : '🎁 3D Folding Presentation Previewer'}
                </h3>
                <p className="text-[11px] text-pink-850">
                  {canvasOption === 'flat' 
                    ? 'Drag elements, insert decals, and customize the inner canvas of your physical card.' 
                    : 'Interactive 3D opening animations with music. Generate shared links for digital deliveries!'}
                </p>
              </div>

              {/* Segmented Switch Control */}
              <div className="flex bg-pink-50 p-1 rounded-2xl border border-pink-100 self-start sm:self-auto shadow-inner">
                <button
                  onClick={() => setCanvasOption('flat')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                    canvasOption === 'flat'
                      ? 'bg-gradient-to-tr from-pink-400 to-rose-400 text-white shadow-md font-bold'
                      : 'text-pink-800 hover:text-pink-950 hover:bg-pink-100/40'
                  }`}
                >
                  <Layout size={13} />
                  <span>Flat Canvas Editor</span>
                </button>

                <button
                  onClick={() => {
                    setCanvasOption('3D');
                    setSelectedElementId(null); // Clear selection focus
                  }}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                    canvasOption === '3D'
                      ? 'bg-gradient-to-tr from-pink-400 to-rose-400 text-white shadow-md font-bold'
                      : 'text-pink-800 hover:text-pink-950 hover:bg-pink-100/40'
                  }`}
                >
                  <Sparkles size={13} />
                  <span>3D Openable Preview</span>
                </button>
              </div>
            </div>

            {canvasOption === 'flat' ? (
              <div className="space-y-6">
                {/* Core Workspace editor component */}
                <CardWorkspace
                  design={design}
                  onUpdateDesign={setDesign}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                />

            {/* CARD PROPERTIES TABS PANEL CONTAINER */}
            <div className="rounded-2xl border border-pink-100 bg-white/75 p-5 shadow-sm space-y-4">
              
              {/* Tab Category controllers */}
              <div className="flex border-b border-pink-100 pb-3 flex-wrap gap-1.5">
                <button
                  onClick={() => setStudioTab('background')}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    studioTab === 'background'
                      ? 'bg-pink-100 text-pink-700 border border-pink-200/50 shadow-sm font-bold'
                      : 'text-pink-850 hover:bg-pink-50'
                  }`}
                >
                  <Palette size={14} />
                  <span>Canvas Background</span>
                </button>

                <button
                  onClick={() => setStudioTab('elements')}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    studioTab === 'elements'
                      ? 'bg-pink-100 text-pink-700 border border-pink-200/50 shadow-sm font-bold'
                      : 'text-pink-850 hover:bg-pink-50'
                  }`}
                >
                  <Layout size={14} />
                  <span>Add Elements & Stamps</span>
                </button>
              </div>

              {/* TABS INNER VALUES */}
              <div className="space-y-4 text-xs">
                
                {studioTab === 'background' && (
                  /* Ambient canvas properties styling panel */
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 font-sans">
                             {/* Colors & presets */}
                    <div className="space-y-3">
                      <h4 className="font-bold text-pink-950 font-playfair">Background Base</h4>
                      <div className="flex flex-wrap gap-2">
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
                            className="h-8 w-14 rounded-lg border border-pink-200/50 transition-transform hover:scale-105 active:scale-95 shadow-sm overflow-hidden"
                            style={{ background: pre.value }}
                            title={pre.name}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-2 pt-1 border-t border-pink-100">
                        <span className="text-pink-800 text-[10px]">Customize Solid Color:</span>
                        <input
                          type="color"
                          value={design.backgroundColor}
                          onChange={(e) => setDesign({ ...design, backgroundColor: e.target.value, backgroundGradient: undefined })}
                          className="h-6 w-6 cursor-pointer rounded border border-pink-200 p-0 overflow-hidden bg-transparent"
                        />
                        <span className="font-mono text-[11px] text-pink-900">{design.backgroundColor}</span>
                      </div>
                    </div>

                    {/* Patterns layer overlays */}
                    <div className="space-y-3 border-t md:border-t-0 md:border-l border-pink-100 pl-0 md:pl-6">
                      <h4 className="font-bold text-pink-950 font-playfair">Aesthetic Overlay Patterns</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'none', label: 'Solid Color Only', sample: 'bg-white' },
                          { id: 'dots', label: 'Charcoal Microdots ⬝', sample: 'pattern-dots bg-white' },
                          { id: 'dots-white', label: 'White Magicdots ⬝', sample: 'pattern-dots-white bg-pink-100' },
                          { id: 'stripes', label: 'Atmosphere Stripes //', sample: 'pattern-stripes bg-white' },
                          { id: 'stripes-white', label: 'Elegance Stripes //', sample: 'pattern-stripes-white bg-pink-100' },
                        ].map((pat) => (
                          <button
                            key={pat.id}
                            onClick={() => setDesign({ ...design, backgroundPattern: pat.id })}
                            className={`rounded-xl border p-2.5 flex items-center justify-between text-left transition cursor-pointer text-xs ${
                              design.backgroundPattern === pat.id || (!design.backgroundPattern && pat.id === 'none')
                                ? 'border-pink-300 bg-pink-100/50 font-bold text-pink-950'
                                : 'border-pink-100 bg-white text-pink-800 hover:bg-pink-50'
                            }`}
                          >
                            <span>{pat.label}</span>
                            <div className={`h-4 w-4 rounded border border-pink-100/50 ${pat.sample}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Card proportions ratio selector */}
                    <div className="space-y-3 border-t md:border-t-0 md:border-l border-pink-100 pl-0 md:pl-6">
                      <h4 className="font-bold text-pink-950 font-playfair">Card Proportions (Ratio)</h4>
                      <p className="text-[10px] text-pink-800 leading-relaxed font-sans">
                        Customize standard shape dimensions. Elements will automatically adapt!
                      </p>
                      <div className="space-y-1.5 animate-fadeIn">
                        {Object.values(RATIO_PROFILES).map((prof) => {
                          const isActive = design.aspectRatio === prof.id || (!design.aspectRatio && prof.id === 'landscape');
                          return (
                            <button
                              key={prof.id}
                              onClick={() => setDesign({ ...design, aspectRatio: prof.id })}
                              className={`w-full rounded-xl border p-2 flex items-center gap-2 text-left transition cursor-pointer text-[11px] ${
                                isActive
                                  ? 'border-pink-300 bg-pink-100/50 font-bold text-pink-950 shadow-xs'
                                  : 'border-pink-100 bg-white text-pink-800 hover:bg-pink-50'
                              }`}
                            >
                              <span className="text-sm">{prof.icon}</span>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold truncate text-[11px] leading-tight">{prof.label}</p>
                                <p className="text-[9px] text-pink-600/70 font-mono mt-0.5">{prof.editorWidth} × {prof.editorHeight} px</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Pre-made card presets quick loader */}
                    <div className="space-y-3 lg:border-l border-pink-100 pl-0 lg:pl-6 border-t lg:border-t-0 col-span-1">
                      <h4 className="font-bold text-pink-950 font-playfair">Sweet Theme Presets</h4>
                      <p className="text-[10px] text-pink-800">Overwrite layout with a premade template designed with high harmony.</p>
                      
                      <div className="space-y-1.5">
                        {TEMPLATES_PRESETS[selectedOccasion]?.map((tem, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setPendingTemplate(tem);
                            }}
                            style={{ background: tem.backgroundGradient || tem.backgroundColor }}
                            className="w-full text-left rounded-xl p-3 border border-pink-100 hover:border-pink-200 hover:scale-[1.01] flex justify-between items-center transition-all font-bold text-[11px] cursor-pointer bg-white text-pink-950 shadow-sm"
                          >
                            <span className="text-pink-950 bg-[#fffdfa] shadow-sm px-2.5 py-1 rounded-md border border-pink-100">
                              Preset layout #{idx + 1}
                            </span>
                            <span className="text-pink-600 hover:text-pink-800">Load preset ✨</span>
                          </button>
                        )) || (
                          <p className="text-pink-600 italic">No templates configured for this custom event yet.</p>
                        )}
                      </div>
                    </div>

                  </div>
                )}
                {studioTab === 'elements' && (
                  /* Custom text insertion and stickers grid drawer */
                  <div className="grid gap-6 md:grid-cols-2 font-sans">
                    
                    {/* Add Element operations */}
                    <div className="space-y-4">
                      <h4 className="font-bold text-pink-950 font-playfair">Add Card Elements</h4>
                      
                      <div className="grid grid-cols-2 gap-3.5">
                        <button
                          onClick={handleAddNewText}
                          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-pink-100 bg-[#fffdfa] p-4 hover:border-pink-200 hover:bg-pink-50/50 text-center transition cursor-pointer"
                        >
                          <div className="h-10 w-10 rounded-full bg-pink-50 text-pink-600 border border-pink-100 flex items-center justify-center">
                            <Type size={18} />
                          </div>
                          <div>
                            <span className="font-bold text-pink-950 text-xs block">Insert Text Layer</span>
                            <span className="text-[10px] text-pink-800 font-sans">Position messages freely</span>
                          </div>
                        </button>

                        <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-pink-100 bg-[#fffdfa] p-4 hover:border-pink-200 hover:bg-pink-50/50 text-center transition cursor-pointer">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePictureUpload}
                            className="hidden"
                          />
                          <div className="h-10 w-10 rounded-full bg-pink-50 text-pink-600 border border-pink-100 flex items-center justify-center">
                            <ImageIcon size={18} />
                          </div>
                          <div>
                            <span className="font-bold text-pink-950 text-xs block">Upload Custom Photo</span>
                            <span className="text-[10px] text-pink-800 font-sans">Insert local files</span>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Interactive Stickers gallery */}
                    <div className="space-y-3.5 border-t md:border-t-0 md:border-l border-pink-100 pl-0 md:pl-6">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <h4 className="font-bold text-pink-950 font-playfair">Charming Stamps & Emojis</h4>
                        {/* Selector filter */}
                        <div className="flex gap-1.5 bg-pink-50 border border-pink-100 p-0.5 rounded-lg text-[10px]">
                          {['all', 'birthday', 'wedding', 'congratulations', 'goodluck', 'getwell'].map((cat) => (
                            <button
                              key={cat}
                              onClick={() => setStickerFilter(cat as any)}
                              className={`px-1.5 py-0.5 rounded transition cursor-pointer font-sans ${
                                stickerFilter === cat ? 'bg-pink-400 text-white shadow-sm font-bold' : 'text-pink-805 hover:text-pink-900 hover:bg-pink-100/30'
                              }`}
                            >
                              {cat[0].toUpperCase() + cat.substring(1, 4)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-6 gap-2 bg-[#fffdfa] p-3 rounded-2xl border border-pink-100 max-h-[140px] overflow-y-auto">
                        {STICKERS_GALLERY.filter((st) => stickerFilter === 'all' || st.category === stickerFilter)
                          .map((st) => (
                            <button
                              key={st.id}
                              onClick={() => handleAddSticker(st.emoji)}
                              className="h-10 flex items-center justify-center rounded-xl bg-pink-50/50 border border-pink-100/50 shadow-sm hover:scale-[1.08] hover:bg-pink-100/50 transition active:scale-90 cursor-pointer p-1.5"
                              title={st.label}
                            >
                              <EmojiImage
                                emoji={st.emoji}
                                className="h-7 w-7 pointer-events-none select-none"
                              />
                            </button>
                          ))}
                      </div>
                    </div>

                  </div>
                )}

              </div>

            </div>

            {/* FLAT DESIGN ACTIONS ROW */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 font-sans">
              <button
                onClick={handleResetCard}
                className="w-full sm:w-auto rounded-xl border border-pink-150 bg-pink-50 px-5 py-3 text-xs font-bold text-pink-700 hover:bg-pink-100 transition cursor-pointer text-center"
                title="Reset layout canvas to defaults"
              >
                Reset Canvas
              </button>

              <button
                onClick={() => setCanvasOption('3D')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-pink-50 border border-pink-200 text-pink-850 px-5 py-3 text-xs font-bold hover:bg-pink-100 transition active:scale-95 cursor-pointer text-center shadow-xs"
                title="Convert to 3D folding animated greeting card with audio loops"
              >
                🎬 Preview Openable Card & Audio
              </button>

              <button
                onClick={() => executeCardSnapshot()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-pink-400 text-white px-5 py-3 text-xs font-bold hover:bg-pink-500 transition active:scale-95 cursor-pointer shadow-sm text-center shadow-md font-sans"
                title="Save PNG image file"
              >
                <Download size={13} />
                <span>Download Flat Card (HD Image)</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-fadeIn font-sans">
            {/* 3D INTERACTIVE CARD PRESENTATION BLOCK */}
            <div className="bg-white/80 border border-pink-100 rounded-3xl p-5 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="space-y-1 text-left">
                <span className="inline-flex items-center gap-1 bg-pink-100 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-pink-700">
                  🎁 Interactive 3D Presentation Format
                </span>
                <h3 className="text-base font-bold font-playfair text-pink-950">
                  3D Openable Greeting Card & Soundtrack Loops
                </h3>
                <p className="text-[11px] text-pink-850">
                  Customize standard covers, listen to atmospheric tracks, and check the animations recipient gets to experience!
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setCanvasOption('flat')}
                  className="rounded-xl border border-pink-200/80 bg-white hover:bg-pink-50 text-pink-900 font-bold px-4 py-2.5 text-xs transition duration-150 active:scale-95 cursor-pointer"
                >
                  ← Back to Flat Layout
                </button>

                <button
                  onClick={() => executeCardSnapshot()}
                  className="rounded-xl bg-pink-500 hover:bg-pink-650 text-white font-bold px-4 py-2.5 text-xs transition duration-150 active:scale-95 cursor-pointer shadow-sm flex items-center gap-1.5 border border-pink-600"
                  title="Download side-by-side folding printable card layout"
                >
                  <Download size={12} />
                  <span>Download Folding Card (Print Layout)</span>
                </button>
                
                <button
                  onClick={generateShareableLink}
                  className="rounded-xl bg-gradient-to-tr from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white font-bold px-5 py-2.5 text-xs transition duration-150 active:scale-95 shadow-sm hover:scale-[1.02] cursor-pointer flex items-center gap-1.5"
                >
                  <Send size={12} />
                  <span>Create & Copy Share Link</span>
                </button>
              </div>
            </div>

            <CardOpeningSimulation design={design} onUpdateDesign={setDesign} readOnly={false} />
          </div>
        )}

          </div>
        )}


      </main>

      {/* SHARABLE LINK SUCCESS COPY MODAL */}
      {shareConfig && (
        <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs font-sans">
          <div className="w-full max-w-md rounded-3xl border border-pink-100 bg-white p-6 shadow-2xl animate-fadeIn space-y-4">
            <div className="flex items-center gap-2.5 text-pink-700 font-sans">
              <div className="h-9 w-9 rounded-full bg-pink-100 flex items-center justify-center">
                <Send size={16} />
              </div>
              <div>
                <h3 className="text-base font-bold text-pink-950 font-playfair">Sharable Link Generated!</h3>
                <p className="text-[10px] text-pink-800">Your custom digital card parameters are packed.</p>
              </div>
            </div>

            <p className="text-xs text-pink-850 leading-relaxed font-sans">
              {shareConfig.copied 
                ? "🎉 Share link copied to your Clipboard! You can now paste and send this URL to your recipient by email, chat, or social media message." 
                : "Your unique presentation link has been generated! Copy the address from the container below to share it with your recipient."
              }
            </p>

            <div className="bg-pink-50/50 rounded-2xl p-3 border border-pink-100 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareConfig.url}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="bg-white border border-pink-100 rounded-xl px-3 py-2 text-[10px] font-mono text-pink-950 flex-1 outline-none select-all"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareConfig.url);
                  setShareConfig(prev => prev ? { ...prev, copied: true } : null);
                }}
                className="rounded-xl bg-pink-400 hover:bg-pink-500 text-white font-bold px-3.5 py-2 text-[11px] transition duration-150 whitespace-nowrap cursor-pointer hover:scale-102 active:scale-98"
              >
                {shareConfig.copied ? "Copied! ✓" : "Copy"}
              </button>
            </div>

            <p className="text-[10px] text-pink-700/80 leading-normal italic font-sans">
              💡 Tip: When the recipient opens this link, they will experience a beautiful 3D card opening animation with your custom elements, stickers and chosen background music loop!
            </p>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setShareConfig(null)}
                className="rounded-xl bg-pink-500 hover:bg-pink-600 px-5 py-2 text-xs font-bold text-white transition cursor-pointer shadow-md shadow-pink-500/10"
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
          <div className="w-full max-w-sm rounded-3xl border border-pink-100 bg-white p-6 shadow-2xl animate-fadeIn">
            <h3 className="text-base font-bold text-pink-950 font-playfair mb-2">Reset Design Canvas?</h3>
            <p className="text-xs text-pink-850 leading-relaxed mb-5">
              Are you sure you want to reset the current canvas workspace? This will restore the default template design for this occasion.
            </p>
            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="rounded-xl border border-pink-100 bg-white px-4 py-2 text-xs font-bold text-pink-700 hover:bg-pink-50 transition cursor-pointer"
              >
                Keep Card
              </button>
              <button
                onClick={() => {
                  setShowResetConfirm(false);
                  handleSelectOccasion(selectedOccasion, true); // Reset back to default preset
                }}
                className="rounded-xl bg-pink-500 hover:bg-pink-600 px-4 py-2 text-xs font-bold text-white transition cursor-pointer shadow-md shadow-pink-500/10"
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
          <div className="w-full max-w-sm rounded-3xl border border-pink-100 bg-white p-6 shadow-2xl animate-fadeIn">
            <h3 className="text-base font-bold text-pink-950 font-playfair mb-2">Load Preset Template?</h3>
            <p className="text-xs text-pink-850 leading-relaxed mb-5">
              Loading this preset will overwrite your current card workspace customizations. Do you want to proceed?
            </p>
            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setPendingTemplate(null)}
                className="rounded-xl border border-pink-100 bg-white px-4 py-2 text-xs font-bold text-pink-700 hover:bg-pink-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const templateClone = JSON.parse(JSON.stringify(pendingTemplate)) as CardDesign;
                  const tracksList = OCCASION_MUSIC_MAP[templateClone.occasion];
                  const defaultTrackId = tracksList && tracksList.length > 0 ? tracksList[0].id : 'bday_pop';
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
                className="rounded-xl bg-pink-500 hover:bg-pink-600 px-4 py-2 text-xs font-bold text-white transition cursor-pointer shadow-md shadow-pink-500/10"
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

      {/* HIDDEN PRINTABLE SIDE-BY-SIDE DUAL-PAGE COMPONENT FOR 3D PRINT CARD SNAPSHOTS */}
      <div 
        id="preciouswishes-fold-printable-card" 
        style={{ 
          width: `${profile.editorWidth * 2}px`, 
          height: `${profile.editorHeight}px`, 
          left: '-3000px', 
          top: '-3000px',
          position: 'fixed',
          background: '#ffffff',
          display: 'flex',
          overflow: 'hidden'
        }}
      >
        {/* LEFT PAGE: Front Cover layout */}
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
          {/* Pattern overlay */}
          {design.coverPattern === 'stars' && (
            <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 10%, transparent 11%)', backgroundSize: '24px 24px' }} />
          )}
          {design.coverPattern === 'stripes' && (
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(45deg, white 25%, transparent 25%, transparent 75%, white 75%, white)', backgroundSize: '30px 30px' }} />
          )}

          {/* Corner ornaments styling */}
          <div className="absolute top-6 left-6 w-8 h-8 border-t-4 border-l-4 border-white/30 rounded-tl-sm pointer-events-none" />
          <div className="absolute bottom-6 right-6 w-8 h-8 border-b-4 border-r-4 border-white/30 rounded-br-sm pointer-events-none" />

          {/* Top category label */}
          <div className="flex justify-between items-center relative z-10 w-full font-sans">
            <span className="text-xs font-mono tracking-widest text-[#fffdfa]/80 bg-white/10 px-3.5 py-1 rounded-full capitalize">
              🎉 {design.occasion} Edition
            </span>
            <div className="h-9 w-9 rounded-full bg-white/15 flex items-center justify-center">
              <Sparkles size={16} className="text-amber-100" />
            </div>
          </div>

          {/* Center Cover layout graphic details */}
          <div className="flex-1 flex flex-col items-center justify-center gap-6 text-center py-6 relative z-10 font-sans">
            {design.coverImage ? (
              <div className="h-44 w-36 rounded-2xl border-4 border-white/85 shadow-lg overflow-hidden bg-rose-50/20 rotate-[-2deg]">
                <img src={design.coverImage} alt="Cover layout graphic" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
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
                {design.coverSubtitle || 'For Someone Beautiful ✨'}
              </p>
            </div>
          </div>

          {/* Bottom badge stamp */}
          <div className="flex items-center justify-center relative z-10 w-full font-sans">
            <div className="h-0.5 bg-[#fffdfa]/40 flex-1" />
            <span className="px-4 text-[10px] uppercase font-bold tracking-widest text-white/85 font-sans">Delivered With Love</span>
            <div className="h-0.5 bg-[#fffdfa]/40 flex-1" />
          </div>
        </div>

        {/* MIDDLE SPIN FOLDING dashed marker element */}
        <div 
          style={{
            width: '0px',
            position: 'relative',
            height: '100%',
            zIndex: 30,
            borderLeft: '2px dashed #94a3b8'
          }}
        >
          <div 
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%) rotate(-90deg)',
              background: '#f1f5f9',
              border: '1px solid #cbd5e1',
              color: '#475569',
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '10px',
              fontFamily: 'monospace',
              fontWeight: 'bold',
              whiteSpace: 'nowrap'
            }}
          >
            ✂️ FOLD HERE
          </div>
        </div>

        {/* RIGHT PAGE: Inner Card custom wishes artwork */}
        <div 
          style={{ 
            width: `${profile.editorWidth}px`, 
            height: `${profile.editorHeight}px`, 
            position: 'relative',
            background: design.backgroundColor || '#ffffff',
            backgroundImage: design.backgroundGradient ? design.backgroundGradient : undefined,
            overflow: 'hidden'
          }}
        >
          {/* Pattern overlays */}
          {design.backgroundPattern === 'dots' && <div className="pointer-events-none absolute inset-0 pattern-dots" />}
          {design.backgroundPattern === 'dots-white' && <div className="pointer-events-none absolute inset-0 pattern-dots-white" />}
          {design.backgroundPattern === 'stripes' && <div className="pointer-events-none absolute inset-0 pattern-stripes" />}
          {design.backgroundPattern === 'stripes-white' && <div className="pointer-events-none absolute inset-0 pattern-stripes-white" />}

          {/* Elements lists details */}
          {design.elements.map((el) => {
            const getFontFamilyClass = (val: string) => {
              if (val === 'font-serif' || val === 'playfair') return 'font-serif font-playfair';
              if (val === 'font-mono' || val === 'jetbrains') return 'font-mono';
              return 'font-sans';
            };
            const fontClass = el.type === 'text' ? getFontFamilyClass(el.fontFamily || 'font-sans') : '';
            return (
              <div
                key={el.id}
                style={{
                  position: 'absolute',
                  left: `${el.x}%`,
                  top: `${el.y}%`,
                  zIndex: el.zIndex,
                  transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`,
                }}
              >
                {el.type === 'text' ? (
                  <p
                    style={{
                      fontSize: `${el.fontSize ? el.fontSize * 1.3 : 20}px`,
                      color: el.color || '#334155',
                      textAlign: el.align || 'center',
                    }}
                    className={`${fontClass} leading-snug whitespace-pre-wrap max-w-[340px] ${el.bold ? 'font-bold' : ''} ${el.italic ? 'italic' : ''}`}
                  >
                    {el.text}
                  </p>
                ) : el.type === 'sticker' ? (
                  <div
                    style={{
                      width: `${el.fontSize ? el.fontSize * 1.4 : 60}px`,
                      height: `${el.fontSize ? el.fontSize * 1.4 : 60}px`,
                    }}
                    className="flex items-center justify-center"
                  >
                    <EmojiImage
                      emoji={el.src || '✨'}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                ) : el.type === 'image' ? (
                  <div
                    style={{
                      width: `${el.width ? el.width * 1.3 : 160}px`,
                      height: `${el.height ? el.height * 1.3 : 130}px`,
                      borderRadius: `${el.borderRadius || 0}px`
                    }}
                    className="overflow-hidden border border-pink-100 shadow-md"
                  >
                    <img
                      src={el.src}
                      alt="Local Photo snapshot file"
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* GLOBAL FOOTER */}
      <footer className="bg-pink-50 border-t border-pink-100/50 py-5 text-center text-pink-700/80 text-[11px] mt-auto">
        <p>© 2026 PreciousWishes. Design and deliver beautiful digital greeting cards instantly.</p>
      </footer>

    </div>
  );
}
