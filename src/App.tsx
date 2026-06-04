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
import { OCCASIONS_LIST, PRESET_GRADIENTS, STICKERS_GALLERY, TEMPLATES_PRESETS } from './constants';
import CardWorkspace from './components/CardWorkspace';
import SchedulesLog from './components/SchedulesLog';

export default function App() {
  // Navigation State
  const [currentTab, setCurrentTab] = useState<'home' | 'studio' | 'schedules'>('home');
  
  // Custom design states
  const [selectedOccasion, setSelectedOccasion] = useState<CardOccasion>('birthday');
  const [design, setDesign] = useState<CardDesign>({
    occasion: 'birthday',
    backgroundColor: '#ffffff',
    elements: []
  });
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  // Active editor tab: 'background' | 'elements'
  const [studioTab, setStudioTab] = useState<'background' | 'elements'>('background');

  const [pendingAction, setPendingAction] = useState<{ type: 'download' | 'schedule' } | null>(null);

  // Scheduling Dialog states
  const [isSchedulingOpen, setIsSchedulingOpen] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [cardSnapshotData, setCardSnapshotData] = useState<string>('');
  const [isSubmittingSchedule, setIsSubmittingSchedule] = useState(false);

  // Sticker filter
  const [stickerFilter, setStickerFilter] = useState<'all' | 'birthday' | 'wedding' | 'congratulations' | 'goodluck' | 'getwell'>('all');

  // Load standard preset empty design or default
  const handleSelectOccasion = (occ: CardOccasion, selectDefaultTemplate = true) => {
    setSelectedOccasion(occ);
    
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
        elements: remapElements
      });
    } else {
      // Empty fresh designer canvas state
      setDesign({
        occasion: occ,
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
    }
    
    setSelectedElementId(null);
    setCurrentTab('studio');
    setStudioTab('background');
  };

  // Pre-load default occasion on load
  useEffect(() => {
    // Start with blank birthday or first theme
  }, []);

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
    if (confirm('Reset the canvas workspace? You will lose any current layout customizations.')) {
      handleSelectOccasion(selectedOccasion, false);
    }
  };

  // Direct High Fidelity Capture Flow Without Video Ads
  const executeCardSnapshot = async (actionType: 'download' | 'schedule') => {
    setSelectedElementId(null); // Remove selection handles instantly for clean export
    
    // Process capturing image using html2canvas
    const element = document.getElementById('preciouswishes-print-card');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        useCORS: true,
        scale: 3, // Ultra-crisp scaling
        backgroundColor: null,
        logging: false
      });
      
      const cardImgData = canvas.toDataURL('image/png');

      if (actionType === 'download') {
        const link = document.createElement('a');
        link.download = `preciouswishes_${selectedOccasion}_card.png`;
        link.href = cardImgData;
        link.click();
      } else if (actionType === 'schedule') {
        setCardSnapshotData(cardImgData);
        
        // Auto-populate default fields corresponding to context
        setSubject(`A Special ${selectedOccasion.toUpperCase()} Greeting Card for You! 💌✨`);
        const now = new Date();
        now.setMinutes(now.getMinutes() + 10); // Standard scheduler delay (10 mins in future)
        const localISO = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
        setScheduledTime(localISO);
        
        setIsSchedulingOpen(true);
      }
    } catch (err) {
      console.error('Failed to snapshot card frame', err);
      alert('Snapshot failed. Please check browser canvas permissions.');
    }
  };

  // Confirm Save Schedule to DB
  const handleConfirmScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientEmail || !scheduledTime) return;

    setIsSubmittingSchedule(true);
    try {
      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail,
          senderName: senderName || 'Someone Special',
          senderEmail: senderEmail || 'preciouswishes-no-reply@aistudio-build.app',
          subject,
          scheduledTime: new Date(scheduledTime).toISOString(),
          cardDataUrl: cardSnapshotData,
          cardDesign: design
        })
      });

      if (response.ok) {
        setIsSchedulingOpen(false);
        // Clean scheduling panel variables
        setRecipientEmail('');
        setSenderName('');
        setSenderEmail('');
        setSubject('');
        
        // Redirect to Schedules management board showing list!
        setCurrentTab('schedules');
      } else {
        alert('Internal scheduling failure. Please verify email and date range.');
      }
    } catch (err) {
      console.error(err);
      alert('Network failure occurred when storing scheduled dispatch card.');
    } finally {
      setIsSubmittingSchedule(false);
    }
  };

   return (
    <div id="preciouswishes_app_applet" className="min-h-screen text-[#4b2a33] flex flex-col font-sans selection:bg-pink-100 selection:text-pink-950">
      
      {/* GLOBAL BACKGROUND-SUPPORTED HEADER */}
      <header className="bg-[#fffdfa]/85 backdrop-blur-md border-b border-pink-100 py-3.5 px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-tr from-pink-400 to-rose-300 text-white shadow-sm shadow-pink-200">
            <Heart size={18} fill="currentColor" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-pink-950 flex items-center gap-1.5 animate-fadeIn font-playfair animate-pulse">
              PreciousWishes
            </span>
            <p className="text-[10px] text-pink-850/80 font-medium">Delightfully Simple Digital Card Designer</p>
          </div>
        </div>

        {/* Global tab controllers */}
        <nav className="flex items-center gap-1.5">
          <button
            onClick={() => setCurrentTab('home')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              currentTab === 'home'
                ? 'bg-pink-400 text-white shadow-sm font-bold'
                : 'text-pink-850 hover:bg-pink-50'
            }`}
          >
            Home Select
          </button>
          
          <button
            onClick={() => setCurrentTab('studio')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              currentTab === 'studio'
                ? 'bg-pink-400 text-white shadow-sm font-bold'
                : 'text-pink-850 hover:bg-pink-50'
            }`}
          >
            Studio
          </button>
          
          <button
            onClick={() => setCurrentTab('schedules')}
            className={`relative rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              currentTab === 'schedules'
                ? 'bg-pink-400 text-white shadow-sm font-bold'
                : 'text-pink-850 hover:bg-pink-50'
            }`}
          >
            Schedules & Dispatch
          </button>
        </nav>
      </header>

      {/* CORE WORKSPACE SCREEN */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 pb-20">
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
                  Design & Schedule Lovely Custom Greeting Cards
                </h1>
                <p className="text-pink-900/90 text-sm md:text-base leading-relaxed font-sans">
                  PreciousWishes provides you with beautiful templates, clean customized typography layers, cute stickers, and custom image layers to create perfect greeting cards. Download them instantly or schedule automated email deliveries!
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
                    <div className="h-14 w-14 rounded-2xl bg-pink-50 border border-pink-100/50 flex items-center justify-center text-2xl mb-3.5 transition-transform group-hover:scale-110">
                      <span>{occ.icon}</span>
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
          /* CARD STUDIO DESIGNER VIEW */
          <div className="space-y-6 animate-fadeIn">
            
            {/* Card Editor Navigation & Meta info */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-pink-100 pb-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setCurrentTab('home')}
                  className="rounded-full border border-pink-100 bg-pink-50 p-1.5 text-pink-750 hover:bg-pink-150 transition-all cursor-pointer"
                  title="Return Home"
                >
                  <ChevronLeft size={16} />
                </button>
                <div>
                  <h1 className="text-lg font-bold text-pink-950 flex items-center gap-2 animate-fadeIn font-playfair animate-pulse">
                    Studio Card composition:{' '}
                    <span className="rounded-full bg-pink-100 border border-pink-200 text-xs text-pink-700 px-3 py-0.5 capitalize font-bold">
                      {selectedOccasion}
                    </span>
                  </h1>
                  <p className="text-xs text-pink-850">
                    Arrange texts, drop stickers, change canvas colors & download or schedule card exports.
                  </p>
                </div>
              </div>

              {/* Card Action options */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleResetCard}
                  className="rounded-xl border border-pink-150 bg-pink-50 px-3.5 py-2 text-xs font-bold text-pink-700 hover:bg-pink-100 transition cursor-pointer"
                  title="Reset layout canvas to defaults"
                >
                  Reset Card Canvas
                </button>

                <button
                  onClick={() => executeCardSnapshot('download')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-pink-400 text-white px-4 py-2 text-xs font-bold hover:bg-pink-500 transition active:scale-95 cursor-pointer shadow-sm"
                  title="Save PNG image file"
                >
                  <Download size={13} />
                  <span>Download Card (HD)</span>
                </button>

                <button
                  onClick={() => executeCardSnapshot('schedule')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#fffdfa] border border-pink-200 px-4 py-2 text-xs font-bold text-pink-850 hover:bg-pink-50 transition active:scale-95 cursor-pointer shadow-sm"
                  title="Schedule email dispatch"
                >
                  <Clock size={13} className="text-pink-500" />
                  <span>Schedule Email Dispatch</span>
                </button>
              </div>
            </div>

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
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 font-sans">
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

                    {/* Pre-made card presets quick loader */}
                    <div className="space-y-3 lg:border-l border-pink-100 pl-0 lg:pl-6 border-t lg:border-t-0 col-span-1">
                      <h4 className="font-bold text-pink-950 font-playfair">Sweet Theme Presets</h4>
                      <p className="text-[10px] text-pink-800">Overwrite layout with a premade template designed with high harmony.</p>
                      
                      <div className="space-y-1.5">
                        {TEMPLATES_PRESETS[selectedOccasion]?.map((tem, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              if (confirm('Load this template? It will overwrite current customizations.')) {
                                const template = JSON.parse(JSON.stringify(tem)) as CardDesign;
                                setDesign({
                                  ...template,
                                  elements: template.elements.map(el => ({
                                    ...el, 
                                    id: 'el_' + Math.random().toString(36).substring(2, 9)
                                  }))
                                });
                              }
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
                              className="h-10 text-2xl flex items-center justify-center rounded-xl bg-pink-50/50 border border-pink-100/50 shadow-sm hover:scale-[1.08] hover:bg-pink-100/50 transition active:scale-90 cursor-pointer"
                              title={st.label}
                            >
                              {st.emoji}
                            </button>
                          ))}
                      </div>
                    </div>

                  </div>
                )}

              </div>

            </div>

          </div>
        )}

        {currentTab === 'schedules' && (
          /* SCHEDULING MANAGEMENT SCREEN */
          <div className="animate-fadeIn">
            <SchedulesLog
              onBackToStudio={() => {
                setCurrentTab('studio');
              }}
              senderDefaultEmail={senderEmail}
            />
          </div>
        )}

      </main>

      {/* FULL EMAIL SCHEDULING FORM OVERLAY DIALOG */}
      {isSchedulingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
            
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-amber-400" />
                <span className="text-sm font-bold tracking-tight">Configure Greeting Card Schedule</span>
              </div>
              <button
                onClick={() => setIsSchedulingOpen(false)}
                className="rounded-full bg-slate-800 p-1 text-slate-400 hover:bg-slate-700 hover:text-white transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmScheduleSubmit} className="p-6 space-y-4 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1 uppercase text-slate-400 text-[10px] tracking-wider">
                    Recipient's Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. sarah@family-mail.com"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1 uppercase text-slate-400 text-[10px] tracking-wider">
                    Dispatch Date & Local Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1 uppercase text-slate-400 text-[10px] tracking-wider">
                    Your Name (Sender)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Grandma, Cousin Alex"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1 uppercase text-slate-400 text-[10px] tracking-wider">
                    Sender Email <span className="font-normal capitalize text-slate-450">(optional)</span>
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. alex@friend.com"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1 uppercase text-slate-400 text-[10px] tracking-wider">
                  Email Subject Headline
                </label>
                <input
                  type="text"
                  required
                  placeholder="Subject of the email"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Layout Snapshot confirmation thumbnail */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150 flex gap-3.5 items-center">
                <div className="h-14 w-12 rounded bg-white border border-slate-200 shadow-sm overflow-hidden flex-shrink-0">
                  {cardSnapshotData ? (
                    <img src={cardSnapshotData} alt="Export Snapshot Thumbnail" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">Card</div>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800 text-[11px] leading-tight">Card Snapshot rendering processed...</h4>
                  <p className="text-[10px] text-slate-450 mt-0.5">High-fidelity HD PNG snapshot is bundled, ready to be dispatched as a premium email attachment card.</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-150 pt-5 mt-5">
                <span className="text-[10px] text-slate-400">Powered by the auto-dispatch system.</span>
                
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSchedulingOpen(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmittingSchedule}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-650 px-5 py-2 font-bold text-white hover:bg-indigo-600 transition disabled:opacity-50 active:scale-95 cursor-pointer shadow-md shadow-indigo-600/15"
                  >
                    {isSubmittingSchedule ? (
                      <>
                        <Loader size={12} className="animate-spin" />
                        <span>Scheduling...</span>
                      </>
                    ) : (
                      <>
                        <Send size={12} />
                        <span>Confirm Schedule ✨</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GLOBAL FOOTER */}
      <footer className="bg-pink-50 border-t border-pink-100/50 py-5 text-center text-pink-700/80 text-[11px] mt-auto">
        <p>© 2026 PreciousWishes. Design and deliver beautiful digital greeting cards instantly.</p>
      </footer>

    </div>
  );
}
