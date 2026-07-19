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
import { OCCASIONS_LIST, PRESET_GRADIENTS, STICKERS_GALLERY, TEMPLATES_PRESETS, RATIO_PROFILES } from './constants';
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

        const viewParam = searchParams.get('view');
        if (viewParam === 'flat' || viewParam === '3D') {
          setCanvasOption(viewParam as 'flat' | '3D');
        }
      }
    }
  }, []);

  // Generate URL parameter base64 string, copy to clipboard, and open informational popup
  const generateShareableLink = () => {
    try {
      const serialized = serializeCard(design);
      const shareUrl = `${window.location.origin}${window.location.pathname}?card=${serialized}&view=${canvasOption}`;
      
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
    const defaultTrackId = occ;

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
      <div id="preciouswishes_receiver_app" className="min-h-screen text-[#4b2a33] flex flex-col font-sans selection:bg-amber-100 bg-[#fffdfa] overflow-x-hidden relative">
        
        {/* Minimalist Top Bar for Recipient */}
        <header className="absolute top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-stone-100 py-3 px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 z-40 transition-all">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-stone-900 text-amber-200">
              <Heart size={13} fill="currentColor" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-stone-950 font-serif">
              PreciousWishes
            </span>
            <span className="text-[10px] bg-stone-100 text-stone-600 px-2.5 py-0.5 rounded-full font-medium border border-stone-200/30">
              Received
            </span>
          </div>

          {/* Mode Switch for Recipient */}
          <div className="flex bg-stone-100 p-1 rounded-full border border-stone-200/40">
            <button
              onClick={() => setCanvasOption('flat')}
              className={`rounded-full px-4 py-1 text-[11px] font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                canvasOption === 'flat'
                  ? 'bg-stone-900 text-white shadow-xs font-bold'
                  : 'text-stone-500 hover:text-stone-950'
              }`}
            >
              <Layout size={11} />
              <span>Flat Card View</span>
            </button>
            <button
              onClick={() => setCanvasOption('3D')}
              className={`rounded-full px-4 py-1 text-[11px] font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                canvasOption === '3D'
                  ? 'bg-stone-900 text-white shadow-xs font-bold'
                  : 'text-stone-500 hover:text-stone-950'
              }`}
            >
              <Mail size={11} />
              <span>3D Envelope View</span>
            </button>
          </div>

          <button
            onClick={() => {
              window.history.replaceState(null, '', window.location.pathname);
              setIsReceiverMode(false);
              setCurrentTab('home');
              setCanvasOption('flat');
            }}
            className="rounded-full bg-stone-950 hover:bg-stone-900 text-white text-[11px] font-bold px-4 py-1.5 transition-all shadow-xs active:scale-98 cursor-pointer flex items-center gap-1 border border-stone-850/10"
          >
            <span>Create your own card</span>
            <span className="text-amber-300">✦</span>
          </button>
        </header>

        <main className="flex-1 w-full max-w-4xl mx-auto p-4 pt-24 sm:p-6 sm:pt-24 md:p-8 md:pt-28 flex flex-col items-center justify-center animate-fadeIn">
          {canvasOption === 'flat' ? (
            <div className="w-full max-w-xl space-y-6">
              <CardWorkspace design={design} readOnly={true} />
              
              <div className="text-center pt-4">
                <p className="text-stone-400 text-[10px] tracking-wide uppercase font-mono font-bold">
                  Designed by a loved one
                </p>
                <p className="text-xs text-stone-500 font-light mt-1">
                  Enjoy this elegant visual layout. Tap "3D Envelope View" above to experience it with custom musical soundscapes.
                </p>
              </div>
            </div>
          ) : (
            <CardOpeningSimulation design={design} onUpdateDesign={setDesign} readOnly={true} />
          )}
        </main>

        {/* CUSTOM ALERT WARNING MODAL FOR RECEIVING VIEW */}
        {customAlert && (
          <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl animate-fadeIn">
              <h3 className="text-base font-bold text-stone-900 mb-2 font-serif">{customAlert.title || 'Information'}</h3>
              <p className="text-xs text-stone-600 leading-relaxed mb-5">
                {customAlert.message}
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => setCustomAlert(null)}
                  className="rounded-xl bg-stone-950 hover:bg-stone-900 px-5 py-2 text-xs font-bold text-white transition cursor-pointer"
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
    <div id="preciouswishes_app_applet" className="min-h-screen text-stone-850 flex flex-col font-sans selection:bg-amber-100 selection:text-stone-900 overflow-x-hidden">
      
      {/* GLOBAL BACKGROUND-SUPPORTED HEADER */}
      <header className="bg-white/80 backdrop-blur-md border-b border-stone-100 py-3.5 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-40 transition-all">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-stone-900 text-amber-200">
            <Heart size={13} fill="currentColor" />
          </div>
          <span className="text-sm font-extrabold tracking-tight text-stone-950 font-serif">
            PreciousWishes
          </span>
        </div>

        {/* Global tab controllers */}
        <nav className="flex items-center gap-1.5 bg-stone-100/80 p-1 rounded-full border border-stone-200/40">
          <button
            onClick={() => setCurrentTab('home')}
            className={`rounded-full px-4 py-1 text-[11px] font-medium tracking-wide transition-all cursor-pointer ${
              currentTab === 'home'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            Home
          </button>
          
          <button
            onClick={() => setCurrentTab('studio')}
            className={`rounded-full px-4 py-1 text-[11px] font-medium tracking-wide transition-all cursor-pointer ${
              currentTab === 'studio'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            Studio
          </button>
        </nav>
      </header>

      {/* CORE WORKSPACE SCREEN */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 md:p-6 pb-20 overflow-x-hidden">
        {currentTab === 'home' && (
          /* HOMEPAGE VIEW: CATEGORY BOARD & PRESET DISCOVERY */
          <div className="space-y-8 animate-fadeIn">
            
            {/* Minimalist Hero Section */}
            <div className="text-center py-16 sm:py-24 max-w-3xl mx-auto space-y-5 animate-fadeIn">
              <h1 className="text-4xl sm:text-6xl font-light tracking-tight text-stone-900 font-sans leading-[1.1]">
                PreciousWishes
              </h1>
              <p className="text-lg sm:text-xl font-light tracking-tight text-stone-500 max-w-2xl mx-auto leading-relaxed">
                Beautiful digital greeting cards, designed with pure simplicity.
              </p>
              <p className="text-stone-400 text-[11px] tracking-wide leading-relaxed max-w-md mx-auto font-sans">
                Compose fine-crafted layouts using elegant typographies and delicate stamps, then deliver them inside an immersive, musical 3D folding envelope.
              </p>
              
              <div className="pt-4 flex items-center justify-center gap-3">
                <button
                  onClick={() => handleSelectOccasion('custom')}
                  className="rounded-full bg-stone-950 hover:bg-stone-900 px-6 py-2.5 text-xs font-semibold text-white transition-all shadow-xs active:scale-98 cursor-pointer tracking-wide"
                >
                  Create Custom Card
                </button>
                <button
                  onClick={() => {
                    const el = document.getElementById('occasions-grid-heading');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-full bg-stone-100 hover:bg-stone-200/80 px-6 py-2.5 text-xs font-semibold text-stone-750 transition-all active:scale-98 cursor-pointer tracking-wide border border-stone-200/40"
                >
                  Browse Templates
                </button>
              </div>
            </div>

            {/* OCCASION TILES GRIDS */}
            <div className="space-y-6 font-sans">
              <div id="occasions-grid-heading" className="text-center space-y-1 pt-4">
                <h2 className="text-[10px] uppercase tracking-widest font-extrabold text-stone-400 font-mono">1. Select a Design</h2>
                <p className="text-xs text-stone-500 font-light">Choose an elegant pre-arranged theme to initialize your card canvas</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                {OCCASIONS_LIST.map((occ) => (
                  <button
                    key={occ.id}
                    onClick={() => handleSelectOccasion(occ.id as CardOccasion)}
                    className="group relative border border-stone-100 rounded-2xl bg-stone-50/50 p-6 flex flex-col items-center justify-between text-center transition-all duration-300 hover:bg-white hover:border-stone-200/80 hover:shadow-[0_4px_20px_rgba(0,0,0,0.02)] cursor-pointer active:scale-98 select-none overflow-hidden"
                  >
                    <div className="w-full flex flex-col items-center relative z-10">
                      {/* Stamp Icon */}
                      <div className="mb-3.5 h-11 w-11 rounded-xl bg-white border border-stone-150 flex items-center justify-center p-2.5 transition-all duration-300 group-hover:scale-105">
                        <EmojiImage
                          emoji={occ.icon}
                          className="h-6 w-6 pointer-events-none select-none"
                        />
                      </div>

                      {/* Header label */}
                      <span className="text-xs font-semibold text-stone-850 group-hover:text-stone-950 transition-colors duration-200">
                        {occ.label}
                      </span>

                      {/* Micro descriptor per theme */}
                      <span className="text-[10px] text-stone-400 mt-1 block font-sans truncate w-full max-w-[120px] font-light">
                        {occ.id === 'birthday' && 'Joyous annual wishes'}
                        {occ.id === 'christmas' && 'Cozy holiday cheer'}
                        {occ.id === 'wedding' && 'Love & union cards'}
                        {occ.id === 'goodluck' && 'Luck & gold goals'}
                        {occ.id === 'congratulations' && 'Sensational triumphs'}
                        {occ.id === 'getwell' && 'Restful body recovery'}
                        {occ.id === 'anniversary' && 'Romance anniversary'}
                        {occ.id === 'thankyou' && 'Warm gratitude note'}
                        {occ.id === 'graduation' && 'Class of 2026 paths'}
                        {occ.id === 'apology' && 'Heartfelt forgiveness'}
                        {occ.id === 'custom' && 'Blank canvas design'}
                      </span>
                    </div>

                    <div className="mt-4 text-[9px] font-bold text-stone-300 group-hover:text-stone-600 transition-colors duration-300 flex items-center gap-1">
                      <span>Select</span>
                      <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* HOW TO USE SECTION */}
            <div className="pt-12 border-t border-stone-100 font-sans">
              <div className="max-w-3xl mx-auto text-center space-y-1 mb-8">
                <h2 className="text-[10px] uppercase tracking-widest font-extrabold text-stone-400 font-mono">2. How it works</h2>
                <p className="text-xs text-stone-500 font-light">Three basic stages to beautiful custom messaging</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="border border-stone-100 bg-stone-50/20 rounded-2xl p-6.5 text-center space-y-2.5 transition-all">
                  <div className="w-8 h-8 rounded-full bg-stone-50 border border-stone-150 flex items-center justify-center text-[10px] font-mono font-bold text-stone-600 mx-auto">
                    01
                  </div>
                  <h3 className="text-xs font-semibold text-stone-850 uppercase tracking-wider">Choose Layout</h3>
                  <p className="text-[10.5px] text-stone-400 leading-relaxed font-light">
                    Pick from preset templates including Apology, Birthday, or begin with a clean blank Custom canvas.
                  </p>
                </div>

                <div className="border border-stone-100 bg-stone-50/20 rounded-2xl p-6.5 text-center space-y-2.5 transition-all">
                  <div className="w-8 h-8 rounded-full bg-stone-50 border border-stone-150 flex items-center justify-center text-[10px] font-mono font-bold text-stone-600 mx-auto">
                    02
                  </div>
                  <h3 className="text-xs font-semibold text-stone-850 uppercase tracking-wider">Style Canvas</h3>
                  <p className="text-[10.5px] text-stone-400 leading-relaxed font-light">
                    Move layers around freely, fine-tune font typographies, choose color values, and pin customized stamps.
                  </p>
                </div>

                <div className="border border-stone-100 bg-stone-50/20 rounded-2xl p-6.5 text-center space-y-2.5 transition-all">
                  <div className="w-8 h-8 rounded-full bg-stone-50 border border-stone-150 flex items-center justify-center text-[10px] font-mono font-bold text-stone-600 mx-auto">
                    03
                  </div>
                  <h3 className="text-xs font-semibold text-stone-850 uppercase tracking-wider">Share Envelope</h3>
                  <p className="text-[10.5px] text-stone-400 leading-relaxed font-light">
                    Copy the custom delivery link to send. Recipients will open a delightful physical-style 3D-folding envelope.
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

        {currentTab === 'studio' && (
          /* CARD STUDIO DESIGNER VIEW - Directly focused on workspace canvas */
          <div className="space-y-6 animate-fadeIn">
            
            {/* Elegant Back Button */}
            <div className="flex items-center justify-start">
              <button
                onClick={() => {
                  setCurrentTab('home');
                  setCanvasOption('flat');
                }}
                className="group inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-stone-700 hover:text-stone-900 hover:border-stone-300 transition duration-150 shadow-xs cursor-pointer active:scale-95"
                title="Return to themes gallery homepage"
              >
                <ChevronLeft size={15} className="text-stone-500 transition-transform group-hover:-translate-x-0.5" />
                <span>Back to Home</span>
              </button>
            </div>

            {/* CANVAS INTERACTIVE FORMAT PICKER */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-stone-200/60 rounded-3xl p-6 shadow-xs font-sans transition-all">
              <div className="space-y-1 text-left">
                <h3 className="text-sm font-bold uppercase tracking-wider text-stone-900 font-mono">
                  {canvasOption === 'flat' ? '🎨 Editor' : '🎁 3D Preview'}
                </h3>
                <p className="text-[11px] text-stone-500 max-w-md">
                  {canvasOption === 'flat' 
                    ? 'Drag elements, insert lovely stamps, and arrange layouts freely on the inner canvas area.' 
                    : 'Experience folding page animations with synthesized chimes and copy delivery links.'}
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
                  <span>Editor</span>
                </button>

                <button
                  onClick={() => {
                    setCanvasOption('3D');
                    setSelectedElementId(null); // Clear selection focus
                  }}
                  className={`px-4.5 py-1.5 text-[11px] font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                    canvasOption === '3D'
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'text-stone-500 hover:text-stone-900'
                  }`}
                >
                  <Mail size={11} />
                  <span>3D</span>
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
            <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
              
              {/* Tab Category controllers */}
              <div className="flex border-b border-stone-100 pb-3 flex-wrap gap-1.5">
                <button
                  onClick={() => setStudioTab('background')}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    studioTab === 'background'
                      ? 'bg-stone-900 text-white font-mono uppercase text-[9px] tracking-wider'
                      : 'text-stone-500 hover:text-stone-900 font-mono uppercase text-[9px] tracking-wider'
                  }`}
                >
                  <Palette size={12} />
                  <span>Canvas Background</span>
                </button>

                <button
                  onClick={() => setStudioTab('elements')}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    studioTab === 'elements'
                      ? 'bg-stone-900 text-white font-mono uppercase text-[9px] tracking-wider'
                      : 'text-stone-500 hover:text-stone-900 font-mono uppercase text-[9px] tracking-wider'
                  }`}
                >
                  <Layout size={12} />
                  <span>Add Elements & Stamps</span>
                </button>
              </div>

              {/* TABS INNER VALUES */}
              <div className="space-y-4 text-xs">
                
                {studioTab === 'background' && (
                  /* Ambient canvas properties styling panel */
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 font-sans text-stone-800">
                             {/* Colors & presets */}
                    <div className="space-y-3">
                      <h4 className="font-bold text-stone-900 font-serif">Background Base</h4>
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
                            className="h-8 w-14 rounded-lg border border-stone-200 transition-transform hover:scale-105 active:scale-95 shadow-xs overflow-hidden"
                            style={{ background: pre.value }}
                            title={pre.name}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-2 pt-1 border-t border-stone-250">
                        <span className="text-stone-500 text-[10px]">Solid Hex:</span>
                        <input
                          type="color"
                          value={design.backgroundColor}
                          onChange={(e) => setDesign({ ...design, backgroundColor: e.target.value, backgroundGradient: undefined })}
                          className="h-6 w-6 cursor-pointer rounded border border-stone-255 p-0 overflow-hidden bg-transparent"
                        />
                        <span className="font-mono text-[11px] text-stone-900">{design.backgroundColor}</span>
                      </div>
                    </div>

                    {/* Patterns layer overlays */}
                    <div className="space-y-3 border-t md:border-t-0 md:border-l border-stone-200 pl-0 md:pl-6">
                      <h4 className="font-bold text-stone-900 font-serif">Aesthetic Overlay Patterns</h4>
                      <div className="grid grid-cols-2 gap-2">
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
                            className={`rounded-xl border p-2.5 flex items-center justify-between text-left transition cursor-pointer text-xs ${
                              design.backgroundPattern === pat.id || (!design.backgroundPattern && pat.id === 'none')
                                ? 'border-stone-900 bg-stone-100/30 font-bold text-stone-950 shadow-sm'
                                : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                            }`}
                          >
                            <span>{pat.label}</span>
                            <div className={`h-4 w-4 rounded border border-stone-200/60 ${pat.sample}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Card proportions ratio selector */}
                    <div className="space-y-3 border-t md:border-t-0 md:border-l border-stone-200 pl-0 md:pl-6">
                      <h4 className="font-bold text-stone-900 font-serif">Card Proportions (Ratio)</h4>
                      <p className="text-[10px] text-stone-550 leading-relaxed font-sans">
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
                                  ? 'border-stone-900 bg-[#fff9f0] font-bold text-[#92400e] shadow-xs'
                                  : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                              }`}
                            >
                              <span className="text-sm">{prof.icon}</span>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold truncate text-[11px] leading-tight">{prof.label}</p>
                                <p className="text-[9px] text-amber-700/80 font-mono mt-0.5">{prof.editorWidth} × {prof.editorHeight} px</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Pre-made card presets quick loader */}
                    <div className="space-y-3 lg:border-l border-stone-200 pl-0 lg:pl-6 border-t lg:border-t-0 col-span-1">
                      <h4 className="font-bold text-stone-900 font-serif">Layout Theme Presets</h4>
                      <p className="text-[10px] text-stone-550">Overwrite layout with a premade template designed with high harmony.</p>
                      
                      <div className="space-y-1.5">
                        {TEMPLATES_PRESETS[selectedOccasion]?.map((tem, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setPendingTemplate(tem);
                            }}
                            style={{ background: tem.backgroundGradient || tem.backgroundColor }}
                            className="w-full text-left rounded-xl p-3 border border-stone-200 hover:border-amber-400 hover:scale-[1.01] flex justify-between items-center transition-all font-bold text-xs bg-[#fffdfa] text-stone-900 shadow-sm cursor-pointer"
                          >
                            <span className="text-stone-900 bg-stone-50 shadow-xs px-2.5 py-1 rounded-md border border-stone-250">
                              Preset layout #{idx + 1}
                            </span>
                            <span className="text-amber-700 hover:text-amber-800 font-mono text-[10px] uppercase">Load preset</span>
                          </button>
                        )) || (
                          <p className="text-stone-400 italic">No templates configured for this custom event yet.</p>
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
                      <h4 className="font-bold text-stone-900 font-serif">Add Card Elements</h4>
                      
                      <div className="grid grid-cols-2 gap-3.5">
                        <button
                          onClick={handleAddNewText}
                          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white p-4 hover:border-amber-400 hover:bg-amber-50/10 text-center transition cursor-pointer shadow-xs"
                        >
                          <div className="h-10 w-10 rounded-full bg-amber-50 text-amber-700 border border-stone-200 flex items-center justify-center">
                            <Type size={16} />
                          </div>
                          <div>
                            <span className="font-bold text-stone-900 text-xs block">Insert Text Layer</span>
                            <span className="text-[10px] text-stone-500 font-sans">Position messages freely</span>
                          </div>
                        </button>

                        <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white p-4 hover:border-amber-400 hover:bg-amber-50/10 text-center transition cursor-pointer shadow-xs">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePictureUpload}
                            className="hidden"
                          />
                          <div className="h-10 w-10 rounded-full bg-amber-50 text-amber-700 border border-stone-200 flex items-center justify-center">
                            <ImageIcon size={16} />
                          </div>
                          <div>
                            <span className="font-bold text-stone-900 text-xs block">Upload Custom Photo</span>
                            <span className="text-[10px] text-stone-500 font-sans">Insert local files</span>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Interactive Stickers gallery */}
                    <div className="space-y-3.5 border-t md:border-t-0 md:border-l border-stone-200 pl-0 md:pl-6">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <h4 className="font-bold text-stone-900 font-serif">Charming Stamps & Emojis</h4>
                        {/* Selector filter */}
                        <div className="flex gap-1.5 bg-[#fffbf6] border border-stone-200 p-0.5 rounded-lg text-[10px]">
                          {['all', 'birthday', 'wedding', 'congratulations', 'goodluck', 'getwell'].map((cat) => (
                            <button
                              key={cat}
                              onClick={() => setStickerFilter(cat as any)}
                              className={`px-1.5 py-0.5 rounded transition cursor-pointer font-sans uppercase text-[9px] tracking-wide ${
                                stickerFilter === cat 
                                  ? 'bg-stone-900 text-white shadow-sm font-bold' 
                                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/50'
                              }`}
                            >
                              {cat[0].toUpperCase() + cat.substring(1, 4)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-6 gap-2 bg-white p-3 rounded-2xl border border-stone-200 max-h-[140px] overflow-y-auto">
                        {STICKERS_GALLERY.filter((st) => stickerFilter === 'all' || st.category === stickerFilter)
                          .map((st) => (
                            <button
                              key={st.id}
                              onClick={() => handleAddSticker(st.emoji)}
                              className="h-10 flex items-center justify-center rounded-xl bg-amber-50/10 border border-stone-200/50 shadow-xs hover:scale-[1.08] hover:bg-amber-50/20 hover:border-amber-300 transition active:scale-90 cursor-pointer p-1.5"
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
            <div className="pt-6 font-sans border-t border-stone-200/50 mt-6 space-y-4">
              {/* Reset button - above, easily identifiable */}
              <div className="flex justify-center">
                <button
                  onClick={handleResetCard}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 font-extrabold text-xs transition duration-150 cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                  title="Reset layout canvas to defaults"
                >
                  <Trash2 size={13} className="text-rose-600" />
                  <span>Reset Canvas Editor</span>
                </button>
              </div>

              {/* Layout controllers and Download buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => setCanvasOption('flat')}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-3 text-xs font-bold transition active:scale-95 cursor-pointer text-center border ${
                    canvasOption === 'flat'
                      ? 'bg-stone-950 text-white border-transparent shadow-sm'
                      : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                  title="Switch to Flat Canvas Editor view"
                >
                  <Layout size={13} />
                  <span>Flat Canvas Editor</span>
                </button>

                <button
                  onClick={() => {
                    setCanvasOption('3D');
                    setSelectedElementId(null);
                  }}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-3 text-xs font-bold transition active:scale-95 cursor-pointer text-center border ${
                    canvasOption === '3D'
                      ? 'bg-stone-950 text-white border-transparent shadow-sm'
                      : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                  title="Switch to 3D mode"
                >
                  <Mail size={13} />
                  <span>3D</span>
                </button>

                <button
                  onClick={() => executeCardSnapshot()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-800 px-5 py-3 text-xs font-bold transition active:scale-95 cursor-pointer shadow-xs text-center border border-stone-200"
                  title="Save PNG image file"
                >
                  <Download size={13} />
                  <span>Download (HD Image)</span>
                </button>

                <button
                  onClick={() => generateShareableLink()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-900 text-white px-5 py-3 text-xs font-bold hover:bg-stone-850 transition active:scale-95 cursor-pointer shadow-sm text-center font-sans tracking-wide uppercase text-[10px]"
                  title="Generate custom sharable link for this flat layout"
                >
                  <Send size={13} />
                  <span>Create & Copy Share Link</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-fadeIn font-sans">
            {/* 3D INTERACTIVE CARD PRESENTATION BLOCK */}
            <div className="bg-white border border-stone-200/60 rounded-3xl p-6 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4 transition-all">
              <div className="space-y-1 text-left">
                <h3 className="text-base font-extrabold font-serif text-stone-900">
                  🎁 3D
                </h3>
                <p className="text-[11px] text-stone-605 leading-relaxed">
                  Experience folding animations with atmospheric music. Copy personalized links to send to your lucky recipient!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full xl:w-auto">
                <button
                  onClick={() => setCanvasOption('flat')}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition active:scale-95 cursor-pointer text-center border ${
                    canvasOption === 'flat'
                      ? 'bg-stone-950 text-white border-transparent shadow-sm'
                      : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                  title="Switch back to Flat Canvas Editor"
                >
                  <Layout size={13} />
                  <span>Flat Canvas Editor</span>
                </button>

                <button
                  onClick={() => {
                    setCanvasOption('3D');
                    setSelectedElementId(null);
                  }}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition active:scale-95 cursor-pointer text-center border ${
                    canvasOption === '3D'
                      ? 'bg-stone-950 text-white border-transparent shadow-sm'
                      : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                  title="3D mode"
                >
                  <Mail size={13} />
                  <span>3D</span>
                </button>
                
                <button
                  onClick={generateShareableLink}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-900 text-white px-5 py-2.5 text-xs font-bold transition active:scale-95 shadow-sm hover:scale-[1.01] cursor-pointer font-mono uppercase text-[10px] tracking-wider"
                  title="Generate custom sharable links"
                >
                  <Send size={12} />
                  <span>Create & Copy Share Link</span>
                </button>
              </div>
            </div>

            <CardOpeningSimulation design={design} onUpdateDesign={setDesign} readOnly={false} />

            {/* Bottom Back to Flat Canvas Button */}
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
                <h3 className="text-base font-bold text-stone-900 font-serif">Sharable Link Generated!</h3>
                <p className="text-[9px] font-mono uppercase tracking-wider text-stone-450">Digital card package is ready.</p>
              </div>
            </div>

            <p className="text-xs text-stone-605 leading-relaxed font-sans">
              {shareConfig.copied 
                ? "🎉 Share link copied to your Clipboard! You can now paste and send this URL to your recipient by email, chat, or social media message." 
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
                  handleSelectOccasion(selectedOccasion, true); // Reset back to default preset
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
              <Heart size={16} className="text-rose-100 animate-pulse" />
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
                {design.coverSubtitle || 'For Someone Beautiful'}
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
                      emoji={el.src || '💝'}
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
                    className="overflow-hidden border border-stone-200 shadow-md"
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
      <footer className="bg-stone-50 border-t border-stone-200/60 py-6 text-center text-stone-500 text-[10px] font-mono tracking-wider mt-auto">
        <p>© 2026 PreciousWishes. Design and deliver beautiful digital greeting cards instantly.</p>
      </footer>

    </div>
  );
}
