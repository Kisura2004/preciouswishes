import React, { useState, useEffect, useRef } from 'react';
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
  Heart,
  Camera,
  Upload,
  ChevronDown,
  Undo2,
  Redo2,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Minus,
  ExternalLink,
  X
} from 'lucide-react';
import { ColorAndStyleStudio } from '../components/ColorAndStyleStudio';
import { RatioIcon } from '../components/RatioIcon';
import { CardDesign, CardElement, CardOccasion, UserPhoto } from '../types';
import { 
  OCCASIONS_LIST, 
  QUICK_BUILD_TEMPLATES, 
  FONTS_LIST, 
  PRESET_GRADIENTS, 
  TEXT_GRADIENTS,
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
import StarryBackground3D from '../components/three/StarryBackground3D';
import { CameraSnapModal } from '../components/CameraSnapModal';
import { serializeCard, compressImageBase64, getImageDimensions, safeHtml2Canvas } from '../utils';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { db, doc, setDoc } from '../lib/firebase';

export default function Create() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Mode: defaulted to 'customize' so template selection loads canvas directly
  const initialMode = searchParams.get('mode') === 'quick' ? 'quick' : 'customize';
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

  // Camera Modal State
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);

  // User uploaded photos gallery state
  const [userUploadedPhotos, setUserUploadedPhotos] = useState<UserPhoto[]>(() => {
    try {
      const saved = localStorage.getItem('preciouswishes_user_photos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('preciouswishes_user_photos', JSON.stringify(userUploadedPhotos));
    } catch {
      // Ignore storage errors
    }
  }, [userUploadedPhotos]);

  // Sharing, Alert & Download States
  const [shareConfig, setShareConfig] = useState<{ url: string; copied: boolean } | null>(null);
  const [customAlert, setCustomAlert] = useState<{ title?: string; message: string } | null>(null);
  const [downloadModalUrl, setDownloadModalUrl] = useState<string | null>(null);

  // Active Design State
  const [design, setDesignState] = useState<CardDesign>({
    occasion: 'birthday',
    backgroundColor: '#fffdfa',
    backgroundGradient: 'linear-gradient(135deg, #fffdfa, #f5efe6)',
    aspectRatio: 'portrait',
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

  // History State for Undo / Redo
  const [historyPast, setHistoryPast] = useState<CardDesign[]>([]);
  const [historyFuture, setHistoryFuture] = useState<CardDesign[]>([]);

  // Update Design wrapper with automatic snapshot stack recording
  const setDesign = (
    nextDesign: CardDesign | ((prev: CardDesign) => CardDesign),
    saveHistory: boolean = true
  ) => {
    setDesignState((current) => {
      const resolved = typeof nextDesign === 'function' ? nextDesign(current) : nextDesign;
      if (JSON.stringify(current) === JSON.stringify(resolved)) {
        return current;
      }
      if (saveHistory) {
        setHistoryPast((past) => [...past.slice(-29), current]);
        setHistoryFuture([]);
      }
      return resolved;
    });
  };

  const handleUndo = () => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    const newPast = historyPast.slice(0, historyPast.length - 1);
    setHistoryPast(newPast);
    setHistoryFuture((future) => [design, ...future]);
    setDesignState(previous);
  };

  const handleRedo = () => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    const newFuture = historyFuture.slice(1);
    setHistoryFuture(newFuture);
    setHistoryPast((past) => [...past, design]);
    setDesignState(next);
  };

  // Keyboard Shortcuts for Undo (Cmd/Ctrl + Z) and Redo (Cmd/Ctrl + Shift + Z or Cmd/Ctrl + Y)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        return;
      }
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;
      if (isCmdOrCtrl && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if (isCmdOrCtrl && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [historyPast, historyFuture, design]);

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
        const loadedDesign = JSON.parse(JSON.stringify(match.design));
        loadedDesign.aspectRatio = 'portrait';
        setDesignState(loadedDesign);
        setMode('customize');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
    }

    if (occasionParam) {
      const templatesForOccasion = QUICK_BUILD_TEMPLATES.filter(t => t.occasion === occasionParam);
      if (templatesForOccasion.length > 0) {
        const loadedDesign = JSON.parse(JSON.stringify(templatesForOccasion[0].design));
        loadedDesign.aspectRatio = 'portrait';
        setDesignState(loadedDesign);
      } else {
        setDesignState(prev => ({ ...prev, occasion: occasionParam as CardOccasion, aspectRatio: 'portrait' }));
      }
      setMode('customize');
      window.scrollTo({ top: 0, behavior: 'instant' });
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

      // High resolution & quality mobile-friendly compression (500px max dimension, 0.75 quality)
      const compressed = await compressImageBase64(rawDataUrl, 500, 0.75);
      const { aspectRatio } = await getImageDimensions(compressed);

      // Save into "Your Images" gallery section
      const photoId = 'uphoto_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
      const newPhoto: UserPhoto = {
        id: photoId,
        title: file.name || 'Your Uploaded Photo',
        url: compressed,
        aspectRatio,
        uploadedAt: Date.now()
      };
      setUserUploadedPhotos((prev) => [newPhoto, ...prev.filter((p) => p.url !== compressed)]);

      // Compute width & height preserving natural aspect ratio
      let elWidth = 160;
      let elHeight = 120;
      if (aspectRatio >= 1) {
        elWidth = 160;
        elHeight = Math.round(160 / aspectRatio);
      } else {
        elHeight = 160;
        elWidth = Math.round(160 * aspectRatio);
      }

      const imgId = 'img_' + Math.random().toString(36).substring(2, 9);
      const newImg: CardElement = {
        id: imgId,
        type: 'image',
        x: 50,
        y: 50,
        rotation: 0,
        zIndex: design.elements.length + 1,
        src: compressed,
        width: elWidth,
        height: elHeight,
        borderRadius: 8
      };
      setDesign({ ...design, elements: [...design.elements, newImg] });
      setSelectedElementId(imgId);
      e.target.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleCameraCapture = async (dataUrl: string) => {
    const compressed = await compressImageBase64(dataUrl, 500, 0.75);
    const { aspectRatio } = await getImageDimensions(compressed);

    const photoId = 'uphoto_cam_' + Date.now();
    const newPhoto: UserPhoto = {
      id: photoId,
      title: 'Camera Snapshot',
      url: compressed,
      aspectRatio,
      uploadedAt: Date.now()
    };
    setUserUploadedPhotos((prev) => [newPhoto, ...prev.filter((p) => p.url !== compressed)]);

    let elWidth = 160;
    let elHeight = 120;
    if (aspectRatio >= 1) {
      elWidth = 160;
      elHeight = Math.round(160 / aspectRatio);
    } else {
      elHeight = 160;
      elWidth = Math.round(160 * aspectRatio);
    }

    const imgId = 'img_cam_' + Math.random().toString(36).substring(2, 8);
    const newImg: CardElement = {
      id: imgId,
      type: 'image',
      x: 50,
      y: 50,
      rotation: 0,
      zIndex: design.elements.length + 1,
      src: compressed,
      width: elWidth,
      height: elHeight,
      borderRadius: 12
    };
    setDesign({ ...design, elements: [...design.elements, newImg] });
    setSelectedElementId(imgId);
  };

  const generateShareableLink = async () => {
    let shortId = '';
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    for (let i = 0; i < 6; i++) {
      shortId += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const baseHost = window.location.origin.length <= 35 
      ? window.location.origin 
      : 'https://preciouswishes.com';

    // Sanitize design payload and compress images aggressively to prevent Firestore document size limit errors
    const cleanDesign = JSON.parse(JSON.stringify(design));

    if (cleanDesign.backgroundImage && cleanDesign.backgroundImage.startsWith('data:image')) {
      cleanDesign.backgroundImage = await compressImageBase64(cleanDesign.backgroundImage, 500, 0.75);
    }
    if (cleanDesign.coverImage && cleanDesign.coverImage.startsWith('data:image')) {
      cleanDesign.coverImage = await compressImageBase64(cleanDesign.coverImage, 500, 0.75);
    }
    if (Array.isArray(cleanDesign.elements)) {
      for (let i = 0; i < cleanDesign.elements.length; i++) {
        const el = cleanDesign.elements[i];
        if (el.type === 'image' && el.src && el.src.startsWith('data:image')) {
          el.src = await compressImageBase64(el.src, 500, 0.75);
        }
      }
    }

    // Clean, ultra-short share URL under 50 characters (e.g. https://preciouswishes.com/c/xK9j2P)
    const shortUrl = `${baseHost}/c/${shortId}`;

    // 1. Save to Firebase Firestore
    try {
      await setDoc(doc(db, 'shared_cards', shortId), {
        id: shortId,
        design: cleanDesign,
        createdAt: new Date().toISOString()
      });
    } catch (fbErr) {
      console.warn('Firebase direct save warning:', fbErr);
    }

    // 2. Save to Express server backup endpoint with matching shortId
    try {
      await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: shortId, design: cleanDesign })
      });
    } catch (apiErr) {
      console.warn('Express server share endpoint warning:', apiErr);
    }

    try {
      await navigator.clipboard.writeText(shortUrl);
      setShareConfig({ url: shortUrl, copied: true });
    } catch {
      setShareConfig({ url: shortUrl, copied: false });
    }
  };

  const executeDownloadImage = async () => {
    setSelectedElementId(null);
    let targetId = 'preciouswishes-print-card';
    if (canvasOption === '3D') {
      targetId = 'preciouswishes-fold-printable-card';
    }
    let element = document.getElementById(targetId);
    if (!element) {
      element = document.getElementById('preciouswishes-flat-printable-card') || document.getElementById('preciouswishes-simulation-flat-reference');
    }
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

      setDownloadModalUrl(dataUrl);

      try {
        const a = document.createElement('a');
        a.download = `preciouswishes_card.png`;
        a.href = dataUrl;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (clickErr) {
        console.warn('Direct download link click intercepted by sandbox, modal preview activated:', clickErr);
      }
    } catch (err) {
      console.error('Failed to render card canvas image:', err);
      setCustomAlert({ title: 'Download Notice', message: 'You can right-click or long-press the card preview to save it directly!' });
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
              type="button"
              onClick={() => navigate('/templates')}
              className="px-4 py-1.5 rounded-full text-xs font-bold text-stone-700 hover:text-stone-950 hover:bg-stone-200/60 transition cursor-pointer flex items-center gap-1.5"
            >
              <span>Browse Templates</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('customize')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                mode === 'customize' ? 'bg-stone-900 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>Canvas Studio</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Header Undo / Redo Control Buttons */}
            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-full border border-stone-200">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyPast.length === 0}
                className={`p-1.5 rounded-full text-xs font-bold transition flex items-center gap-1 ${
                  historyPast.length > 0 
                    ? 'text-stone-800 hover:bg-white hover:shadow-3xs cursor-pointer' 
                    : 'text-stone-300 cursor-not-allowed'
                }`}
                title="Undo (Cmd/Ctrl + Z)"
              >
                <Undo2 size={15} />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyFuture.length === 0}
                className={`p-1.5 rounded-full text-xs font-bold transition flex items-center gap-1 ${
                  historyFuture.length > 0 
                    ? 'text-stone-800 hover:bg-white hover:shadow-3xs cursor-pointer' 
                    : 'text-stone-300 cursor-not-allowed'
                }`}
                title="Redo (Cmd/Ctrl + Y)"
              >
                <Redo2 size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => generateShareableLink()}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-stone-950 px-5 py-2 rounded-full text-xs font-black transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg hover:shadow-amber-400/30 border border-amber-300/80 ring-2 ring-amber-400/40 active:scale-95"
              title="Generate link to share your card"
            >
              <Send size={13} className="text-stone-950" />
              <span>Share Link</span>
            </button>
          </div>

        </div>
      </div>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* MODE 1: QUICK BUILD */}
        {mode === 'quick' && (
          <div className="space-y-5 animate-fadeIn max-w-4xl mx-auto w-full">
            
            {/* Primary Quick Build Toolbar */}
            <div className="bg-white border border-stone-200/90 rounded-2xl p-3 shadow-xs flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleAddNewText}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-3xs active:scale-95"
                >
                  <Type size={14} />
                  <span>Add Text</span>
                </button>

                <label className="px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-stone-200 shadow-3xs active:scale-95">
                  <Upload size={14} />
                  <span>Add Image</span>
                  <input type="file" accept="image/*" onChange={handlePictureUpload} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={() => setIsCameraModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-3xs active:scale-95"
                  title="Snap a photo using desktop webcam or mobile camera"
                >
                  <Camera size={14} className="text-amber-400" />
                  <span>Snap Photo</span>
                </button>

                <div className="h-4 w-px bg-stone-200 hidden sm:block" />

                {/* Undo / Redo Buttons in Quick Toolbar */}
                <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={historyPast.length === 0}
                    className={`px-2 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                      historyPast.length > 0
                        ? 'text-stone-800 hover:bg-white cursor-pointer shadow-3xs'
                        : 'text-stone-300 cursor-not-allowed'
                    }`}
                    title="Undo last change (Cmd/Ctrl + Z)"
                  >
                    <Undo2 size={13} />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    disabled={historyFuture.length === 0}
                    className={`px-2 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                      historyFuture.length > 0
                        ? 'text-stone-800 hover:bg-white cursor-pointer shadow-3xs'
                        : 'text-stone-300 cursor-not-allowed'
                    }`}
                    title="Redo (Cmd/Ctrl + Y)"
                  >
                    <Redo2 size={13} />
                    <span>Redo</span>
                  </button>
                </div>

                <div className="h-4 w-px bg-stone-200 hidden sm:block" />

                {/* Soundtrack Select */}
                <div className="flex items-center gap-1.5 bg-stone-50 px-2.5 py-1 rounded-xl border border-stone-200">
                  <Music size={13} className="text-stone-400 shrink-0" />
                  <select
                    value={design.musicTrack || 'birthday'}
                    onChange={(e) => setDesign({ ...design, musicTrack: e.target.value })}
                    className="bg-transparent text-xs font-bold text-stone-800 focus:outline-none cursor-pointer"
                  >
                    {Object.entries(MELODIES).map(([trackKey, trackInfo]) => (
                      <option key={trackKey} value={trackKey}>{trackInfo.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={executeDownloadImage}
                  aria-label="Save card design as PNG image"
                  className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-stone-200 shadow-3xs active:scale-95"
                  title="Download HD PNG card image"
                >
                  <Download size={14} className="text-stone-700" />
                  <span className="hidden sm:inline">Download Card (PNG)</span>
                  <span className="sm:hidden">Download</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('customize')}
                  className="px-3 py-1.5 rounded-xl text-stone-600 hover:text-stone-900 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Sliders size={13} />
                  <span>Full Studio</span>
                </button>
              </div>
            </div>

            {/* Live Canvas Workspace with Cosmic Starry Background */}
            <div className="relative border border-amber-500/20 bg-stone-950 rounded-3xl p-4 sm:p-6 shadow-xl flex flex-col items-center justify-center overflow-hidden w-full">
              <StarryBackground3D className="rounded-3xl" intensity="subtle" />
              <div className="relative z-10 w-full flex flex-col items-center">
                <CardWorkspace
                  design={design}
                  onUpdateDesign={setDesign}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                />
              </div>
            </div>

            {/* Quick Stamps Bar when no element selected */}
            {!selectedElementId && (
              <div className="bg-white/90 border border-stone-200/80 rounded-2xl p-3.5 text-center space-y-2 shadow-2xs">
                <p className="text-xs text-stone-600 font-medium">
                  💡 <span className="font-bold text-stone-800">Quick Builder Tip:</span> Click or tap any text, image, or stamp on the card preview to adjust position, size, font, or color.
                </p>
                <div className="flex justify-center items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[10px] font-bold text-stone-400 font-mono uppercase">Quick Stamps:</span>
                  {['🎂', '🎉', '🎁', '💖', '🌸', '✨', '🎈', '💐', '🥳', '🌹'].map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleAddSticker(emoji)}
                      className="w-8 h-8 rounded-xl border border-stone-200 bg-stone-50 hover:bg-amber-100 hover:border-amber-400 text-base flex items-center justify-center transition cursor-pointer shadow-3xs active:scale-95"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* MODE 2: CUSTOMIZE STUDIO */}
        {mode === 'customize' && (
          <div className="space-y-4 animate-fadeIn max-w-5xl mx-auto w-full">
            
            {/* VIEW MODE TOOLBAR */}
            <div className="bg-white border border-stone-200/80 rounded-2xl p-3 flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-800 font-serif">View Mode:</span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setCanvasOption('flat')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      canvasOption === 'flat' ? 'bg-stone-900 text-white shadow-xs' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    Flat Studio Canvas
                  </button>
                  <button
                    type="button"
                    onClick={() => setCanvasOption('3D')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      canvasOption === '3D' ? 'bg-stone-900 text-white shadow-xs' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    3D Envelope Simulation
                  </button>
                </div>
              </div>
            </div>

            {/* LARGE CENTERED EDITING CANVAS STAGE */}
            <div className="border border-stone-200/90 bg-stone-100/70 rounded-3xl p-4 sm:p-8 shadow-sm flex flex-col items-center justify-center min-h-[480px] sm:min-h-[560px] md:min-h-[620px] relative overflow-hidden">
              {canvasOption === 'flat' ? (
                <CardWorkspace
                  design={design}
                  onUpdateDesign={setDesign}
                  selectedElementId={selectedElementId}
                  onSelectElement={(id) => {
                    setSelectedElementId(id);
                    if (id === null) {
                      setActiveStudioTab('style');
                    }
                  }}
                />
              ) : (
                <CardOpeningSimulation design={design} onUpdateDesign={setDesign} />
              )}
            </div>

            {/* CANVAS ACTIONS TOOLBAR */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-stone-200 p-4 rounded-2xl shadow-2xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCameraModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-3xs active:scale-95"
                  title="Snap photo with camera or webcam"
                >
                  <Camera size={14} />
                  <span>Snap Photo</span>
                </button>

                {/* Undo / Redo Buttons in Customize Toolbar */}
                <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={historyPast.length === 0}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                      historyPast.length > 0
                        ? 'text-stone-800 hover:bg-white cursor-pointer shadow-3xs'
                        : 'text-stone-300 cursor-not-allowed'
                    }`}
                    title="Undo (Cmd/Ctrl + Z)"
                  >
                    <Undo2 size={14} />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    disabled={historyFuture.length === 0}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                      historyFuture.length > 0
                        ? 'text-stone-800 hover:bg-white cursor-pointer shadow-3xs'
                        : 'text-stone-300 cursor-not-allowed'
                    }`}
                    title="Redo (Cmd/Ctrl + Y)"
                  >
                    <Redo2 size={14} />
                    <span>Redo</span>
                  </button>
                </div>

                <span className="text-xs text-stone-500 font-light hidden sm:inline">
                  Click/tap any element on the card to edit, scale, rotate, or layer
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={executeDownloadImage}
                  aria-label="Save card design as PNG image"
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-stone-200"
                >
                  <Download size={14} />
                  <span>Save Card Image (PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => generateShareableLink()}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-stone-950 text-xs font-black tracking-wide transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-md hover:shadow-xl hover:shadow-amber-400/40 active:scale-95 border border-amber-300/80 ring-2 ring-amber-400/40"
                  title="Generate short link to send your card"
                >
                  <Send size={14} className="text-stone-950" />
                  <span>Get Share Link</span>
                </button>
              </div>
            </div>

            {/* STACKED CUSTOMIZATION STUDIO DOCK BELOW CANVAS */}
            <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm space-y-5 text-left">
              
              {/* Studio Navigation Tabs */}
              <div className="flex bg-stone-100 p-1.5 rounded-2xl border border-stone-200 gap-1 overflow-x-auto scrollbar-none">
                {[
                  { id: 'messages', label: 'Message & Text', icon: Type },
                  { id: 'style', label: 'Color Studio', icon: Palette },
                  { id: 'photos', label: 'Photos & Stock Art', icon: ImageIcon },
                  { id: 'decorations', label: 'Stickers & Stamps', icon: Plus },
                  { id: 'music', label: 'Music & Audio', icon: Music },
                  { id: 'ratio', label: 'Ratio & Layout', icon: Sliders },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveStudioTab(tab.id as any)}
                    className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap text-center flex items-center justify-center gap-1.5 ${
                      activeStudioTab === tab.id
                        ? 'bg-white text-stone-900 shadow-2xs font-serif font-extrabold'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    <tab.icon size={14} className={activeStudioTab === tab.id ? 'text-amber-600' : ''} />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* TAB 1: MESSAGES & TYPOGRAPHY STUDIO */}
              {activeStudioTab === 'messages' && (
                <div className="border border-stone-200/80 bg-stone-50/50 rounded-2xl p-5 space-y-4 text-left animate-fadeIn">
                  <div className="flex justify-between items-center border-b border-stone-200/80 pb-3">
                    <div>
                      <h3 className="text-sm font-bold font-serif text-stone-900">Wish Messages & Typography</h3>
                      <p className="text-[11px] text-stone-500 font-light mt-0.5">Edit text contents, font family, size, colors, and line alignment.</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddNewText}
                      className="px-3.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-3xs"
                    >
                      <Plus size={13} />
                      <span>Add Text Box</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {design.elements.filter(el => el.type === 'text').map((textEl, idx) => (
                      <div key={textEl.id} className="p-4 border border-stone-200/90 rounded-2xl bg-white space-y-3 shadow-3xs">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-extrabold text-stone-500 uppercase font-mono">
                            Text Box #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => setDesign({ ...design, elements: design.elements.filter(item => item.id !== textEl.id) })}
                            className="text-red-500 hover:text-red-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                            title="Delete text box"
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                        </div>

                        <textarea
                          rows={2}
                          value={textEl.text || ''}
                          onChange={(e) => {
                            const updated = design.elements.map(item => item.id === textEl.id ? { ...item, text: e.target.value } : item);
                            setDesign({ ...design, elements: updated });
                          }}
                          className="w-full rounded-xl border border-stone-200 bg-stone-50/60 p-3 text-xs text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 font-medium"
                          placeholder="Type your personal wish message..."
                        />

                        {/* Font Styling Controls */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                          {/* Font Family */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-stone-400 font-mono uppercase block">Font Style</label>
                            <select
                              value={textEl.fontFamily || 'font-sans'}
                              onChange={(e) => {
                                const updated = design.elements.map(item => item.id === textEl.id ? { ...item, fontFamily: e.target.value } : item);
                                setDesign({ ...design, elements: updated });
                              }}
                              className="w-full rounded-xl border border-stone-200 bg-white p-2 text-xs text-stone-800 font-bold cursor-pointer"
                            >
                              {FONTS_LIST.map(f => (
                                <option key={f.id} value={f.styleName}>{f.label}</option>
                              ))}
                            </select>
                          </div>

                          {/* Font Size Number Input */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-stone-400 font-mono uppercase block">
                              Font Size (px)
                            </label>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  const newSize = Math.max(8, (textEl.fontSize || 18) - 1);
                                  const updated = design.elements.map(item => item.id === textEl.id ? { ...item, fontSize: newSize } : item);
                                  setDesign({ ...design, elements: updated });
                                }}
                                className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold flex items-center justify-center cursor-pointer shrink-0 border border-stone-200"
                                title="Decrease font size"
                              >
                                <Minus size={13} />
                              </button>
                              <input
                                type="number"
                                min={8}
                                max={140}
                                value={textEl.fontSize || 18}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value) || 16;
                                  const updated = design.elements.map(item => item.id === textEl.id ? { ...item, fontSize: Math.max(8, Math.min(140, val)) } : item);
                                  setDesign({ ...design, elements: updated });
                                }}
                                className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-center text-xs font-bold text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const newSize = Math.min(140, (textEl.fontSize || 18) + 1);
                                  const updated = design.elements.map(item => item.id === textEl.id ? { ...item, fontSize: newSize } : item);
                                  setDesign({ ...design, elements: updated });
                                }}
                                className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold flex items-center justify-center cursor-pointer shrink-0 border border-stone-200"
                                title="Increase font size"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          </div>

                          {/* Text Color Picker */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-stone-400 font-mono uppercase block">Text Color</label>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="color"
                                value={textEl.color || '#1c1917'}
                                onChange={(e) => {
                                  const val = e.target.value.toUpperCase();
                                  const updated = design.elements.map(item => item.id === textEl.id ? { ...item, color: val, textGradient: undefined } : item);
                                  setDesign({ ...design, elements: updated });
                                }}
                                className="h-8 w-8 cursor-pointer rounded-lg border border-stone-300 bg-white p-0.5 overflow-hidden shadow-3xs shrink-0"
                              />
                              <input
                                type="text"
                                value={textEl.color || '#1C1917'}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const updated = design.elements.map(item => item.id === textEl.id ? { ...item, color: val } : item);
                                  setDesign({ ...design, elements: updated });
                                }}
                                className="w-full px-2 py-1.5 rounded-lg border border-stone-200 bg-white font-mono text-xs font-bold uppercase text-stone-900"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Bold, Italic & Alignment Toolbar */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-stone-100">
                          <div className="flex items-center gap-1 bg-stone-100 p-0.5 rounded-xl border border-stone-200">
                            <button
                              type="button"
                              onClick={() => {
                                const updated = design.elements.map(item => item.id === textEl.id ? { ...item, bold: !item.bold } : item);
                                setDesign({ ...design, elements: updated });
                              }}
                              className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                textEl.bold ? 'bg-amber-400 text-stone-950 shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                              }`}
                              title="Toggle Bold"
                            >
                              <Bold size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = design.elements.map(item => item.id === textEl.id ? { ...item, italic: !item.italic } : item);
                                setDesign({ ...design, elements: updated });
                              }}
                              className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                textEl.italic ? 'bg-amber-400 text-stone-950 shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                              }`}
                              title="Toggle Italic"
                            >
                              <Italic size={13} />
                            </button>
                          </div>

                          <div className="flex items-center gap-1 bg-stone-100 p-0.5 rounded-xl border border-stone-200">
                            {(['left', 'center', 'right'] as const).map((alignDir) => (
                              <button
                                key={alignDir}
                                type="button"
                                onClick={() => {
                                  const updated = design.elements.map(item => item.id === textEl.id ? { ...item, align: alignDir } : item);
                                  setDesign({ ...design, elements: updated });
                                }}
                                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  (textEl.align || 'center') === alignDir ? 'bg-amber-400 text-stone-950 shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                                }`}
                                title={`Align ${alignDir}`}
                              >
                                {alignDir === 'left' && <AlignLeft size={13} />}
                                {alignDir === 'center' && <AlignCenter size={13} />}
                                {alignDir === 'right' && <AlignRight size={13} />}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Text Effects Section: Borders, Shadows, Glow, Gradients */}
                        <div className="pt-2 border-t border-stone-100 space-y-3">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-stone-800">
                            <Sliders size={13} className="text-amber-600" />
                            <span>Text Effects</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Border / Stroke */}
                            <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                              <div className="flex justify-between items-center text-[10px] font-bold text-stone-600 uppercase font-mono">
                                <span>Border Width</span>
                                <span>{textEl.textBorderWidth || 0}px</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const val = Math.max(0, (textEl.textBorderWidth || 0) - 1);
                                    const updated = design.elements.map(item => item.id === textEl.id ? { ...item, textBorderWidth: val, textBorderColor: item.textBorderColor || '#000000' } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="w-6 h-6 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                                >
                                  <Minus size={11} />
                                </button>
                                <input
                                  type="number"
                                  min={0}
                                  max={12}
                                  value={textEl.textBorderWidth || 0}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value) || 0;
                                    const updated = design.elements.map(item => item.id === textEl.id ? { ...item, textBorderWidth: Math.max(0, Math.min(12, val)), textBorderColor: item.textBorderColor || '#000000' } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="w-12 rounded border border-stone-200 bg-white py-0.5 text-center text-xs font-bold text-stone-900"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const val = Math.min(12, (textEl.textBorderWidth || 0) + 1);
                                    const updated = design.elements.map(item => item.id === textEl.id ? { ...item, textBorderWidth: val, textBorderColor: item.textBorderColor || '#000000' } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="w-6 h-6 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                                >
                                  <Plus size={11} />
                                </button>
                                <input
                                  type="color"
                                  value={textEl.textBorderColor || '#000000'}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    const updated = design.elements.map(item => item.id === textEl.id ? { ...item, textBorderColor: val } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="h-6 w-6 rounded border border-stone-300 bg-white cursor-pointer shrink-0 p-0 ml-auto"
                                  title="Border Color"
                                />
                              </div>
                            </div>

                            {/* Drop Shadow */}
                            <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                              <div className="flex justify-between items-center text-[10px] font-bold text-stone-600 uppercase font-mono">
                                <span>Drop Shadow</span>
                                <span>{textEl.textShadowBlur || 0}px</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const val = Math.max(0, (textEl.textShadowBlur || 0) - 1);
                                    const updated = design.elements.map(item => item.id === textEl.id ? { 
                                      ...item, 
                                      textShadowBlur: val, 
                                      textShadowColor: item.textShadowColor || '#000000',
                                      textShadowOffsetX: 2,
                                      textShadowOffsetY: 2
                                    } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="w-6 h-6 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                                >
                                  <Minus size={11} />
                                </button>
                                <input
                                  type="number"
                                  min={0}
                                  max={30}
                                  value={textEl.textShadowBlur || 0}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value) || 0;
                                    const updated = design.elements.map(item => item.id === textEl.id ? { 
                                      ...item, 
                                      textShadowBlur: Math.max(0, Math.min(30, val)), 
                                      textShadowColor: item.textShadowColor || '#000000',
                                      textShadowOffsetX: 2,
                                      textShadowOffsetY: 2
                                    } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="w-12 rounded border border-stone-200 bg-white py-0.5 text-center text-xs font-bold text-stone-900"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const val = Math.min(30, (textEl.textShadowBlur || 0) + 1);
                                    const updated = design.elements.map(item => item.id === textEl.id ? { 
                                      ...item, 
                                      textShadowBlur: val, 
                                      textShadowColor: item.textShadowColor || '#000000',
                                      textShadowOffsetX: 2,
                                      textShadowOffsetY: 2
                                    } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="w-6 h-6 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                                >
                                  <Plus size={11} />
                                </button>
                                <input
                                  type="color"
                                  value={textEl.textShadowColor && textEl.textShadowColor.startsWith('#') ? textEl.textShadowColor : '#000000'}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    const updated = design.elements.map(item => item.id === textEl.id ? { ...item, textShadowColor: val } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="h-6 w-6 rounded border border-stone-300 bg-white cursor-pointer shrink-0 p-0 ml-auto"
                                  title="Shadow Color"
                                />
                              </div>
                            </div>

                            {/* Glow Effect */}
                            <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                              <div className="flex justify-between items-center text-[10px] font-bold text-stone-600 uppercase font-mono">
                                <span>Glow Radius</span>
                                <span>{textEl.textGlowRadius || 0}px</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const val = Math.max(0, (textEl.textGlowRadius || 0) - 1);
                                    const updated = design.elements.map(item => item.id === textEl.id ? { 
                                      ...item, 
                                      textGlowRadius: val, 
                                      textGlowColor: item.textGlowColor || '#f59e0b' 
                                    } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="w-6 h-6 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                                >
                                  <Minus size={11} />
                                </button>
                                <input
                                  type="number"
                                  min={0}
                                  max={35}
                                  value={textEl.textGlowRadius || 0}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value) || 0;
                                    const updated = design.elements.map(item => item.id === textEl.id ? { 
                                      ...item, 
                                      textGlowRadius: Math.max(0, Math.min(35, val)), 
                                      textGlowColor: item.textGlowColor || '#f59e0b' 
                                    } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="w-12 rounded border border-stone-200 bg-white py-0.5 text-center text-xs font-bold text-stone-900"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const val = Math.min(35, (textEl.textGlowRadius || 0) + 1);
                                    const updated = design.elements.map(item => item.id === textEl.id ? { 
                                      ...item, 
                                      textGlowRadius: val, 
                                      textGlowColor: item.textGlowColor || '#f59e0b' 
                                    } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="w-6 h-6 rounded bg-white border border-stone-200 text-stone-700 font-bold flex items-center justify-center cursor-pointer shrink-0"
                                >
                                  <Plus size={11} />
                                </button>
                                <input
                                  type="color"
                                  value={textEl.textGlowColor || '#f59e0b'}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    const updated = design.elements.map(item => item.id === textEl.id ? { ...item, textGlowColor: val } : item);
                                    setDesign({ ...design, elements: updated });
                                  }}
                                  className="h-6 w-6 rounded border border-stone-300 bg-white cursor-pointer shrink-0 p-0 ml-auto"
                                  title="Glow Color"
                                />
                              </div>
                            </div>

                            {/* Gradient Text Selection */}
                            <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                              <label className="text-[10px] font-bold text-stone-600 uppercase font-mono block">Text Gradient</label>
                              <div className="flex flex-wrap gap-1">
                                {TEXT_GRADIENTS.map(grad => {
                                  const isActive = (textEl.textGradient || 'none') === grad.value;
                                  return (
                                    <button
                                      key={grad.name}
                                      type="button"
                                      onClick={() => {
                                        const updated = design.elements.map(item => item.id === textEl.id ? { 
                                          ...item, 
                                          textGradient: grad.value === 'none' ? undefined : grad.value 
                                        } : item);
                                        setDesign({ ...design, elements: updated });
                                      }}
                                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition cursor-pointer ${
                                        isActive ? 'border-amber-500 bg-amber-50 text-amber-900' : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                                      }`}
                                    >
                                      {grad.name}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: STYLE & COLOR STUDIO */}
              {activeStudioTab === 'style' && (
                <div className="border border-stone-200/80 bg-stone-50/50 rounded-2xl p-5 space-y-4 text-left animate-fadeIn">
                  <div className="border-b border-stone-200/80 pb-3">
                    <h3 className="text-sm font-bold font-serif text-stone-900">Card Background & Visual Studio</h3>
                    <p className="text-[11px] text-stone-500 font-light mt-0.5">
                      Select custom RGB spectrum colors with white-to-black gradient control, preset gradients, grid overlays, and art textures.
                    </p>
                  </div>

                  <ColorAndStyleStudio
                    design={design}
                    onChangeDesign={(updated) => setDesign((prev) => ({ ...prev, ...updated }))}
                    presetImages={PRESET_BACKGROUND_IMAGES}
                    onUploadCustomImage={handlePictureUpload}
                    userPhotos={userUploadedPhotos}
                  />
                </div>
              )}

              {/* TAB 3: STOCK PHOTOS & CONTEXTUAL ART */}
              {activeStudioTab === 'photos' && (
                <div className="border border-stone-200/80 bg-stone-50/50 rounded-2xl p-5 space-y-4 text-left animate-fadeIn">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/80 pb-3">
                    <div>
                      <h3 className="text-sm font-bold font-serif text-stone-900">Stock Photos & Your Uploaded Images</h3>
                      <p className="text-[11px] text-stone-500 font-light mt-0.5">
                        Snap a picture on camera or upload high-res photo elements & backgrounds for your card.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsCameraModalOpen(true)}
                        className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-3xs active:scale-95"
                        title="Take a picture using webcam or mobile camera"
                      >
                        <Camera size={13} />
                        <span>Snap Photo</span>
                      </button>
                      <label className="px-3 py-1.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border border-stone-200 active:scale-95 shadow-3xs" title="Upload photo from gallery">
                        <Upload size={13} />
                        <span>Upload Photo</span>
                        <input type="file" accept="image/*" onChange={handlePictureUpload} className="hidden" />
                      </label>
                    </div>
                  </div>

                  {/* YOUR IMAGES SECTION (DISPLAYED RIGHT ABOVE STOCK IMAGES) */}
                  <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <ImageIcon size={14} className="text-amber-600" />
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-950 font-mono">
                          Your Images ({userUploadedPhotos.length})
                        </h4>
                      </div>
                      <label className="text-[10px] font-bold text-stone-900 bg-white border border-stone-200 hover:bg-stone-50 px-2.5 py-1 rounded-lg cursor-pointer transition shadow-3xs flex items-center gap-1">
                        <Upload size={11} className="text-amber-600" />
                        <span>+ Upload New Image</span>
                        <input type="file" accept="image/*" onChange={handlePictureUpload} className="hidden" />
                      </label>
                    </div>

                    {userUploadedPhotos.length === 0 ? (
                      <div className="text-center py-3.5 bg-white/80 rounded-xl border border-dashed border-amber-200/80 p-3">
                        <p className="text-xs text-stone-700 font-semibold">No uploaded images yet</p>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          Upload your pictures or snap camera photos. They appear here in full high quality and preserve exact proportions!
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-72 overflow-y-auto pr-1">
                        {userUploadedPhotos.map((photo) => (
                          <div
                            key={photo.id}
                            className="rounded-xl border border-amber-200/90 bg-white p-2 shadow-3xs flex flex-col justify-between gap-2 hover:border-amber-400 transition"
                          >
                            <div className="relative w-full h-28 bg-stone-100/80 rounded-lg overflow-hidden flex items-center justify-center p-1">
                              <img
                                src={photo.url}
                                alt={photo.title}
                                className="max-w-full max-h-full object-contain"
                              />
                              <button
                                type="button"
                                onClick={() => setUserUploadedPhotos((prev) => prev.filter((p) => p.id !== photo.id))}
                                className="absolute top-1 right-1 p-1 bg-stone-900/80 text-rose-300 hover:text-white hover:bg-rose-600 rounded-full transition cursor-pointer shadow"
                                title="Remove photo from gallery"
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                            
                            <span className="text-[10px] font-bold text-stone-800 truncate px-1 block">{photo.title}</span>

                            {/* PERMANENT 3-ACTION MOBILE TOUCH CONTROLS */}
                            <div className="grid grid-cols-3 gap-1 pt-0.5">
                              <button
                                type="button"
                                onClick={() => setDesign({ ...design, backgroundImage: photo.url })}
                                className="py-1 rounded-md bg-amber-400 hover:bg-amber-500 text-stone-950 text-[9px] font-extrabold transition cursor-pointer active:scale-95 text-center shadow-2xs"
                                title="Set as Card Background"
                              >
                                Set BG
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  let elW = 160;
                                  let elH = 120;
                                  if (photo.aspectRatio >= 1) {
                                    elW = 160;
                                    elH = Math.round(160 / photo.aspectRatio);
                                  } else {
                                    elH = 160;
                                    elW = Math.round(160 * photo.aspectRatio);
                                  }
                                  const newEl: CardElement = {
                                    id: `img_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                                    type: 'image',
                                    x: 50,
                                    y: 50,
                                    rotation: 0,
                                    zIndex: design.elements.length + 1,
                                    src: photo.url,
                                    width: elW,
                                    height: elH,
                                    borderRadius: 8
                                  };
                                  setDesign({ ...design, elements: [...design.elements, newEl] });
                                }}
                                className="py-1 rounded-md bg-stone-900 hover:bg-stone-800 text-white text-[9px] font-extrabold transition cursor-pointer active:scale-95 text-center shadow-2xs"
                                title="Add Photo Element to Canvas"
                              >
                                + Photo
                              </button>
                              <button
                                type="button"
                                onClick={() => setDesign({ ...design, coverImage: photo.url })}
                                className="py-1 rounded-md bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 text-[9px] font-extrabold transition cursor-pointer active:scale-95 text-center shadow-2xs"
                                title="Set as Front Cover Image"
                              >
                                Cover
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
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
                      className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-stone-200 bg-white text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-400 transition"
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
                        className={`px-3 py-1 rounded-lg text-[10px] font-bold transition shrink-0 cursor-pointer uppercase tracking-wider ${
                          stockCategoryFilter === cat
                            ? 'bg-stone-900 text-white'
                            : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* GALLERY GRID - PERMANENT VISIBLE 3-BUTTON MOBILE TOUCH CONTROLS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto pr-1">
                    {STOCK_PHOTOS_GALLERY.filter((photo) => {
                      const matchesCategory = stockCategoryFilter === 'all' || photo.category.toLowerCase() === stockCategoryFilter.toLowerCase();
                      if (!stockSearchQuery.trim()) return matchesCategory;
                      const q = stockSearchQuery.toLowerCase().trim();
                      const searchable = `${photo.title} ${photo.category} ${photo.keywords.join(' ')}`.toLowerCase();
                      return matchesCategory && searchable.includes(q);
                    }).map((photo) => (
                      <div
                        key={photo.id}
                        className="rounded-xl border border-stone-200 bg-white p-2 shadow-3xs flex flex-col justify-between gap-2 hover:border-amber-400 transition"
                      >
                        <div className="w-full h-28 bg-stone-100 rounded-lg overflow-hidden flex items-center justify-center p-1">
                          <img
                            src={photo.thumb}
                            alt={photo.title}
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (target.src !== photo.url && photo.url) {
                                target.src = photo.url;
                              } else {
                                target.style.opacity = '0';
                              }
                            }}
                            className="max-w-full max-h-full object-contain"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        <span className="text-[10px] font-bold text-stone-800 truncate px-1 block">{photo.title}</span>

                        {/* PERMANENT 3-ACTION MOBILE TOUCH CONTROLS */}
                        <div className="grid grid-cols-3 gap-1 pt-0.5">
                          <button
                            type="button"
                            onClick={() => setDesign({ ...design, backgroundImage: photo.url })}
                            className="py-1 rounded-md bg-amber-400 hover:bg-amber-500 text-stone-950 text-[9px] font-extrabold transition cursor-pointer active:scale-95 text-center shadow-2xs"
                            title="Set as Card Background"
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
                            className="py-1 rounded-md bg-stone-900 hover:bg-stone-800 text-white text-[9px] font-extrabold transition cursor-pointer active:scale-95 text-center shadow-2xs"
                            title="Add Photo Element to Canvas"
                          >
                            + Photo
                          </button>
                          <button
                            type="button"
                            onClick={() => setDesign({ ...design, coverImage: photo.url })}
                            className="py-1 rounded-md bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 text-[9px] font-extrabold transition cursor-pointer active:scale-95 text-center shadow-2xs"
                            title="Set as Front Cover Image"
                          >
                            Cover
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: DECORATIONS & STAMPS */}
              {activeStudioTab === 'decorations' && (
                <div className="border border-stone-200/80 bg-stone-50/50 rounded-2xl p-5 space-y-4 text-left animate-fadeIn">
                  <div className="flex justify-between items-center border-b border-stone-200/80 pb-3">
                    <h3 className="text-sm font-bold font-serif text-stone-900">Stickers & Stamps</h3>
                    <label className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold transition flex items-center gap-1 cursor-pointer border border-stone-200 shadow-3xs">
                      <ImageIcon size={13} />
                      <span>Upload Custom Photo</span>
                      <input type="file" accept="image/*" onChange={handlePictureUpload} className="hidden" />
                    </label>
                  </div>

                  <div className="grid grid-cols-5 sm:grid-cols-8 gap-2.5">
                    {STICKERS_GALLERY.map((stk) => (
                      <button
                        key={stk.id}
                        type="button"
                        onClick={() => handleAddSticker(stk.emoji)}
                        className="h-14 rounded-2xl border border-stone-200 bg-white hover:bg-amber-50 hover:border-amber-400 text-3xl flex items-center justify-center transition cursor-pointer shadow-3xs hover:scale-110"
                        title={stk.label}
                      >
                        {stk.emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: MUSIC & SOUNDTRACK */}
              {activeStudioTab === 'music' && (
                <div className="border border-stone-200/80 bg-stone-50/50 rounded-2xl p-5 space-y-4 text-left animate-fadeIn">
                  <h3 className="text-sm font-bold font-serif text-stone-900 border-b border-stone-200/80 pb-3">Background Soundtrack</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {Object.entries(MELODIES).map(([trackKey, trackInfo]) => (
                      <button
                        key={trackKey}
                        type="button"
                        onClick={() => setDesign({ ...design, musicTrack: trackKey })}
                        className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between cursor-pointer ${
                          design.musicTrack === trackKey
                            ? 'bg-amber-50 border-amber-400 text-amber-950 font-bold shadow-2xs'
                            : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Music size={15} className={design.musicTrack === trackKey ? 'text-amber-600' : 'text-stone-400'} />
                          <span className="text-xs font-bold">{trackInfo.title}</span>
                        </div>
                        {design.musicTrack === trackKey && <Check size={15} className="text-amber-600" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: RATIO & LAYOUT */}
              {activeStudioTab === 'ratio' && (
                <div className="border border-stone-200/80 bg-stone-50/50 rounded-2xl p-5 space-y-4 text-left animate-fadeIn">
                  <h3 className="text-sm font-bold font-serif text-stone-900 border-b border-stone-200/80 pb-3">Card Aspect Ratio</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {(['landscape', 'portrait', 'square'] as const).map((ratioKey) => {
                      const prof = RATIO_PROFILES[ratioKey];
                      const isActive = (design.aspectRatio || 'landscape') === ratioKey;
                      return (
                        <button
                          key={ratioKey}
                          type="button"
                          onClick={() => setDesign({ ...design, aspectRatio: ratioKey })}
                          className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                            isActive
                              ? 'bg-amber-50 border-amber-400 text-amber-950 font-bold shadow-2xs'
                              : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                          }`}
                        >
                          <RatioIcon ratio={ratioKey} className="w-8 h-8 text-stone-800" />
                          <span className="text-xs">{prof.label}</span>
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
              <button onClick={() => setShareConfig(null)} className="text-stone-400 hover:text-stone-900 text-sm font-bold cursor-pointer">✕</button>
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

      {/* CAMERA SNAP MODAL FOR DESKTOP & MOBILE */}
      <CameraSnapModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        onCapture={handleCameraCapture}
      />

      {/* HIGH-RES CARD DOWNLOAD MODAL (Bypasses all iframe sandbox restrictions) */}
      {downloadModalUrl && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-stone-200 rounded-3xl p-6 max-w-xl w-full space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2 text-stone-900 font-bold text-base">
                <Download size={18} className="text-amber-500" />
                <span>Your HD E-Card is Ready!</span>
              </div>
              <button
                type="button"
                onClick={() => setDownloadModalUrl(null)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-500 hover:text-stone-900 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-stone-600 font-light leading-relaxed">
              If your browser or sandbox blocked the auto-download, click <strong>"Open Image in New Tab"</strong> or long-press / right-click the image below to save it directly to your device!
            </p>

            <div className="bg-stone-100 p-3 rounded-2xl border border-stone-200/80 flex items-center justify-center overflow-hidden">
              <img
                src={downloadModalUrl}
                alt="High-Resolution Generated PreciousWishes E-Card"
                className="max-h-[50vh] object-contain rounded-xl shadow-md border border-stone-200/60"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const newTab = window.open();
                  if (newTab) {
                    newTab.document.write(`<title>PreciousWishes Card HD</title><body style="margin:0;background:#111;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="${downloadModalUrl}" style="max-width:100%;height:auto;margin:auto;" /></body>`);
                  }
                }}
                className="px-4 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
              >
                <ExternalLink size={14} />
                <span>Open Image in New Tab</span>
              </button>

              <a
                href={downloadModalUrl}
                download="preciouswishes_card_hd.png"
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-black shadow-md transition cursor-pointer flex items-center gap-1.5"
              >
                <Download size={14} />
                <span>Save PNG File</span>
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
