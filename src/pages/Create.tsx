import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Type,
  Image as ImageIcon,
  Download,
  ChevronLeft,
  Sliders,
  Palette,
  Plus,
  Trash2,
  Send,
  Check,
  Music,
  ArrowRight,
  Search,
  Sparkles,
  Camera,
  Upload,
  ChevronDown
} from 'lucide-react';
import { CardDesign, CardElement, CardOccasion } from '../types';
import { 
  OCCASIONS_LIST, 
  QUICK_BUILD_TEMPLATES, 
  FONTS_LIST, 
  PRESET_GRADIENTS, 
  PRESET_BACKGROUND_IMAGES,
  STOCK_PHOTOS_GALLERY,
  StockPhoto,
  STICKERS_GALLERY, 
  RATIO_PROFILES, 
  QuickTemplate 
} from '../constants';
import { MELODIES } from '../utils/audioSynth';
import CardWorkspace from '../components/CardWorkspace';
import CardOpeningSimulation from '../components/CardOpeningSimulation';
import { serializeCard, compressImageBase64, safeHtml2Canvas } from '../utils';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { db, doc, setDoc } from '../lib/firebase';

export default function Create() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Mode: 'quick' or 'customize'
  const initialMode = searchParams.get('mode') === 'customize' ? 'customize' : 'quick';
  const [mode, setMode] = useState<'quick' | 'customize'>(initialMode);

  // Quick build filter & search
  const [quickOccasionFilter, setQuickOccasionFilter] = useState<string>('all');
  const [templateSearchQuery, setTemplateSearchQuery] = useState<string>('');
  const [visibleTemplateCount, setVisibleTemplateCount] = useState<number>(6);

  // Preview Mode: 'flat' or '3D'
  const [canvasOption, setCanvasOption] = useState<'flat' | '3D'>('flat');

  // Studio Active Tab
  const [activeStudioTab, setActiveStudioTab] = useState<'messages' | 'style' | 'photos' | 'decorations' | 'music' | 'ratio'>('messages');

  // Stock Photos Search & Filter
  const [stockSearchQuery, setStockSearchQuery] = useState<string>('');
  const [stockCategoryFilter, setStockCategoryFilter] = useState<string>('all');

  // Sharing & Alert States
  const [shareConfig, setShareConfig] = useState<{ url: string; copied: boolean } | null>(null);
  const [customAlert, setCustomAlert] = useState<{ title?: string; message: string } | null>(null);

  // Active Design State
  const [design, setDesign] = useState<CardDesign>({
    occasion: 'birthday',
    backgroundColor: '#fffdfa',
    backgroundGradient: 'linear-gradient(135deg, #fffdfa, #f5efe6)',
    aspectRatio: 'landscape',
    musicTrack: 'birthday',
    elements: [
      {
        id: 'init_title',
        type: 'text',
        x: 50,
        y: 28,
        rotation: 0,
        zIndex: 1,
        text: 'HAPPY BIRTHDAY',
        fontFamily: 'font-serif',
        fontSize: 32,
        color: '#1c1917',
        align: 'center',
        bold: true
      },
      {
        id: 'init_msg',
        type: 'text',
        x: 50,
        y: 68,
        rotation: 0,
        zIndex: 2,
        text: 'Wishing you a joyful day filled with laughter, warm smiles, and endless happiness!',
        fontFamily: 'font-sans',
        fontSize: 16,
        color: '#44403c',
        align: 'center'
      },
      {
        id: 'init_sticker',
        type: 'sticker',
        x: 50,
        y: 48,
        rotation: 0,
        zIndex: 3,
        src: '🎂',
        fontSize: 48
      }
    ]
  });

  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  // SEO Setup
  useDocumentMetadata({
    title: "Wish Card Maker & E-Card Studio",
    description: "Create customized e cards and wish cards online with music and instant share links.",
    keywords: "e cards, wish cards, ecard maker, birthday wish cards, custom greeting card maker",
  });

  // Handle URL params
  useEffect(() => {
    const templateId = searchParams.get('template');
    const occasionParam = searchParams.get('occasion');

    if (templateId) {
      const match = QUICK_BUILD_TEMPLATES.find(t => t.id === templateId);
      if (match) {
        setDesign(JSON.parse(JSON.stringify(match.design)));
        setMode('customize');
        return;
      }
    }

    if (occasionParam) {
      const templatesForOccasion = QUICK_BUILD_TEMPLATES.filter(t => t.occasion === occasionParam);
      if (templatesForOccasion.length > 0) {
        setDesign(JSON.parse(JSON.stringify(templatesForOccasion[0].design)));
      } else {
        setDesign(prev => ({ ...prev, occasion: occasionParam as CardOccasion }));
      }
      setMode('customize');
    }
  }, [searchParams]);

  // Quick build template list filtered by occasion and search query
  const filteredTemplates = QUICK_BUILD_TEMPLATES.filter((tpl) => {
    const matchesOccasion = quickOccasionFilter === 'all' || tpl.occasion === quickOccasionFilter;
    if (!templateSearchQuery.trim()) return matchesOccasion;

    const rawQuery = templateSearchQuery.toLowerCase().trim();
    const stopwords = ['a', 'an', 'the', 'for', 'to', 'my', 'our', 'is', 'and'];
    const tokens = rawQuery.split(/\s+/).filter(w => !stopwords.includes(w));
    const effectiveTokens = tokens.length > 0 ? tokens : [rawQuery];

    const searchableText = `${tpl.title} ${tpl.tag} ${tpl.description} ${tpl.occasion} ${(tpl.keywords || []).join(' ')}`.toLowerCase();
    const matchesSearch = effectiveTokens.every(token => searchableText.includes(token));

    return matchesOccasion && matchesSearch;
  });

  const displayedTemplates = filteredTemplates.slice(0, visibleTemplateCount);

  const handleAddNewText = () => {
    const textId = 'txt_' + Math.random().toString(36).substring(2, 9);
    const newText: CardElement = {
      id: textId,
      type: 'text',
      x: 50,
      y: 50,
      rotation: 0,
      zIndex: design.elements.length + 1,
      text: 'Write personal wish message...',
      fontFamily: 'font-sans',
      fontSize: 18,
      color: '#1c1917',
      align: 'center'
    };
    setDesign({ ...design, elements: [...design.elements, newText] });
    setSelectedElementId(textId);
  };

  const handleAddSticker = (emoji: string) => {
    const stkId = 'stk_' + Math.random().toString(36).substring(2, 9);
    const newSticker: CardElement = {
      id: stkId,
      type: 'sticker',
      x: 50 + (Math.random() * 16 - 8),
      y: 50 + (Math.random() * 16 - 8),
      rotation: Math.random() * 20 - 10,
      zIndex: design.elements.length + 1,
      src: emoji,
      fontSize: 44
    };
    setDesign({ ...design, elements: [...design.elements, newSticker] });
    setSelectedElementId(stkId);
  };

  const handlePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const rawDataUrl = event.target?.result as string;
      if (!rawDataUrl) return;
      const compressed = await compressImageBase64(rawDataUrl, 220);
      const imgId = 'img_' + Math.random().toString(36).substring(2, 9);
      const newImg: CardElement = {
        id: imgId,
        type: 'image',
        x: 50,
        y: 50,
        rotation: 0,
        zIndex: design.elements.length + 1,
        src: compressed,
        width: 120,
        height: 100,
        borderRadius: 8
      };
      setDesign({ ...design, elements: [...design.elements, newImg] });
      setSelectedElementId(imgId);
      e.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  const generateShareableLink = async () => {
    const cardId = 'c_' + Math.random().toString(36).substring(2, 8) + Date.now().toString(36);

    // 1. Save directly to Firebase Firestore collection shared_cards
    try {
      await setDoc(doc(db, 'shared_cards', cardId), {
        id: cardId,
        design,
        createdAt: new Date().toISOString()
      });
      const shortUrl = `${window.location.origin}/?c=${cardId}`;
      await navigator.clipboard.writeText(shortUrl);
      setShareConfig({ url: shortUrl, copied: true });
      return;
    } catch (fbErr) {
      console.warn('Firebase direct save warning, trying API fallback:', fbErr);
    }

    // 2. Try API fallback
    try {
      const response = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ design })
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.id) {
          const shortUrl = `${window.location.origin}/?c=${data.id}`;
          await navigator.clipboard.writeText(shortUrl);
          setShareConfig({ url: shortUrl, copied: true });
          return;
        }
      }
    } catch {
      // Fallback
    }

    const serialized = serializeCard(design);
    const fallbackUrl = `${window.location.origin}/create#card=${serialized}`;
    try {
      await navigator.clipboard.writeText(fallbackUrl);
      setShareConfig({ url: fallbackUrl, copied: true });
    } catch {
      setShareConfig({ url: fallbackUrl, copied: false });
    }
  };

  const executeDownloadImage = async () => {
    setSelectedElementId(null);
    const targetId = canvasOption === '3D' ? 'preciouswishes-fold-printable-card' : 'preciouswishes-flat-printable-card';
    const element = document.getElementById(targetId);
    if (!element) return;

    await new Promise(r => setTimeout(r, 120));

    try {
      const currentRatio = design.aspectRatio || 'landscape';
      const profile = RATIO_PROFILES[currentRatio] || RATIO_PROFILES.landscape;
      const canvas = await safeHtml2Canvas(element, {
        useCORS: true,
        scale: 2.0,
        backgroundColor: '#ffffff',
        width: canvasOption === '3D' ? profile.editorWidth * 2 : profile.editorWidth,
        height: profile.editorHeight
      });
      const dataUrl = canvas.toDataURL('image/png');

      const a = document.createElement('a');
      a.download = `preciouswishes_card.png`;
      a.href = dataUrl;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      setCustomAlert({ message: 'Download ready! Right-click or long-press the image preview below to save.' });
    }
  };

  return (
    <div className="min-h-screen text-stone-900 flex flex-col font-sans select-none overflow-x-hidden bg-paper-texture">
      
      {/* HEADER BAR */}
      <div className="bg-white border-b border-stone-200 py-4 px-4 sm:px-6 shadow-2xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 transition cursor-pointer"
          >
            <ChevronLeft size={16} />
            <span>Home</span>
          </button>

          {/* Clean 2-Mode Switcher */}
          <div className="flex bg-stone-100 p-1 rounded-full border border-stone-200">
            <button
              onClick={() => setMode('quick')}
              className={`px-5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                mode === 'quick' ? 'bg-stone-900 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>Quick Build</span>
            </button>

            <button
              onClick={() => setMode('customize')}
              className={`px-5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                mode === 'customize' ? 'bg-stone-900 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>Customize Studio</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => generateShareableLink()}
              className="inline-flex items-center gap-1.5 bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer shadow-xs"
            >
              <Send size={12} />
              <span>Share Link</span>
            </button>
          </div>

        </div>
      </div>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* MODE 1: QUICK BUILD */}
        {mode === 'quick' && (
          <div className="space-y-6 animate-fadeIn">
            
            <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-xs space-y-4">
              <div>
                <h2 className="text-2xl font-serif text-stone-900">
                  Select a Card Template
                </h2>
                <p className="text-xs text-stone-500 font-light mt-1">
                  Choose a tailored template for your recipient or occasion. Search personas like a boy, a girl, son, daughter, bride, groom, or graduate!
                </p>
              </div>

              {/* Persona & Keyword Search Bar */}
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                  <Search size={15} />
                </div>
                <input
                  type="text"
                  value={templateSearchQuery}
                  onChange={(e) => setTemplateSearchQuery(e.target.value)}
                  placeholder="Search personas & keywords (e.g., boy, girl, son, daughter, bride, groom, graduate, sister, friend)..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-2xl border border-stone-200 bg-stone-50/80 text-xs text-stone-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-400 transition shadow-2xs"
                />
                {templateSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setTemplateSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Filters */}
              <div className="space-y-2 pt-2 border-t border-stone-100">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  <span className="text-xs font-bold text-stone-400 pr-1 shrink-0">Occasion:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuickOccasionFilter('all');
                      setVisibleTemplateCount(6);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                      quickOccasionFilter === 'all' ? 'bg-stone-900 text-white font-bold' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    All Occasions
                  </button>
                  {OCCASIONS_LIST.filter(o => o.id !== 'custom').map((occ) => (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => {
                        setQuickOccasionFilter(occ.id);
                        setVisibleTemplateCount(6);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                        quickOccasionFilter === occ.id ? 'bg-stone-900 text-white font-bold' : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      <span>{occ.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Template Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedTemplates.map((template, index) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.4, delay: (index % 3) * 0.08 }}
                  className="border border-stone-200 rounded-2xl bg-white p-5 flex flex-col justify-between hover:border-amber-400 hover:shadow-md transition duration-200"
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="px-2.5 py-0.5 rounded-md bg-stone-100 text-[10px] font-bold text-stone-700 uppercase">
                        {template.tag}
                      </span>
                      <span className="text-xs text-stone-400 capitalize">{template.occasion}</span>
                    </div>

                    <div 
                      onClick={() => {
                        setDesign(JSON.parse(JSON.stringify(template.design)));
                        setMode('customize');
                      }}
                      className="h-36 rounded-xl border border-stone-200 p-4 flex flex-col justify-center items-center text-center cursor-pointer hover:opacity-95 transition relative overflow-hidden"
                      style={{ 
                        background: template.design.backgroundImage 
                          ? `url('${template.design.backgroundImage}') center/cover` 
                          : (template.design.backgroundGradient || template.design.backgroundColor) 
                      }}
                    >
                      <h4 className="text-xs font-serif font-bold text-stone-900 line-clamp-1 px-2.5 py-1 rounded-lg bg-white/85 backdrop-blur-xs border border-stone-200/60 shadow-2xs">
                        {template.title}
                      </h4>
                    </div>

                    <p className="text-xs text-stone-500 font-light leading-snug">
                      {template.description}
                    </p>
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setDesign(JSON.parse(JSON.stringify(template.design)));
                        setMode('customize');
                      }}
                      className="w-full rounded-xl bg-stone-900 hover:bg-stone-800 text-white py-2.5 px-3 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <span>Load into Studio</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* See More Templates Button */}
            {filteredTemplates.length > visibleTemplateCount && (
              <div className="flex justify-center pt-6">
                <button
                  type="button"
                  onClick={() => setVisibleTemplateCount((prev) => prev + 6)}
                  className="px-6 py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-sm active:scale-98"
                >
                  <span>See More Templates ({filteredTemplates.length - visibleTemplateCount} remaining)</span>
                  <ChevronDown size={14} />
                </button>
              </div>
            )}

          </div>
        )}

        {/* MODE 2: CUSTOMIZE STUDIO */}
        {mode === 'customize' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
            
            {/* LEFT COLUMN: LIVE WORKSPACE PREVIEW */}
            <div className="lg:col-span-7 space-y-4">
              
              {/* Preview Mode Toggle */}
              <div className="bg-white border border-stone-200 rounded-2xl p-3 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-1.5 pl-2">
                  <span className="text-xs font-bold text-stone-700 font-serif">View Mode:</span>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCanvasOption('flat')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      canvasOption === 'flat' ? 'bg-stone-900 text-white shadow-xs' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    Flat Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => setCanvasOption('3D')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      canvasOption === '3D' ? 'bg-stone-900 text-white shadow-xs' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    3D Envelope
                  </button>
                </div>
              </div>

              {/* Canvas Container */}
              <div className="border border-stone-200 bg-white rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col items-center justify-center min-h-[420px]">
                {canvasOption === 'flat' ? (
                  <CardWorkspace
                    design={design}
                    onUpdateDesign={setDesign}
                    selectedElementId={selectedElementId}
                    onSelectElement={setSelectedElementId}
                  />
                ) : (
                  <CardOpeningSimulation design={design} onUpdateDesign={setDesign} />
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-stone-200 p-4 rounded-2xl shadow-2xs">
                <div className="flex items-center gap-2">
                  <label className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-3xs active:scale-95" title="Take a photo with camera">
                    <Camera size={13} />
                    <span>Snap Photo</span>
                    <input type="file" accept="image/*" capture="environment" onChange={handlePictureUpload} className="hidden" />
                  </label>
                  <span className="hidden sm:inline text-xs text-stone-500 font-light">
                    Tap element to edit or resize
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={executeDownloadImage}
                    className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-stone-200"
                  >
                    <Download size={13} />
                    <span>Download Image</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => generateShareableLink()}
                    className="px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Send size={13} />
                    <span>Get Share Link</span>
                  </button>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: REFINED TOOL DOCK */}
            <div className="lg:col-span-5 space-y-5">
              
              {/* Studio Navigation Tabs */}
              <div className="flex bg-stone-100 p-1 rounded-2xl border border-stone-200 overflow-x-auto scrollbar-none">
                {[
                  { id: 'messages', label: 'Message', icon: Type },
                  { id: 'style', label: 'Color', icon: Palette },
                  { id: 'photos', label: 'Photos & Art', icon: ImageIcon },
                  { id: 'decorations', label: 'Stamps', icon: Plus },
                  { id: 'music', label: 'Music', icon: Music },
                  { id: 'ratio', label: 'Ratio', icon: Sliders },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveStudioTab(tab.id as any)}
                    className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap text-center ${
                      activeStudioTab === tab.id
                        ? 'bg-white text-stone-900 shadow-2xs font-serif'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* TAB 1: MESSAGES */}
              {activeStudioTab === 'messages' && (
                <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm space-y-4 text-left animate-fadeIn">
                  <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                    <h3 className="text-sm font-bold font-serif text-stone-900">Wish Messages</h3>
                    <button
                      type="button"
                      onClick={handleAddNewText}
                      className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={12} />
                      <span>Add Text Box</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {design.elements.filter(el => el.type === 'text').map((el, idx) => (
                      <div key={el.id} className="p-3 border border-stone-200 rounded-2xl bg-stone-50/60 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-stone-500 uppercase">Text #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setDesign({ ...design, elements: design.elements.filter(item => item.id !== el.id) });
                            }}
                            className="text-red-500 hover:text-red-700 text-xs p-1"
                            title="Delete text box"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={el.text || ''}
                          onChange={(e) => {
                            const updated = design.elements.map(item => item.id === el.id ? { ...item, text: e.target.value } : item);
                            setDesign({ ...design, elements: updated });
                          }}
                          className="w-full rounded-xl border border-stone-200 bg-white p-2.5 text-xs text-stone-900 focus:outline-none focus:ring-1 focus:ring-amber-400"
                          placeholder="Type your message..."
                        />
                        <div className="flex items-center gap-2 pt-1">
                          <select
                            value={el.fontFamily || 'font-sans'}
                            onChange={(e) => {
                              const updated = design.elements.map(item => item.id === el.id ? { ...item, fontFamily: e.target.value } : item);
                              setDesign({ ...design, elements: updated });
                            }}
                            className="flex-1 rounded-lg border border-stone-200 bg-white p-1.5 text-xs text-stone-800"
                          >
                            {FONTS_LIST.map(f => (
                              <option key={f.id} value={f.styleName}>{f.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: STYLE */}
              {activeStudioTab === 'style' && (
                <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm space-y-5 text-left animate-fadeIn">
                  <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                    <h3 className="text-sm font-bold font-serif text-stone-900">Card Background Theme</h3>
                    {design.backgroundImage && (
                      <button
                        type="button"
                        onClick={() => setDesign({ ...design, backgroundImage: undefined })}
                        className="text-[10px] text-red-600 hover:text-red-800 font-bold bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg transition cursor-pointer"
                      >
                        Remove Art Background
                      </button>
                    )}
                  </div>

                  {/* Contextual Background Art Images */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Contextual Art Backgrounds</label>
                      <span className="text-[9px] text-stone-400">High Resolution Photography & Artwork</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {PRESET_BACKGROUND_IMAGES.map((bgArt) => (
                        <button
                          key={bgArt.name}
                          type="button"
                          onClick={() => setDesign({ ...design, backgroundImage: bgArt.url })}
                          className={`h-16 rounded-xl border overflow-hidden relative group transition duration-150 cursor-pointer shadow-3xs ${
                            design.backgroundImage === bgArt.url 
                              ? 'ring-2 ring-amber-500 border-amber-500 scale-[1.02]' 
                              : 'border-stone-200 hover:border-amber-300'
                          }`}
                        >
                          <img 
                            src={bgArt.thumb} 
                            alt={bgArt.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent flex items-end p-1.5">
                            <span className="text-[9px] font-bold text-white leading-tight line-clamp-1">{bgArt.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preset Paper Gradients */}
                  <div className="space-y-2 pt-2 border-t border-stone-100">
                    <label className="text-[11px] font-bold text-stone-500 block uppercase tracking-wider">Preset Paper Tones & Gradients</label>
                    <div className="grid grid-cols-3 gap-2">
                      {PRESET_GRADIENTS.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => setDesign({ ...design, backgroundGradient: preset.value, backgroundImage: undefined })}
                          className="h-11 rounded-xl border border-stone-200 p-1 flex items-center justify-center text-[10px] font-bold text-stone-800 transition hover:scale-105 cursor-pointer shadow-3xs"
                          style={{ background: preset.value }}
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: STOCK PHOTOS & CONTEXTUAL ART */}
              {activeStudioTab === 'photos' && (
                <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm space-y-4 text-left animate-fadeIn">
                  <div className="flex flex-col gap-2.5 border-b border-stone-100 pb-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold font-serif text-stone-900">Stock Photos & Custom Camera</h3>
                        <p className="text-[11px] text-stone-500 font-light mt-0.5">
                          Snap a picture on mobile or upload high-res photo elements for your card.
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <label className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-3xs active:scale-95" title="Take a picture using camera">
                          <Camera size={13} />
                          <span>Snap Photo</span>
                          <input type="file" accept="image/*" capture="environment" onChange={handlePictureUpload} className="hidden" />
                        </label>
                        <label className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-stone-200 active:scale-95" title="Upload photo from gallery">
                          <Upload size={13} />
                          <span>Upload</span>
                          <input type="file" accept="image/*" onChange={handlePictureUpload} className="hidden" />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* SEARCH BAR FOR STOCK PHOTOS */}
                  <div className="relative w-full">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                      <Search size={14} />
                    </div>
                    <input
                      type="text"
                      value={stockSearchQuery}
                      onChange={(e) => setStockSearchQuery(e.target.value)}
                      placeholder="Search stock photos (e.g. dog, cat, cake, roses, sunset, party)..."
                      className="w-full pl-9 pr-8 py-2 rounded-xl border border-stone-200 bg-stone-50/80 text-xs text-stone-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-400 transition"
                    />
                    {stockSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setStockSearchQuery('')}
                        className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* CATEGORY PILLS */}
                  <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {['all', 'Pets', 'Birthday', 'Wedding', 'Floral', 'Nature', 'Holidays', 'Party', 'Baby'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setStockCategoryFilter(cat)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition shrink-0 cursor-pointer uppercase tracking-wider ${
                          stockCategoryFilter === cat
                            ? 'bg-stone-900 text-white'
                            : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* GALLERY GRID */}
                  <div className="grid grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
                    {STOCK_PHOTOS_GALLERY.filter((photo) => {
                      const matchesCategory = stockCategoryFilter === 'all' || photo.category.toLowerCase() === stockCategoryFilter.toLowerCase();
                      if (!stockSearchQuery.trim()) return matchesCategory;
                      const q = stockSearchQuery.toLowerCase().trim();
                      const searchable = `${photo.title} ${photo.category} ${photo.keywords.join(' ')}`.toLowerCase();
                      return matchesCategory && searchable.includes(q);
                    }).map((photo) => (
                      <div
                        key={photo.id}
                        className="group relative rounded-xl border border-stone-200 overflow-hidden bg-stone-100 shadow-3xs hover:border-amber-400 transition"
                      >
                        <img
                          src={photo.thumb}
                          alt={photo.title}
                          className="w-full h-24 object-cover group-hover:scale-105 transition duration-200"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-stone-950/80 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-1.5 p-2 text-center backdrop-blur-2xs">
                          <span className="text-[10px] font-bold text-white line-clamp-1">{photo.title}</span>
                          <div className="flex gap-1 w-full">
                            <button
                              type="button"
                              onClick={() => setDesign({ ...design, backgroundImage: photo.url })}
                              className="flex-1 py-1 rounded-md bg-amber-400 hover:bg-amber-500 text-stone-950 text-[9px] font-bold transition cursor-pointer"
                            >
                              Set BG
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const newEl: CardElement = {
                                  id: `img_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                                  type: 'image',
                                  x: 50,
                                  y: 50,
                                  rotation: 0,
                                  zIndex: design.elements.length + 1,
                                  src: photo.url,
                                  width: 150,
                                  height: 110,
                                  borderRadius: 12
                                };
                                setDesign({ ...design, elements: [...design.elements, newEl] });
                              }}
                              className="flex-1 py-1 rounded-md bg-white hover:bg-stone-100 text-stone-900 text-[9px] font-bold transition cursor-pointer"
                            >
                              + Add Photo
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: DECORATIONS */}
              {activeStudioTab === 'decorations' && (
                <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm space-y-4 text-left animate-fadeIn">
                  <div className="flex justify-between items-center border-b border-stone-100 pb-3">
                    <h3 className="text-sm font-bold font-serif text-stone-900">Stickers & Stamps</h3>
                    <label className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition flex items-center gap-1 cursor-pointer border border-stone-200">
                      <ImageIcon size={12} />
                      <span>Upload Photo</span>
                      <input type="file" accept="image/*" onChange={handlePictureUpload} className="hidden" />
                    </label>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {STICKERS_GALLERY.map((stk) => (
                      <button
                        key={stk.id}
                        type="button"
                        onClick={() => handleAddSticker(stk.emoji)}
                        className="h-12 rounded-xl border border-stone-200 bg-stone-50 hover:bg-amber-50 hover:border-amber-300 text-2xl flex items-center justify-center transition cursor-pointer"
                        title={stk.label}
                      >
                        {stk.emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: MUSIC */}
              {activeStudioTab === 'music' && (
                <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm space-y-4 text-left animate-fadeIn">
                  <h3 className="text-sm font-bold font-serif text-stone-900 border-b border-stone-100 pb-3">Background Soundtrack</h3>
                  
                  <div className="space-y-2">
                    {Object.entries(MELODIES).map(([trackKey, trackInfo]) => (
                      <button
                        key={trackKey}
                        type="button"
                        onClick={() => setDesign({ ...design, musicTrack: trackKey })}
                        className={`w-full p-3 rounded-2xl border text-left transition flex items-center justify-between cursor-pointer ${
                          design.musicTrack === trackKey
                            ? 'bg-amber-50 border-amber-400 text-amber-950 font-bold'
                            : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Music size={14} className={design.musicTrack === trackKey ? 'text-amber-600' : 'text-stone-400'} />
                          <span className="text-xs">{trackInfo.title}</span>
                        </div>
                        {design.musicTrack === trackKey && <Check size={14} className="text-amber-600" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: RATIO */}
              {activeStudioTab === 'ratio' && (
                <div className="border border-stone-200 bg-white rounded-3xl p-6 shadow-sm space-y-4 text-left animate-fadeIn">
                  <h3 className="text-sm font-bold font-serif text-stone-900 border-b border-stone-100 pb-3">Card Aspect Ratio</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {(['landscape', 'portrait', 'square'] as const).map((ratioKey) => {
                      const profile = RATIO_PROFILES[ratioKey];
                      const isActive = (design.aspectRatio || 'landscape') === ratioKey;
                      return (
                        <button
                          key={ratioKey}
                          type="button"
                          onClick={() => setDesign({ ...design, aspectRatio: ratioKey })}
                          className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                            isActive
                              ? 'bg-amber-50 border-amber-400 text-amber-950 font-bold'
                              : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                          }`}
                        >
                          <span className="text-xl">{profile.icon}</span>
                          <span className="text-[11px]">{profile.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>

          </div>
        )}

      </main>

      {/* SHARE LINK POPUP MODAL */}
      {shareConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md rounded-3xl bg-white border border-stone-200 p-6 shadow-2xl space-y-4 text-left">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <h3 className="text-sm font-bold font-serif text-stone-900 flex items-center gap-1.5">
                <span>Card Share Link</span>
              </h3>
              <button onClick={() => setShareConfig(null)} className="text-stone-400 hover:text-stone-900 text-sm font-bold">✕</button>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              {shareConfig.copied
                ? 'Short link copied to your clipboard! Share it with your recipient:'
                : 'Copy the link below to share your card:'}
            </p>

            <div className="flex items-center gap-2 bg-stone-100 p-2 rounded-xl border border-stone-200">
              <input
                type="text"
                readOnly
                value={shareConfig.url}
                className="flex-1 bg-transparent text-xs text-stone-800 focus:outline-none select-all font-mono truncate"
              />
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(shareConfig.url);
                  setShareConfig({ ...shareConfig, copied: true });
                }}
                className="px-3 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition cursor-pointer shrink-0"
              >
                {shareConfig.copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShareConfig(null)}
                className="px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALERT NOTIFICATION */}
      {customAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-sm rounded-3xl bg-white border border-stone-200 p-6 shadow-2xl space-y-4 text-left">
            <h3 className="text-sm font-bold font-serif text-stone-900">{customAlert.title || 'Notice'}</h3>
            <p className="text-xs text-stone-600 leading-relaxed">{customAlert.message}</p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setCustomAlert(null)}
                className="px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
