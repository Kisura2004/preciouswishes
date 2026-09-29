import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  Search,
  Camera,
  Upload,
  Undo2,
  Redo2,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Minus,
  ExternalLink,
  X,
  Cake as CakeIcon,
  LayoutTemplate,
  Sparkles,
  HelpCircle,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Layers,
  BringToFront,
  SendToBack,
  Copy,
  Crop,
  SlidersHorizontal,
  PlusCircle,
  RotateCw,
  RefreshCw,
  Eye,
  Play,
  Square,
  Volume2
} from 'lucide-react';
import { ColorAndStyleStudio } from '../components/ColorAndStyleStudio';
import { RatioIcon } from '../components/RatioIcon';
import { HelpTooltip } from '../components/HelpTooltip';
import { BirthdayCakePicker } from '../components/BirthdayCakePicker';
import { OccasionIcon } from '../components/OccasionIcon';
import { CardDesign, CardElement, CardOccasion, UserPhoto } from '../types';
import { 
  OCCASIONS_LIST, 
  QUICK_BUILD_TEMPLATES, 
  FONTS_LIST, 
  TEXT_GRADIENTS,
  PRESET_BACKGROUND_IMAGES,
  STOCK_PHOTOS_GALLERY,
  STICKERS_GALLERY, 
  RATIO_PROFILES, 
  BIRTHDAY_CAKES_LIST 
} from '../constants';
import { MELODIES, globalSynth } from '../utils/audioSynth';
import CardWorkspace from '../components/CardWorkspace';
import CardOpeningSimulation from '../components/CardOpeningSimulation';
import { CameraSnapModal } from '../components/CameraSnapModal';
import { CropImageModal } from '../components/CropImageModal';
import { compressImageBase64, getImageDimensions } from '../utils';
import { exportCardAsImage, CardExportResult } from '../utils/cardExporter';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { db, doc, setDoc } from '../lib/firebase';
import EmojiImage from '../components/EmojiImage';

type StudioPanelTab = 'inspector' | 'text' | 'photos' | 'graphics' | 'style' | 'audio' | 'templates';

export default function Create() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Active Studio Settings Tab (Right Panel)
  const [activePanelTab, setActivePanelTab] = useState<StudioPanelTab>('inspector');

  // Preview Mode: 'flat' (Interactive Canvas Studio) or '3D' (Realistic Envelope Simulation)
  const [canvasOption, setCanvasOption] = useState<'flat' | '3D'>('flat');

  // Initial Ratio Picker Dialog (active when starting fresh without template/custom params)
  const [isRatioModalOpen, setIsRatioModalOpen] = useState<boolean>(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const hasTemplate = !!urlParams.get('template');
      const hasOccasion = !!urlParams.get('occasion');
      const hasCustomHandoff = !!sessionStorage.getItem('preciouswishes_custom_design');
      const hasAlreadyChosen = sessionStorage.getItem('preciouswishes_ratio_chosen') === 'true';
      return !hasTemplate && !hasOccasion && !hasCustomHandoff && !hasAlreadyChosen;
    } catch {
      return false;
    }
  });

  // Canvas Zoom Level (1 = 100%, 0.85 = 85%, 1.25 = 125%)
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // Selected element on canvas
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  // Quick build filter & search (for Templates tab)
  const [templateOccasionFilter, setTemplateOccasionFilter] = useState<string>('all');
  const [templateSearchQuery, setTemplateSearchQuery] = useState<string>('');

  // Stock Photos Search & Filter
  const [stockSearchQuery, setStockSearchQuery] = useState<string>('');
  const [stockCategoryFilter, setStockCategoryFilter] = useState<string>('all');

  // Photos tab sub-view: 'stock' | 'upload' | 'cakes'
  const [photosSubView, setPhotosSubView] = useState<'stock' | 'upload' | 'cakes'>('stock');

  // Stickers search & filter
  const [stickerCategoryFilter, setStickerCategoryFilter] = useState<string>('all');

  // Camera & Crop Modal State
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [croppingImageEl, setCroppingImageEl] = useState<CardElement | null>(null);

  // Audio previewing state in soundtrack tab
  const [previewingTrackId, setPreviewingTrackId] = useState<string | null>(null);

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
  const [downloadMeta, setDownloadMeta] = useState<CardExportResult | null>(null);
  const [downloadExportMode, setDownloadExportMode] = useState<'flat' | 'fold' | 'cover'>('fold');
  const [isExportingImage, setIsExportingImage] = useState<boolean>(false);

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
        y: 20,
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
        id: 'init_cake',
        type: 'image',
        x: 50,
        y: 50,
        width: 170,
        height: 120,
        rotation: 0,
        zIndex: 2,
        src: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=80',
        name: 'Chocolate Ganache & Berry Cake',
        aspectRatio: 'landscape',
        borderRadius: 12
      },
      {
        id: 'init_msg',
        type: 'text',
        x: 50,
        y: 80,
        rotation: 0,
        zIndex: 3,
        text: 'Wishing you a joyful day filled with laughter, warm smiles, and endless happiness!',
        fontFamily: 'font-sans',
        fontSize: 15,
        color: '#44403c',
        align: 'center'
      }
    ]
  });

  // Automatically switch inspector tab to active element when selected
  useEffect(() => {
    if (selectedElementId) {
      setActivePanelTab('inspector');
    }
  }, [selectedElementId]);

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

  const handleSelectRatioAndGoToCanvas = (ratioKey: 'portrait' | 'landscape' | 'square') => {
    setDesign((prev) => ({ ...prev, aspectRatio: ratioKey }));
    try {
      sessionStorage.setItem('preciouswishes_ratio_chosen', 'true');
    } catch {}
    setIsRatioModalOpen(false);
    setCanvasOption('flat');
    setSelectedElementId(null);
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

  // SEO Setup
  useDocumentMetadata({
    title: "Card Design Studio - Professional E-Card Editor",
    description: "Design customized digital greeting cards with interactive preview, typography, custom colors, photo assets, and high-resolution export.",
    keywords: "card editor, greeting card studio, custom ecard designer, birthday card maker",
  });

  // Handle URL params and Gallery custom card handoff
  useEffect(() => {
    try {
      const galleryDesignStr = sessionStorage.getItem('preciouswishes_custom_design');
      if (galleryDesignStr) {
        sessionStorage.removeItem('preciouswishes_custom_design');
        const customDesign = JSON.parse(galleryDesignStr);
        if (customDesign && typeof customDesign === 'object') {
          setDesignState(customDesign);
          window.scrollTo({ top: 0, behavior: 'instant' });
          return;
        }
      }
    } catch (e) {
      console.warn('Could not parse gallery custom design from sessionStorage:', e);
    }

    const templateId = searchParams.get('template');
    const occasionParam = searchParams.get('occasion');

    if (templateId) {
      const match = QUICK_BUILD_TEMPLATES.find(t => t.id === templateId);
      if (match) {
        const loadedDesign = JSON.parse(JSON.stringify(match.design));
        loadedDesign.aspectRatio = loadedDesign.aspectRatio || 'portrait';
        setDesignState(loadedDesign);
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
    }

    if (occasionParam) {
      const templatesForOccasion = QUICK_BUILD_TEMPLATES.filter(t => t.occasion === occasionParam);
      if (templatesForOccasion.length > 0) {
        const loadedDesign = JSON.parse(JSON.stringify(templatesForOccasion[0].design));
        loadedDesign.aspectRatio = loadedDesign.aspectRatio || 'portrait';
        setDesignState(loadedDesign);
      } else {
        setDesignState(prev => ({ ...prev, occasion: occasionParam as CardOccasion, aspectRatio: 'portrait' }));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [searchParams]);

  // Filter templates
  const filteredTemplates = QUICK_BUILD_TEMPLATES.filter((tpl) => {
    const matchesOccasion = templateOccasionFilter === 'all' || tpl.occasion === templateOccasionFilter;
    if (!templateSearchQuery.trim()) return matchesOccasion;

    const rawQuery = templateSearchQuery.toLowerCase().trim();
    const stopwords = ['a', 'an', 'the', 'for', 'to', 'my', 'our', 'is', 'and'];
    const tokens = rawQuery.split(/\s+/).filter(w => !stopwords.includes(w));
    const effectiveTokens = tokens.length > 0 ? tokens : [rawQuery];

    const searchableText = `${tpl.title} ${tpl.tag} ${tpl.description} ${tpl.occasion} ${(tpl.keywords || []).join(' ')}`.toLowerCase();
    return matchesOccasion && effectiveTokens.every(token => searchableText.includes(token));
  });

  const handleAddNewText = (type: 'heading' | 'subheading' | 'body' = 'body') => {
    const textId = 'txt_' + Math.random().toString(36).substring(2, 9);
    let sampleText = 'Write personal wish message...';
    let fontSize = 18;
    let bold = false;

    if (type === 'heading') {
      sampleText = 'HAPPY BIRTHDAY!';
      fontSize = 32;
      bold = true;
    } else if (type === 'subheading') {
      sampleText = 'To the sweetest person';
      fontSize = 22;
      bold = true;
    }

    const newText: CardElement = {
      id: textId,
      type: 'text',
      x: 50,
      y: 50,
      width: type === 'heading' ? 360 : 280,
      rotation: 0,
      zIndex: design.elements.length + 1,
      text: sampleText,
      fontFamily: type === 'heading' ? 'font-serif' : 'font-sans',
      fontSize,
      bold,
      color: '#1c1917',
      align: 'center'
    };
    setDesign({ ...design, elements: [...design.elements, newText] });
    setSelectedElementId(textId);
    setActivePanelTab('inspector');
  };

  const handleAddSticker = (emoji: string) => {
    const stkId = 'stk_' + Math.random().toString(36).substring(2, 9);
    const newSticker: CardElement = {
      id: stkId,
      type: 'sticker',
      x: 50 + (Math.random() * 16 - 8),
      y: 50 + (Math.random() * 16 - 8),
      width: 50,
      height: 50,
      rotation: Math.random() * 20 - 10,
      zIndex: design.elements.length + 1,
      src: emoji,
      fontSize: 44
    };
    setDesign({ ...design, elements: [...design.elements, newSticker] });
    setSelectedElementId(stkId);
    setActivePanelTab('inspector');
  };

  const handlePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const rawDataUrl = event.target?.result as string;
      if (!rawDataUrl) return;

      const compressed = await compressImageBase64(rawDataUrl, 500, 0.75);
      const { aspectRatio } = await getImageDimensions(compressed);

      const photoId = 'uphoto_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
      const newPhoto: UserPhoto = {
        id: photoId,
        title: file.name || 'Uploaded Photo',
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
      setActivePanelTab('inspector');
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
    setActivePanelTab('inspector');
  };

  const handleApplyCrop = (croppedDataUrl: string, width?: number, height?: number) => {
    if (!croppingImageEl) return;
    const updated = design.elements.map((item) => {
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
    setDesign({ ...design, elements: updated }, true);
    setCroppingImageEl(null);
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

    const cleanDesign = JSON.parse(JSON.stringify(design));

    if (cleanDesign.backgroundImage && cleanDesign.backgroundImage.startsWith('data:image')) {
      cleanDesign.backgroundImage = await compressImageBase64(cleanDesign.backgroundImage, 500, 0.75);
    }
    if (cleanDesign.coverImage && cleanDesign.coverImage.startsWith('data:image')) {
      cleanDesign.coverImage = await compressImageBase64(cleanDesign.coverImage, 500, 0.75);
    }
    if (cleanDesign.coverStampImage && cleanDesign.coverStampImage.startsWith('data:image')) {
      cleanDesign.coverStampImage = await compressImageBase64(cleanDesign.coverStampImage, 180, 0.85);
    }
    if (Array.isArray(cleanDesign.elements)) {
      for (let i = 0; i < cleanDesign.elements.length; i++) {
        const el = cleanDesign.elements[i];
        if (el.type === 'image' && el.src && el.src.startsWith('data:image')) {
          el.src = await compressImageBase64(el.src, 500, 0.75);
        }
      }
    }

    const shortUrl = `${baseHost}/c/${shortId}`;

    try {
      await setDoc(doc(db, 'shared_cards', shortId), {
        id: shortId,
        design: cleanDesign,
        createdAt: new Date().toISOString()
      });
    } catch (fbErr) {
      console.warn('Firebase direct save warning:', fbErr);
    }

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

  const executeDownloadImage = async (modeOverride?: 'flat' | 'fold' | 'cover') => {
    setSelectedElementId(null);
    setIsExportingImage(true);

    try {
      const mode = modeOverride !== undefined ? modeOverride : (canvasOption === '3D' ? 'fold' : 'flat');
      setDownloadExportMode(mode);
      const result = await exportCardAsImage(design, { mode, scale: 2.0 });

      setDownloadModalUrl(result.dataUrl);
      setDownloadMeta(result);

      try {
        const a = document.createElement('a');
        a.download = result.filename;
        a.href = result.dataUrl;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } catch (clickErr) {
        console.warn('Direct download link click intercepted by sandbox, modal preview activated:', clickErr);
      }
    } catch (err) {
      console.error('Failed to render card canvas image:', err);
      setCustomAlert({ title: 'Download Notice', message: 'You can right-click or long-press the card preview to save it directly!' });
    } finally {
      setIsExportingImage(false);
    }
  };

  // Selected element lookup
  const selectedElement = design.elements.find(el => el.id === selectedElementId);

  // Occasion info
  const currentOccasionObj = OCCASIONS_LIST.find(o => o.id === design.occasion) || OCCASIONS_LIST[0];

  return (
    <div className="h-[100dvh] w-full max-w-full flex flex-col font-sans select-none overflow-hidden bg-stone-100 text-stone-900">
      
      {/* 1. TOP HEADER WITH REAL-TIME ACTIONS */}
      <header className="bg-white border-b border-stone-200/90 px-2 sm:px-4 md:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-1 sm:gap-3 shrink-0 z-30 shadow-xs w-full max-w-full">
        
        {/* Left: Back & Card Occasion & Ratio */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0 min-w-0">
          <button 
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-stone-900 py-1.5 px-1.5 sm:px-2 rounded-lg hover:bg-stone-100 transition cursor-pointer shrink-0"
            title="Return to Home"
          >
            <ChevronLeft size={16} />
            <span className="hidden sm:inline">Home</span>
          </button>

          <div className="h-4 w-px bg-stone-200 hidden sm:block shrink-0" />

          {/* Occasion Selector Pill with OccasionIcon */}
          <div className="flex items-center gap-1 shrink-0" title={`Card Occasion: ${currentOccasionObj.label}`}>
            <span className="text-xs font-bold text-stone-900 flex items-center gap-1 font-serif">
              <OccasionIcon id={design.occasion || 'birthday'} size={14} className="text-amber-600 shrink-0" />
              <span className="hidden md:inline">{currentOccasionObj.label} Card</span>
            </span>
          </div>

          <div className="h-4 w-px bg-stone-200 hidden lg:block shrink-0" />

          {/* Aspect Ratio Selector - visible on lg+ screens; on smaller screens ratio is accessible via inspector & canvas footer */}
          <div className="hidden lg:flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200 shrink-0" title="Select Card Aspect Ratio">
            {(['portrait', 'landscape', 'square'] as const).map((ratioKey) => (
              <button
                key={ratioKey}
                type="button"
                onClick={() => handleSelectRatioAndGoToCanvas(ratioKey)}
                className={`p-1 sm:px-2 sm:py-1 rounded-lg text-xs font-bold capitalize transition cursor-pointer flex items-center gap-1 ${
                  (design.aspectRatio || 'portrait') === ratioKey
                    ? 'bg-amber-400 text-stone-950 shadow-3xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
                title={`Aspect ratio: ${ratioKey} - Switch to ratio and preview canvas`}
              >
                <RatioIcon ratio={ratioKey} className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xl:inline">{ratioKey}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Center: View Switcher (Studio Canvas vs 3D Simulation) */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <div className="flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200 shrink-0">
            <button
              type="button"
              onClick={() => setCanvasOption('flat')}
              className={`px-1.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                canvasOption === 'flat' 
                  ? 'bg-stone-900 text-white shadow-xs' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="Live Interactive Editing Canvas"
            >
              <Layers size={13} />
              <span className="hidden sm:inline">Studio Canvas</span>
              <span className="sm:hidden text-[10px] xs:text-[11px]">Canvas</span>
            </button>
            <button
              type="button"
              onClick={() => setCanvasOption('3D')}
              className={`px-1.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                canvasOption === '3D' 
                  ? 'bg-stone-900 text-white shadow-xs' 
                  : 'text-stone-600 hover:text-stone-900'
              }`}
              title="Interactive 3D Envelope Simulation"
            >
              <Eye size={13} />
              <span className="hidden sm:inline">3D Simulation</span>
              <span className="sm:hidden text-[10px] xs:text-[11px]">3D</span>
            </button>
          </div>
        </div>

        {/* Right: History (Undo/Redo) & Canvas Zoom controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0 ml-auto z-10">
          {/* Undo / Redo */}
          <div className="flex items-center gap-0.5 bg-stone-100 p-0.5 rounded-xl border border-stone-200 shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyPast.length === 0}
              className={`p-1 sm:p-1.5 rounded-lg text-xs font-bold transition ${
                historyPast.length > 0 
                  ? 'text-stone-800 hover:bg-white hover:shadow-3xs cursor-pointer' 
                  : 'text-stone-300 cursor-not-allowed'
              }`}
              title="Undo last edit (Cmd/Ctrl + Z)"
            >
              <Undo2 size={13} />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyFuture.length === 0}
              className={`p-1 sm:p-1.5 rounded-lg text-xs font-bold transition ${
                historyFuture.length > 0 
                  ? 'text-stone-800 hover:bg-white hover:shadow-3xs cursor-pointer' 
                  : 'text-stone-300 cursor-not-allowed'
              }`}
              title="Redo edit (Cmd/Ctrl + Y)"
            >
              <Redo2 size={13} />
            </button>
          </div>

          {/* Zoom controls (hidden on mobile, visible on desktop/tablet) */}
          <div className="hidden md:flex items-center gap-1 bg-stone-100 p-0.5 rounded-xl border border-stone-200 shrink-0">
            <button
              type="button"
              onClick={() => setZoomLevel(prev => Math.max(0.4, Number((prev - 0.25).toFixed(2))))}
              className="p-1 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-white transition cursor-pointer"
              title="Zoom out canvas (-)"
            >
              <ZoomOut size={13} />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(1)}
              className="px-2 py-0.5 text-[11px] font-mono font-bold text-stone-700 hover:bg-white rounded transition"
              title="Reset Zoom (Fit to Screen)"
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(prev => Math.min(3.0, Number((prev + 0.25).toFixed(2))))}
              className="p-1 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-white transition cursor-pointer"
              title="Zoom in canvas (+)"
            >
              <ZoomIn size={13} />
            </button>
          </div>
        </div>

      </header>

      {/* 2. SPLIT WORKSPACE: PREVIEW CANVAS ON LEFT, RELEVANT SETTINGS ON RIGHT */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        
        {/* ======================================================== */}
        {/* INTERACTIVE PREVIEW & EDITING CANVAS STAGE (Top on mobile, Right on PC) */}
        {/* ======================================================== */}
        <section 
          aria-label="Live interactive card canvas preview"
          className="order-1 lg:order-2 flex-1 lg:h-full h-[47vh] sm:h-[49vh] min-h-[260px] max-h-[52vh] lg:max-h-none w-full min-w-0 bg-[#f3f1ec] relative flex flex-col overflow-hidden border-b lg:border-b-0 border-stone-200"
        >
          {/* CANVA-LIKE CONTEXTUAL EDITING RIBBON DOCKED ABOVE CANVAS */}
          <div className="px-2.5 sm:px-4 py-1.5 sm:py-2 bg-white/95 backdrop-blur-md border-b border-stone-200/90 flex items-center justify-between gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none z-20 shrink-0 min-h-[40px] sm:min-h-[44px]">
            {selectedElement ? (
              /* DOCKED CANVA-STYLE ELEMENT CONTROLS */
              <div className="flex items-center gap-2 flex-nowrap w-full">
                {/* Element Badge */}
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md bg-stone-900 text-amber-400 font-mono shrink-0 flex items-center gap-1">
                  {selectedElement.type === 'text' && <Type size={11} />}
                  {selectedElement.type === 'image' && <ImageIcon size={11} />}
                  {selectedElement.type === 'sticker' && <Sparkles size={11} />}
                  <span>{selectedElement.type}</span>
                </span>

                <div className="h-4 w-px bg-stone-200 shrink-0" />

                {/* TEXT SPECIFIC CANVA CONTROLS */}
                {selectedElement.type === 'text' && (
                  <div className="flex items-center gap-1.5 flex-nowrap shrink-0">
                    {/* Font Dropdown */}
                    <select
                      value={selectedElement.fontFamily || 'font-sans'}
                      onChange={(e) => {
                        const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, fontFamily: e.target.value } : item);
                        setDesign({ ...design, elements: updated });
                      }}
                      className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-xs font-semibold text-stone-800 cursor-pointer max-w-[130px] truncate"
                      title="Font Family"
                    >
                      {FONTS_LIST.map(f => (
                        <option key={f.id} value={f.id}>{f.label.split('(')[0].trim()}</option>
                      ))}
                    </select>

                    {/* Font Size Minus / Plus */}
                    <div className="flex items-center bg-stone-100 rounded-lg border border-stone-200 p-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          const cur = selectedElement.fontSize || 16;
                          const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, fontSize: Math.max(10, cur - 2) } : item);
                          setDesign({ ...design, elements: updated });
                        }}
                        className="p-1 hover:bg-white rounded text-stone-700 transition"
                        title="Decrease text size"
                      >
                        <Minus size={11} />
                      </button>
                      <span className="px-1.5 text-xs font-mono font-bold text-stone-800 min-w-[24px] text-center">
                        {selectedElement.fontSize || 16}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const cur = selectedElement.fontSize || 16;
                          const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, fontSize: Math.min(80, cur + 2) } : item);
                          setDesign({ ...design, elements: updated });
                        }}
                        className="p-1 hover:bg-white rounded text-stone-700 transition"
                        title="Increase text size"
                      >
                        <Plus size={11} />
                      </button>
                    </div>

                    {/* Text Color Swatch */}
                    <div className="flex items-center bg-stone-100 px-1.5 py-0.5 rounded-lg border border-stone-200" title="Text Color">
                      <input
                        type="color"
                        value={selectedElement.color || '#1c1917'}
                        onChange={(e) => {
                          const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, color: e.target.value, textGradient: undefined } : item);
                          setDesign({ ...design, elements: updated });
                        }}
                        className="h-6 w-6 rounded border-0 bg-transparent cursor-pointer p-0"
                      />
                    </div>

                    {/* Bold & Italic */}
                    <button
                      type="button"
                      onClick={() => {
                        const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, bold: !item.bold } : item);
                        setDesign({ ...design, elements: updated });
                      }}
                      className={`p-1.5 rounded-lg text-xs font-bold transition ${
                        selectedElement.bold ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                      title="Toggle Bold"
                    >
                      <Bold size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, italic: !item.italic } : item);
                        setDesign({ ...design, elements: updated });
                      }}
                      className={`p-1.5 rounded-lg text-xs font-bold transition ${
                        selectedElement.italic ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                      title="Toggle Italic"
                    >
                      <Italic size={13} />
                    </button>

                    {/* Alignment */}
                    <div className="flex items-center bg-stone-100 p-0.5 rounded-lg border border-stone-200">
                      {(['left', 'center', 'right'] as const).map(align => (
                        <button
                          key={align}
                          type="button"
                          onClick={() => {
                            const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, align } : item);
                            setDesign({ ...design, elements: updated });
                          }}
                          className={`p-1 rounded text-xs transition ${
                            (selectedElement.align || 'center') === align ? 'bg-white shadow-3xs text-stone-900 font-bold' : 'text-stone-500 hover:text-stone-800'
                          }`}
                          title={`Align ${align}`}
                        >
                          {align === 'left' && <AlignLeft size={13} />}
                          {align === 'center' && <AlignCenter size={13} />}
                          {align === 'right' && <AlignRight size={13} />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* IMAGE SPECIFIC CANVA CONTROLS */}
                {selectedElement.type === 'image' && (
                  <div className="flex items-center gap-1.5 flex-nowrap shrink-0">
                    <button
                      type="button"
                      onClick={() => setCroppingImageEl(selectedElement)}
                      className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition shadow-3xs"
                    >
                      <Crop size={12} />
                      <span>Crop Photo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActivePanelTab('photos');
                        setPhotosSubView('cakes');
                      }}
                      className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-stone-950 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition shadow-3xs"
                    >
                      <CakeIcon size={12} />
                      <span>Cakes</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActivePanelTab('photos');
                        setPhotosSubView('upload');
                      }}
                      className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition border border-stone-200"
                    >
                      <Upload size={12} />
                      <span>Replace</span>
                    </button>
                  </div>
                )}

                {/* STICKER SPECIFIC CONTROLS */}
                {selectedElement.type === 'sticker' && (
                  <div className="flex items-center gap-1 bg-stone-100 rounded-lg border border-stone-200 p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const cur = selectedElement.fontSize || 40;
                        const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, fontSize: Math.max(20, cur - 6) } : item);
                        setDesign({ ...design, elements: updated });
                      }}
                      className="p-1 hover:bg-white rounded text-stone-700 transition"
                      title="Decrease sticker size"
                    >
                      <Minus size={11} />
                    </button>
                    <span className="px-1 text-xs font-mono font-bold text-stone-700">Size</span>
                    <button
                      type="button"
                      onClick={() => {
                        const cur = selectedElement.fontSize || 40;
                        const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, fontSize: Math.min(120, cur + 6) } : item);
                        setDesign({ ...design, elements: updated });
                      }}
                      className="p-1 hover:bg-white rounded text-stone-700 transition"
                      title="Increase sticker size"
                    >
                      <Plus size={11} />
                    </button>
                  </div>
                )}

                <div className="h-4 w-px bg-stone-200 shrink-0" />

                {/* COMMON ACTIONS: FORWARD, BACK, DUPLICATE, DELETE */}
                <div className="flex items-center gap-1 flex-nowrap ml-2 sm:ml-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const maxZ = Math.max(...design.elements.map(e => e.zIndex || 0), 1);
                      const updated = design.elements.map(e => e.id === selectedElement.id ? { ...e, zIndex: maxZ + 1 } : e);
                      setDesign({ ...design, elements: updated });
                    }}
                    className="p-1.5 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition cursor-pointer"
                    title="Bring Forward / To Front"
                  >
                    <BringToFront size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const minZ = Math.min(...design.elements.map(e => e.zIndex || 0), 1);
                      const updated = design.elements.map(e => e.id === selectedElement.id ? { ...e, zIndex: Math.max(1, minZ - 1) } : e);
                      setDesign({ ...design, elements: updated });
                    }}
                    className="p-1.5 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition cursor-pointer"
                    title="Send Backward / To Back"
                  >
                    <SendToBack size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const dupId = 'el_' + Date.now();
                      const dupEl = {
                        ...selectedElement,
                        id: dupId,
                        x: Math.min(90, (selectedElement.x || 50) + 4),
                        y: Math.min(90, (selectedElement.y || 50) + 4),
                        zIndex: design.elements.length + 1
                      };
                      setDesign({ ...design, elements: [...design.elements, dupEl] });
                      setSelectedElementId(dupId);
                    }}
                    className="p-1.5 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition cursor-pointer"
                    title="Duplicate Element"
                  >
                    <Copy size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const updated = design.elements.filter(e => e.id !== selectedElement.id);
                      setDesign({ ...design, elements: updated });
                      setSelectedElementId(null);
                    }}
                    className="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                    title="Delete Element"
                  >
                    <Trash2 size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedElementId(null)}
                    className="ml-1 text-[11px] font-bold text-stone-500 hover:text-stone-900 px-2 py-1 rounded hover:bg-stone-100 cursor-pointer"
                    title="Deselect element"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              /* DOCKED CANVA-STYLE CARD CANVAS CONTROLS (When nothing selected) */
              <div className="flex items-center justify-between gap-3 w-full">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-stone-600 uppercase font-bold flex items-center gap-1.5">
                    <SlidersHorizontal size={13} className="text-amber-600" />
                    <span>Card Canvas</span>
                  </span>
                  <span className="text-stone-300">•</span>
                  <span className="text-[11px] text-stone-500 hidden md:inline">
                    Click any element on the card to edit, move, or resize
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Aspect Ratio Selector Pills */}
                  <div className="flex items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200">
                    {(['portrait', 'landscape', 'square'] as const).map((ratioKey) => (
                      <button
                        key={ratioKey}
                        type="button"
                        onClick={() => handleSelectRatioAndGoToCanvas(ratioKey)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize transition cursor-pointer flex items-center gap-1 ${
                          (design.aspectRatio || 'portrait') === ratioKey
                            ? 'bg-amber-400 text-stone-950 shadow-3xs'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                        title={`Aspect ratio: ${ratioKey}`}
                      >
                        <RatioIcon ratio={ratioKey} className="w-3 h-3" />
                        <span className="hidden sm:inline">{ratioKey}</span>
                      </button>
                    ))}
                  </div>

                  {/* Camera Snap Shortcut */}
                  <button
                    type="button"
                    onClick={() => setIsCameraModalOpen(true)}
                    className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-[11px] font-bold flex items-center gap-1 border border-stone-200 transition cursor-pointer"
                    title="Snap camera photo directly into card"
                  >
                    <Camera size={12} />
                    <span className="hidden sm:inline">Camera</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* MAIN INTERACTIVE CARD STAGE */}
          <div className="flex-1 w-full h-full min-h-0 flex items-center justify-center p-1.5 sm:p-4 md:p-6 overflow-hidden relative">
            {canvasOption === 'flat' ? (
              <CardWorkspace
                design={design}
                onUpdateDesign={setDesign}
                selectedElementId={selectedElementId}
                onSelectElement={(id) => {
                  setSelectedElementId(id);
                  if (id) {
                    setActivePanelTab('inspector');
                  }
                }}
                onRequestCakesTab={() => {
                  setActivePanelTab('photos');
                  setPhotosSubView('cakes');
                }}
                hideToolbar={true}
                userZoom={zoomLevel}
                onZoomChange={setZoomLevel}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-start sm:justify-center overflow-y-auto overflow-x-hidden p-1 sm:p-3">
                <CardOpeningSimulation 
                  design={design} 
                  onUpdateDesign={setDesign} 
                  userZoom={zoomLevel}
                  onZoomChange={setZoomLevel}
                  onRequestShare={generateShareableLink}
                  onRequestDownload={() => executeDownloadImage()}
                />
              </div>
            )}
          </div>

          {/* CANVAS STATUS FOOTER: EXCLUSIVE BOTTOM ACTION BAR */}
          <div className="px-3 sm:px-4 py-2 bg-white border-t border-stone-200/90 flex items-center justify-between text-xs text-stone-600 z-10 shrink-0 gap-2 shadow-2xs">
            <div className="flex items-center gap-1.5 shrink-0 truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="truncate font-semibold text-stone-700 text-xs">
                {canvasOption === 'flat' ? 'Live Canvas' : '3D Simulation'}
                <span className="hidden sm:inline font-normal text-stone-500"> • {RATIO_PROFILES[design.aspectRatio || 'portrait']?.name}</span>
              </span>
            </div>
            
            {/* Download & Share Buttons below the canvas */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => executeDownloadImage()}
                disabled={isExportingImage}
                aria-label="Download card design as PNG image"
                className="px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs font-bold transition flex items-center gap-1 sm:gap-1.5 cursor-pointer border border-stone-200 shadow-3xs active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
                title="Download HD PNG card image"
              >
                <Download size={13} className={isExportingImage ? 'animate-bounce text-amber-500 shrink-0' : 'text-stone-700 shrink-0'} />
                <span className="hidden sm:inline">{isExportingImage ? 'Exporting...' : 'Download Card'}</span>
                <span className="sm:hidden">{isExportingImage ? '...' : 'Download'}</span>
              </button>

              <button
                type="button"
                onClick={() => generateShareableLink()}
                aria-label="Share card with a private web link"
                className="px-3 sm:px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-stone-950 text-xs font-black tracking-wide transition flex items-center gap-1 sm:gap-1.5 cursor-pointer shadow-sm hover:shadow-md border border-amber-300/80 active:scale-95 shrink-0"
                title="Generate private web link to share your card"
              >
                <Send size={12} className="text-stone-950 shrink-0" />
                <span>Share Link</span>
              </button>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* STUDIO CONTROLS & ASSETS (Left on PC, Bottom on mobile)  */}
        {/* ======================================================== */}
        <aside 
          aria-label="Studio tools and inspector settings"
          className="order-2 lg:order-1 flex-1 lg:flex-none w-full lg:w-[390px] xl:w-[430px] lg:h-full bg-white border-r-0 lg:border-r border-stone-200/90 flex flex-col shadow-lg z-20 shrink-0 overflow-hidden"
        >
          {/* TOP STUDIO NAVIGATION TABS (High-quality Lucide icons) */}
          <div className="px-3 pt-2.5 sm:pt-3 border-b border-stone-200/90 bg-stone-50/70 shrink-0">
            <div className="flex gap-1 overflow-x-auto scrollbar-none pb-2.5">
              {[
                { id: 'inspector' as StudioPanelTab, label: 'Inspector', icon: SlidersHorizontal },
                { id: 'text' as StudioPanelTab, label: 'Text', icon: Type },
                { id: 'photos' as StudioPanelTab, label: 'Photos', icon: ImageIcon },
                { id: 'graphics' as StudioPanelTab, label: 'Graphics', icon: Sparkles },
                { id: 'style' as StudioPanelTab, label: 'Paper & Color', icon: Palette },
                { id: 'audio' as StudioPanelTab, label: 'Soundtrack', icon: Music },
                { id: 'templates' as StudioPanelTab, label: 'Templates', icon: LayoutTemplate },
              ].map((tab) => {
                const isActive = activePanelTab === tab.id;
                const Icon = tab.icon;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActivePanelTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-stone-900 text-white shadow-xs'
                        : 'bg-white border border-stone-200 text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                    }`}
                  >
                    <Icon size={14} className={isActive ? 'text-amber-400' : 'text-stone-400'} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* PANEL SCROLLABLE CONTENT BODY */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* 1. INSPECTOR TAB (Adapts to selected element, or shows Card Canvas properties if none selected) */}
            {activePanelTab === 'inspector' && (
              <div className="space-y-4 text-left">
                {selectedElement ? (
                  /* Element-Specific Controls */
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-amber-400 text-stone-950 font-mono">
                          {selectedElement.type === 'text' ? 'Text Element' : selectedElement.type === 'image' ? 'Photo Element' : 'Sticker Graphic'}
                        </span>
                        <h4 className="text-xs font-bold text-stone-900 truncate max-w-[180px]">
                          {selectedElement.type === 'text' ? (selectedElement.text?.slice(0, 24) || 'Text') : selectedElement.name || 'Photo Asset'}
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedElementId(null)}
                        className="text-xs text-stone-500 hover:text-stone-900 font-semibold cursor-pointer"
                      >
                        Deselect
                      </button>
                    </div>

                    {/* Text Element Inspector */}
                    {selectedElement.type === 'text' && (
                      <div className="space-y-3.5">
                        <div>
                          <label className="text-[10px] font-bold text-stone-400 uppercase font-mono block mb-1">Text Message</label>
                          <textarea
                            rows={3}
                            value={selectedElement.text || ''}
                            onChange={(e) => {
                              const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, text: e.target.value } : item);
                              setDesign({ ...design, elements: updated });
                            }}
                            className="w-full rounded-xl border border-stone-200 bg-stone-50/70 p-3 text-xs text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 font-medium"
                            placeholder="Type text message..."
                          />
                        </div>

                        {/* Typography: Font Family & Size */}
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-[10px] font-bold text-stone-400 uppercase font-mono block mb-1">Font Family</label>
                            <select
                              value={selectedElement.fontFamily || 'font-sans'}
                              onChange={(e) => {
                                const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, fontFamily: e.target.value } : item);
                                setDesign({ ...design, elements: updated });
                              }}
                              className="w-full rounded-xl border border-stone-200 bg-white p-2 text-xs text-stone-800 font-bold cursor-pointer"
                            >
                              {FONTS_LIST.map((f) => (
                                <option key={f.id} value={f.id}>
                                  {f.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label className="text-[10px] font-bold text-stone-400 uppercase font-mono">Font Size</label>
                              <span className="text-[10px] font-mono text-stone-500 font-bold">{selectedElement.fontSize || 16} px</span>
                            </div>
                            <input
                              type="range"
                              min={10}
                              max={72}
                              value={selectedElement.fontSize || 16}
                              onChange={(e) => {
                                const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, fontSize: Number(e.target.value) } : item);
                                setDesign({ ...design, elements: updated });
                              }}
                              className="w-full accent-amber-500 cursor-pointer"
                            />
                          </div>
                        </div>

                        {/* Text Styling: Bold, Italic, Alignment & Color */}
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-1 bg-stone-100 p-0.5 rounded-xl border border-stone-200">
                            <button
                              type="button"
                              onClick={() => {
                                const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, bold: !item.bold } : item);
                                setDesign({ ...design, elements: updated });
                              }}
                              className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                selectedElement.bold ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-200'
                              }`}
                              title="Bold"
                            >
                              <Bold size={13} />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, italic: !item.italic } : item);
                                setDesign({ ...design, elements: updated });
                              }}
                              className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                selectedElement.italic ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-200'
                              }`}
                              title="Italic"
                            >
                              <Italic size={13} />
                            </button>

                            <div className="h-4 w-px bg-stone-300 mx-0.5" />

                            {(['left', 'center', 'right'] as const).map(align => (
                              <button
                                key={align}
                                type="button"
                                onClick={() => {
                                  const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, align } : item);
                                  setDesign({ ...design, elements: updated });
                                }}
                                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  (selectedElement.align || 'center') === align ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-200'
                                }`}
                                title={`Align ${align}`}
                              >
                                {align === 'left' && <AlignLeft size={13} />}
                                {align === 'center' && <AlignCenter size={13} />}
                                {align === 'right' && <AlignRight size={13} />}
                              </button>
                            ))}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <input
                              type="color"
                              value={selectedElement.color || '#1c1917'}
                              onChange={(e) => {
                                const val = e.target.value.toUpperCase();
                                const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, color: val, textGradient: undefined } : item);
                                setDesign({ ...design, elements: updated });
                              }}
                              className="h-8 w-8 rounded-lg border border-stone-300 bg-white p-0.5 cursor-pointer"
                              title="Color"
                            />
                          </div>
                        </div>

                        {/* Text Gradient Presets */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-stone-400 uppercase font-mono block">Text Gradient Presets</label>
                          <div className="flex flex-wrap gap-1">
                            {TEXT_GRADIENTS.map(grad => (
                              <button
                                key={grad.name}
                                type="button"
                                onClick={() => {
                                  const updated = design.elements.map(item => item.id === selectedElement.id ? { 
                                    ...item, 
                                    textGradient: grad.value === 'none' ? undefined : grad.value 
                                  } : item);
                                  setDesign({ ...design, elements: updated });
                                }}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                                  (selectedElement.textGradient || 'none') === grad.value
                                    ? 'border-amber-500 bg-amber-50 text-amber-900'
                                    : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                                }`}
                              >
                                {grad.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Image Element Inspector */}
                    {selectedElement.type === 'image' && (
                      <div className="space-y-3.5">
                        <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl flex items-center gap-3">
                          <img
                            src={selectedElement.src}
                            alt="Selected"
                            className="w-16 h-16 object-cover rounded-xl border border-stone-200"
                          />
                          <div className="flex-1 space-y-1">
                            <span className="text-xs font-bold text-stone-900 block truncate">
                              {selectedElement.name || 'Photo Asset'}
                            </span>
                            <span className="text-[10px] text-stone-500 font-mono block">
                              Dimensions: {selectedElement.width || 160} × {selectedElement.height || 120} px
                            </span>
                          </div>
                        </div>

                        {/* Corner Radius Slider */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-mono font-bold text-stone-500 uppercase">
                            <span>Corner Radius</span>
                            <span>{selectedElement.borderRadius || 0} px</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={32}
                            value={selectedElement.borderRadius || 0}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, borderRadius: val } : item);
                              setDesign({ ...design, elements: updated });
                            }}
                            className="w-full accent-amber-500 cursor-pointer"
                          />
                        </div>

                        {/* Actions */}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setCroppingImageEl(selectedElement)}
                            className="py-2.5 px-3 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-3xs"
                          >
                            <Crop size={14} />
                            <span>Crop Photo</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActivePanelTab('photos');
                              setPhotosSubView('cakes');
                            }}
                            className="py-2.5 px-3 bg-amber-400 hover:bg-amber-300 text-stone-950 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-3xs"
                          >
                            <CakeIcon size={14} />
                            <span>Pick Cake</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Sticker Graphic Inspector */}
                    {selectedElement.type === 'sticker' && (
                      <div className="space-y-3.5">
                        <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl flex items-center justify-center">
                          <div className="text-4xl">
                            <EmojiImage emoji={selectedElement.src || ''} className="w-12 h-12" />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-mono font-bold text-stone-500 uppercase">
                            <span>Graphic Size</span>
                            <span>{selectedElement.fontSize || 40} px</span>
                          </div>
                          <input
                            type="range"
                            min={20}
                            max={100}
                            value={selectedElement.fontSize || 40}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              const updated = design.elements.map(item => item.id === selectedElement.id ? { ...item, fontSize: val } : item);
                              setDesign({ ...design, elements: updated });
                            }}
                            className="w-full accent-amber-500 cursor-pointer"
                          />
                        </div>
                      </div>
                    )}

                    {/* Layer Controls: Front, Back, Duplicate, Delete */}
                    <div className="pt-3 border-t border-stone-200 space-y-2">
                      <label className="text-[10px] font-bold text-stone-400 uppercase font-mono block">Arrange & Actions</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const maxZ = Math.max(...design.elements.map(e => e.zIndex || 0), 1);
                            const updated = design.elements.map(e => e.id === selectedElement.id ? { ...e, zIndex: maxZ + 1 } : e);
                            setDesign({ ...design, elements: updated });
                          }}
                          className="py-2 px-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer border border-stone-200"
                        >
                          <BringToFront size={13} className="text-amber-600" />
                          <span>Front</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const minZ = Math.min(...design.elements.map(e => e.zIndex || 0), 1);
                            const updated = design.elements.map(e => e.id === selectedElement.id ? { ...e, zIndex: Math.max(1, minZ - 1) } : e);
                            setDesign({ ...design, elements: updated });
                          }}
                          className="py-2 px-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer border border-stone-200"
                        >
                          <SendToBack size={13} className="text-amber-600" />
                          <span>Back</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const dupId = 'el_' + Date.now();
                            const dupEl = {
                              ...selectedElement,
                              id: dupId,
                              x: (selectedElement.x || 50) + 4,
                              y: (selectedElement.y || 50) + 4,
                              zIndex: design.elements.length + 1
                            };
                            setDesign({ ...design, elements: [...design.elements, dupEl] });
                            setSelectedElementId(dupId);
                          }}
                          className="py-2 px-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer border border-stone-200"
                        >
                          <Copy size={13} />
                          <span>Duplicate</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const updated = design.elements.filter(e => e.id !== selectedElement.id);
                            setDesign({ ...design, elements: updated });
                            setSelectedElementId(null);
                          }}
                          className="py-2 px-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer border border-rose-200"
                        >
                          <Trash2 size={13} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Canvas / Paper Global Properties (When nothing selected) */
                  <div className="space-y-4">
                    <div className="border-b border-stone-200 pb-2.5">
                      <h4 className="text-xs font-bold text-stone-900 uppercase font-mono tracking-wider">
                        Card Canvas Settings
                      </h4>
                      <p className="text-[11px] text-stone-500 font-normal mt-0.5">
                        Select background paper color, presets, card aspect ratio, or music. Click any item on the card to edit its properties.
                      </p>
                    </div>

                    {/* Share & Download Card Quick Actions */}
                    <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 shadow-2xs space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5 font-serif">
                          <Send size={13} className="text-amber-600" />
                          <span>Share & Export Card</span>
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-200/80 text-amber-950 font-bold">
                          Ready
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 leading-snug">
                        Share a private interactive 3D web link with opening envelope melody, or download an HD PNG image to print or send.
                      </p>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => generateShareableLink()}
                          className="py-2 px-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-stone-950 text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs border border-amber-300 active:scale-95"
                          title="Generate private web link to share your card"
                        >
                          <Send size={12} className="text-stone-950" />
                          <span>Share Link</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => executeDownloadImage()}
                          disabled={isExportingImage}
                          className="py-2 px-3 rounded-xl bg-white hover:bg-stone-50 text-stone-900 border border-stone-200 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs active:scale-95 disabled:opacity-50"
                          title="Save card design as PNG image"
                        >
                          <Download size={12} className={isExportingImage ? 'animate-bounce text-amber-500' : 'text-stone-700'} />
                          <span>{isExportingImage ? 'Exporting...' : 'Download'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Aspect Ratio Selector */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-stone-400 uppercase font-mono block">Card Aspect Ratio</label>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {(['portrait', 'landscape', 'square'] as const).map(ratioKey => (
                          <button
                            key={ratioKey}
                            type="button"
                            onClick={() => handleSelectRatioAndGoToCanvas(ratioKey)}
                            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                              (design.aspectRatio || 'portrait') === ratioKey
                                ? 'bg-amber-100/70 border-amber-400 text-stone-950 font-bold shadow-3xs'
                                : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                            }`}
                          >
                            <RatioIcon ratio={ratioKey} className="w-5 h-5 text-stone-800" />
                            <span className="text-[11px] capitalize">{ratioKey}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Paper & Color Studio shortcut */}
                    <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                      <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                        <Palette size={14} className="text-amber-600" />
                        <span>Background Paper & Colors</span>
                      </span>
                      <p className="text-[11px] text-stone-600 leading-snug">
                        Use our complete color studio with RGB spectrum, gradient presets, and tactile paper overlays.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActivePanelTab('style')}
                        className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-3xs"
                      >
                        Open Color Studio
                      </button>
                    </div>

                    {/* Ambient Melody shortcut */}
                    <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
                      <span className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                        <Music size={14} className="text-amber-600" />
                        <span>Current Audio Melody</span>
                      </span>
                      <p className="text-[11px] text-stone-600">
                        Active track: <strong>{MELODIES[design.musicTrack || 'birthday']?.title || 'Happy Birthday'}</strong>
                      </p>
                      <button
                        type="button"
                        onClick={() => setActivePanelTab('audio')}
                        className="w-full py-2 bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 rounded-xl text-xs font-bold transition cursor-pointer shadow-3xs"
                      >
                        Choose Different Melody
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. TEXT TAB (Add Heading, Subheading, Body Text, Pre-written Wishes) */}
            {activePanelTab === 'text' && (
              <div className="space-y-4 text-left">
                <div className="border-b border-stone-200 pb-2">
                  <h4 className="text-xs font-bold text-stone-900 uppercase font-mono tracking-wider">
                    Add Typography & Messages
                  </h4>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Click to insert custom typography or choose pre-written wishes.
                  </p>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleAddNewText('heading')}
                    className="w-full py-3 px-4 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-serif font-bold transition flex items-center justify-between cursor-pointer shadow-3xs"
                  >
                    <span className="text-base font-black tracking-wide">Add Headline</span>
                    <Plus size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddNewText('subheading')}
                    className="w-full py-2.5 px-4 bg-stone-100 hover:bg-stone-200 text-stone-900 rounded-xl text-xs font-bold transition flex items-center justify-between cursor-pointer border border-stone-200"
                  >
                    <span className="text-sm font-semibold">Add Subheading</span>
                    <Plus size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddNewText('body')}
                    className="w-full py-2 px-4 bg-stone-50 hover:bg-stone-100 text-stone-700 rounded-xl text-xs font-normal transition flex items-center justify-between cursor-pointer border border-stone-200"
                  >
                    <span>Add Body Message</span>
                    <Plus size={13} />
                  </button>
                </div>

                {/* Pre-written Wishes Library */}
                <div className="pt-3 border-t border-stone-200 space-y-2">
                  <span className="text-[10px] font-bold text-stone-500 font-mono uppercase block">
                    Curated Greeting Messages (1-Click Add)
                  </span>
                  {[
                    "Wishing you a day filled with laughter, love, and sweet celebration!",
                    "May all your birthday dreams and heartfelt wishes come true this year!",
                    "Another year older, wiser, and even more wonderful. Happy Birthday!",
                    "Sending you the warmest hugs and sweetest smiles on your special milestone!",
                    "Thank you for being such an incredible presence and inspiring light in my life.",
                    "Celebrating your incredible journey and wishing you endless success and joy!"
                  ].map((msg, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        const newText: CardElement = {
                          id: 'txt_wish_' + Date.now() + '_' + i,
                          type: 'text',
                          x: 50,
                          y: 75,
                          rotation: 0,
                          zIndex: design.elements.length + 1,
                          text: msg,
                          fontFamily: 'font-sans',
                          fontSize: 15,
                          color: '#1c1917',
                          align: 'center'
                        };
                        setDesign({ ...design, elements: [...design.elements, newText] });
                        setSelectedElementId(newText.id);
                        setActivePanelTab('inspector');
                      }}
                      className="w-full text-left p-3 rounded-xl bg-stone-50 hover:bg-amber-50/70 border border-stone-200/80 text-[11px] text-stone-800 transition cursor-pointer hover:border-amber-300"
                    >
                      "{msg}"
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. PHOTOS & MEDIA TAB (Upload, Camera, Stock Photos, and Celebration Cakes) */}
            {activePanelTab === 'photos' && (
              <div className="space-y-4 text-left">
                {/* Subview Navigation */}
                <div className="flex gap-1 bg-stone-100 p-0.5 rounded-xl border border-stone-200">
                  <button
                    type="button"
                    onClick={() => setPhotosSubView('stock')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                      photosSubView === 'stock' ? 'bg-stone-900 text-white shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <Search size={12} />
                    <span>Stock Photos</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotosSubView('upload')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                      photosSubView === 'upload' ? 'bg-stone-900 text-white shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <Upload size={12} />
                    <span>Uploads</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotosSubView('cakes')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                      photosSubView === 'cakes' ? 'bg-stone-900 text-white shadow-3xs' : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <CakeIcon size={12} />
                    <span>Cakes</span>
                  </button>
                </div>

                {/* Subview 1: Stock Photos */}
                {photosSubView === 'stock' && (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                      <input
                        type="text"
                        placeholder="Search high-res stock photos..."
                        value={stockSearchQuery}
                        onChange={(e) => setStockSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-xs bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </div>

                    {/* Stock Category Pills */}
                    <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
                      {['all', 'Birthday', 'Nature', 'Cozy', 'Pets', 'Flowers'].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setStockCategoryFilter(cat)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                            stockCategoryFilter === cat ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          {cat === 'all' ? 'All Photos' : cat}
                        </button>
                      ))}
                    </div>

                    {/* Stock Photos Grid */}
                    <div className="grid grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                      {STOCK_PHOTOS_GALLERY.filter(item => {
                        const matchCat = stockCategoryFilter === 'all' || item.category === stockCategoryFilter;
                        if (!stockSearchQuery.trim()) return matchCat;
                        const q = stockSearchQuery.toLowerCase();
                        return matchCat && (item.title.toLowerCase().includes(q) || item.keywords.some(k => k.toLowerCase().includes(q)));
                      }).map((photo) => (
                        <div
                          key={photo.id}
                          onClick={() => {
                            const newImg: CardElement = {
                              id: 'sp_' + Date.now(),
                              type: 'image',
                              x: 50,
                              y: 50,
                              width: 160,
                              height: 120,
                              rotation: 0,
                              zIndex: design.elements.length + 1,
                              src: photo.url,
                              name: photo.title,
                              borderRadius: 10
                            };
                            setDesign({ ...design, elements: [...design.elements, newImg] });
                            setSelectedElementId(newImg.id);
                            setActivePanelTab('inspector');
                          }}
                          className="group relative rounded-xl overflow-hidden border border-stone-200/90 aspect-[4/3] bg-stone-100 cursor-pointer hover:shadow-md transition"
                        >
                          <img
                            src={photo.thumb}
                            alt={photo.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition p-2 flex items-end">
                            <span className="text-[10px] text-white font-bold truncate">{photo.title}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Subview 2: Uploads & Camera */}
                {photosSubView === 'upload' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setIsCameraModalOpen(true)}
                        className="py-3 px-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-stone-950 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs"
                      >
                        <Camera size={14} />
                        <span>Snap Camera</span>
                      </button>
                      <label className="py-3 px-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs">
                        <Upload size={14} />
                        <span>Upload Photo</span>
                        <input type="file" accept="image/*" onChange={handlePictureUpload} className="hidden" />
                      </label>
                    </div>

                    {userUploadedPhotos.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-stone-400 uppercase font-mono block">Your Uploaded Photos</span>
                        <div className="grid grid-cols-2 gap-2 max-h-[360px] overflow-y-auto pr-1">
                          {userUploadedPhotos.map((photo) => (
                            <div
                              key={photo.id}
                              onClick={() => {
                                const newImg: CardElement = {
                                  id: 'img_' + Date.now(),
                                  type: 'image',
                                  x: 50,
                                  y: 50,
                                  width: 160,
                                  height: 120,
                                  rotation: 0,
                                  zIndex: design.elements.length + 1,
                                  src: photo.url,
                                  name: photo.title,
                                  borderRadius: 8
                                };
                                setDesign({ ...design, elements: [...design.elements, newImg] });
                                setSelectedElementId(newImg.id);
                                setActivePanelTab('inspector');
                              }}
                              className="group relative rounded-xl overflow-hidden border border-stone-200/90 aspect-[4/3] bg-stone-100 cursor-pointer hover:shadow-md transition"
                            >
                              <img
                                src={photo.url}
                                alt={photo.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Subview 3: Birthday Cakes Collection */}
                {photosSubView === 'cakes' && (
                  <BirthdayCakePicker
                    design={design}
                    onUpdateDesign={(d) => {
                      setDesign(d);
                    }}
                    onCustomUpload={handlePictureUpload}
                  />
                )}
              </div>
            )}

            {/* 4. GRAPHICS & STICKERS TAB */}
            {activePanelTab === 'graphics' && (
              <div className="space-y-4 text-left">
                <div className="border-b border-stone-200 pb-2">
                  <h4 className="text-xs font-bold text-stone-900 uppercase font-mono tracking-wider">
                    Celebration Stickers & Stamps
                  </h4>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Click to stamp celebratory decorations and flourishes onto your card.
                  </p>
                </div>

                {/* Sticker Category Filter */}
                <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
                  {['all', 'Party', 'Love', 'Nature', 'Cozy', 'Animals'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setStickerCategoryFilter(cat)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                        stickerCategoryFilter === cat ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {cat === 'all' ? 'All Graphics' : cat}
                    </button>
                  ))}
                </div>

                {/* Stickers Grid */}
                <div className="grid grid-cols-4 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {STICKERS_GALLERY.filter(stk => stickerCategoryFilter === 'all' || stk.category === stickerCategoryFilter).map((stk) => (
                    <button
                      key={stk.id}
                      type="button"
                      onClick={() => handleAddSticker(stk.emoji)}
                      className="p-3 bg-stone-50 hover:bg-amber-50 border border-stone-200/80 rounded-2xl flex flex-col items-center justify-center transition hover:border-amber-300 hover:scale-105 cursor-pointer shadow-3xs"
                      title={stk.label}
                    >
                      <div className="w-8 h-8 flex items-center justify-center">
                        <EmojiImage emoji={stk.emoji} className="w-7 h-7" />
                      </div>
                      <span className="text-[9px] font-bold text-stone-600 truncate max-w-full mt-1">
                        {stk.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 5. PAPER & COLOR STYLE STUDIO TAB */}
            {activePanelTab === 'style' && (
              <ColorAndStyleStudio
                design={design}
                onUpdateDesign={setDesign}
                onCustomImageUpload={handlePictureUpload}
              />
            )}

            {/* 6. SOUNDTRACK TAB */}
            {activePanelTab === 'audio' && (
              <div className="space-y-4 text-left">
                <div className="border-b border-stone-200 pb-2">
                  <h4 className="text-xs font-bold text-stone-900 uppercase font-mono tracking-wider flex items-center gap-1.5">
                    <Music size={14} className="text-amber-600" />
                    <span>Greeting Card Soundtrack</span>
                  </h4>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    This ambient melody plays harmoniously when the recipient opens your 3D digital envelope.
                  </p>
                </div>

                <div className="space-y-2">
                  {Object.entries(MELODIES).map(([id, melody]) => {
                    const isSelected = (design.musicTrack || 'birthday') === id;
                    const isPreviewing = previewingTrackId === id;

                    return (
                      <div
                        key={id}
                        className={`p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-amber-50/80 border-amber-400 shadow-3xs'
                            : 'bg-stone-50/70 border-stone-200/80 hover:bg-white'
                        }`}
                      >
                        <div className="space-y-0.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-stone-900 truncate">
                              {melody.title}
                            </span>
                            {isSelected && (
                              <span className="text-[10px] font-bold bg-amber-400 text-stone-950 px-2 py-0.5 rounded-full font-mono">
                                Active
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-stone-500 font-medium block">
                            Tempo: {melody.bpm} BPM • {melody.notes.length} melodic notes
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (isPreviewing) {
                                globalSynth.stop();
                                setPreviewingTrackId(null);
                              } else {
                                globalSynth.stop();
                                globalSynth.playMelody(id);
                                setPreviewingTrackId(id);
                              }
                            }}
                            className={`p-2 rounded-xl text-xs font-bold transition flex items-center justify-center cursor-pointer ${
                              isPreviewing ? 'bg-amber-500 text-stone-950 shadow-3xs' : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                            }`}
                            title={isPreviewing ? "Stop audio preview" : "Listen to melody"}
                          >
                            {isPreviewing ? <Square size={13} /> : <Play size={13} className="ml-0.5" />}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDesign({ ...design, musicTrack: id })}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                              isSelected
                                ? 'bg-stone-900 text-white'
                                : 'bg-white border border-stone-200 hover:bg-stone-100 text-stone-700'
                            }`}
                          >
                            {isSelected ? 'Selected' : 'Use'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 7. TEMPLATES TAB */}
            {activePanelTab === 'templates' && (
              <div className="space-y-4 text-left">
                <div className="border-b border-stone-200 pb-2">
                  <h4 className="text-xs font-bold text-stone-900 uppercase font-mono tracking-wider">
                    Instant Card Templates
                  </h4>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Click any design to replace the canvas with a pre-configured template.
                  </p>
                </div>

                {/* Occasion filter */}
                <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
                  {['all', 'birthday', 'anniversary', 'thankyou', 'getwell', 'christmas'].map(occ => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setTemplateOccasionFilter(occ)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize whitespace-nowrap transition cursor-pointer ${
                        templateOccasionFilter === occ ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {occ === 'all' ? 'All Occasions' : occ}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
                  {filteredTemplates.map(tpl => (
                    <div
                      key={tpl.id}
                      onClick={() => {
                        const copy = JSON.parse(JSON.stringify(tpl.design));
                        copy.aspectRatio = copy.aspectRatio || 'portrait';
                        setDesign(copy, true);
                        setSelectedElementId(null);
                        setActivePanelTab('inspector');
                      }}
                      className="group p-2.5 bg-stone-50 hover:bg-white border border-stone-200 rounded-2xl cursor-pointer hover:shadow-md hover:border-amber-300 transition space-y-2"
                    >
                      <div className="h-28 rounded-xl overflow-hidden bg-stone-200/80 relative flex items-center justify-center p-2 text-center" style={{ background: tpl.design.backgroundGradient || tpl.design.backgroundColor }}>
                        <span className="text-xs font-serif font-black text-stone-900 line-clamp-2">
                          {tpl.title}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-stone-900 block truncate">{tpl.title}</span>
                        <span className="text-[10px] text-stone-500 capitalize block">{tpl.occasion}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </aside>

      </div>

      {/* MODALS */}
      {/* 1. Camera Snapshot Modal */}
      <CameraSnapModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        onCapture={handleCameraCapture}
      />

      {/* 2. Image Crop Modal */}
      {croppingImageEl && croppingImageEl.src && (
        <CropImageModal
          imageSrc={croppingImageEl.src}
          isOpen={true}
          onClose={() => setCroppingImageEl(null)}
          onApplyCrop={handleApplyCrop}
        />
      )}

      {/* 3. Share URL Modal */}
      {shareConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 border border-stone-200 text-left">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-stone-900 font-serif flex items-center gap-2">
                <Send size={15} className="text-amber-600" />
                <span>Card Ready to Share!</span>
              </span>
              <button
                type="button"
                onClick={() => setShareConfig(null)}
                className="text-stone-400 hover:text-stone-900 p-1 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Anyone with this private link can view your greeting card with interactive folding envelope physics and music.
            </p>

            <div className="flex items-center gap-2 bg-stone-50 p-2 rounded-xl border border-stone-200">
              <input
                type="text"
                readOnly
                value={shareConfig.url}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="flex-1 bg-transparent text-xs text-stone-800 font-mono outline-none px-2 select-all"
              />
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(shareConfig.url);
                    setShareConfig({ ...shareConfig, copied: true });
                  } catch {}
                }}
                className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold cursor-pointer transition shadow-3xs shrink-0 flex items-center gap-1 active:scale-95"
              >
                {shareConfig.copied ? (
                  <>
                    <Check size={12} className="text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <span>Copy Link</span>
                )}
              </button>
            </div>

            {/* Quick Share Targets (WhatsApp, Email, Native Device Apps) */}
            <div className="flex items-center gap-1.5 pt-1">
              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.share({
                        title: `${currentOccasionObj.label} Greeting Card`,
                        text: `I made a personalized greeting card for you on PreciousWishes! Open it here:`,
                        url: shareConfig.url
                      });
                    } catch {
                      // ignore cancelled share
                    }
                  }}
                  className="flex-1 py-2 px-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer border border-stone-200 active:scale-95"
                  title="Share to device apps"
                >
                  <Send size={11} className="text-amber-600" />
                  <span>Share Apps</span>
                </button>
              )}
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`I made a personalized greeting card for you on PreciousWishes! Open it here: ${shareConfig.url}`)}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer border border-emerald-200 active:scale-95 text-center"
              >
                <span>WhatsApp</span>
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(`Special Greeting Card for You`)}&body=${encodeURIComponent(`I made a personalized greeting card for you on PreciousWishes! View it here: ${shareConfig.url}`)}`}
                className="flex-1 py-2 px-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer border border-stone-200 active:scale-95 text-center"
              >
                <span>Email</span>
              </a>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
              <a
                href={shareConfig.url}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-stone-950 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-3xs active:scale-95"
              >
                <ExternalLink size={13} />
                <span>Open in 3D Viewer</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 4. Download Preview Modal */}
      {downloadModalUrl && downloadMeta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 border border-stone-200 text-left">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-stone-900 font-serif flex items-center gap-2">
                <Check size={16} className="text-emerald-600" />
                <span>Card Export Generated!</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setDownloadModalUrl(null);
                  setDownloadMeta(null);
                }}
                className="text-stone-400 hover:text-stone-900 p-1 rounded-lg"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-xl">
              {[
                { id: 'fold' as const, label: 'Full 2-Page Fold Spread' },
                { id: 'cover' as const, label: 'Front Cover Only' },
                { id: 'flat' as const, label: 'Inside Card Only' }
              ].map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => executeDownloadImage(item.id)}
                  disabled={isExportingImage}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition cursor-pointer text-center ${
                    downloadExportMode === item.id 
                      ? 'bg-white text-stone-900 shadow-2xs border border-stone-200' 
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="rounded-2xl overflow-hidden border border-stone-200 max-h-72 flex items-center justify-center bg-stone-100 p-2">
              <img
                src={downloadModalUrl}
                alt="Card preview"
                className="max-h-64 object-contain rounded-lg shadow-md"
              />
            </div>

            <div className="text-[11px] text-stone-500 font-mono space-y-0.5">
              <span>Resolution: {downloadMeta.width} × {downloadMeta.height} px • Exact {downloadMeta.ratioLabel} HD PNG</span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <a
                href={downloadModalUrl}
                download={downloadMeta.filename}
                className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-3xs"
              >
                <Download size={13} />
                <span>Download PNG Again</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 4. Initial Aspect Ratio Picker Modal ("after selecting a ratio it should go straight to the edit/preview canvas") */}
      {isRatioModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-stone-200/90 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 pb-4 border-b border-stone-100 flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold font-mono text-amber-600 uppercase tracking-widest block mb-1">
                  Card Setup Studio
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-stone-900 font-serif">
                  Select Card Aspect Ratio
                </h3>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  Choose your card format. After selecting a ratio, you'll go straight into the live interactive canvas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectRatioAndGoToCanvas(design.aspectRatio || 'portrait')}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                title="Continue straight to canvas"
              >
                <X size={20} />
              </button>
            </div>

            {/* Ratio Cards Grid */}
            <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3.5">
              {[
                {
                  id: 'portrait' as const,
                  name: '5:7 Portrait',
                  badge: 'Most Popular',
                  desc: 'Classic tall greeting card. Ideal for Birthdays, Weddings & Anniversaries.',
                  previewClass: 'w-14 h-20',
                  dims: '1600 × 2240 px'
                },
                {
                  id: 'landscape' as const,
                  name: '4:3 Landscape',
                  badge: 'Photo & Landscape',
                  desc: 'Wide presentation card. Best for photo albums, scenery & panoramic messages.',
                  previewClass: 'w-20 h-15',
                  dims: '1600 × 1200 px'
                },
                {
                  id: 'square' as const,
                  name: '1:1 Square',
                  badge: 'Modern & Social',
                  desc: 'Contemporary square format. Perfect for Instagram sharing & keepsake notes.',
                  previewClass: 'w-16 h-16',
                  dims: '1600 × 1600 px'
                }
              ].map((item) => {
                const isSelected = (design.aspectRatio || 'portrait') === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectRatioAndGoToCanvas(item.id)}
                    className={`relative p-3.5 sm:p-4 rounded-2xl border-2 text-left transition-all duration-150 flex flex-col justify-between cursor-pointer group hover:scale-[1.02] ${
                      isSelected
                        ? 'border-amber-400 bg-amber-50/70 shadow-md ring-2 ring-amber-400/30'
                        : 'border-stone-200 bg-white hover:border-stone-400 hover:bg-stone-50/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2 sm:mb-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 group-hover:bg-amber-100 group-hover:text-amber-800 transition">
                          {item.badge}
                        </span>
                        {isSelected && (
                          <span className="w-5 h-5 rounded-full bg-amber-400 text-stone-950 flex items-center justify-center font-bold text-xs">
                            ✓
                          </span>
                        )}
                      </div>

                      {/* Visual Aspect Ratio Representation */}
                      <div className="h-20 sm:h-24 flex items-center justify-center my-1 bg-stone-100/70 rounded-xl border border-dashed border-stone-200 group-hover:bg-white group-hover:border-amber-300 transition">
                        <div className={`${item.previewClass} bg-white rounded-lg shadow-sm border-2 border-stone-300 group-hover:border-amber-400 flex items-center justify-center transition`}>
                          <RatioIcon ratio={item.id} className="w-5 h-5 text-stone-600 group-hover:text-amber-600" />
                        </div>
                      </div>

                      <h4 className="text-sm font-extrabold text-stone-900 mt-2.5">{item.name}</h4>
                      <p className="text-[11px] text-stone-500 mt-1 leading-snug">{item.desc}</p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-stone-100 text-[10px] font-mono text-stone-400 font-semibold">
                      {item.dims}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:px-6 bg-stone-50 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs text-stone-500 hidden sm:inline">
                You can change ratio anytime using the top bar.
              </span>
              <button
                type="button"
                onClick={() => handleSelectRatioAndGoToCanvas(design.aspectRatio || 'portrait')}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-400 hover:text-amber-300 text-xs font-black transition shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer ml-auto"
              >
                <span>Go Straight to Canvas</span>
                <span className="text-white">→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Custom Alert Notice Modal */}
      {customAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-3 border border-stone-200 text-left">
            <h4 className="text-sm font-bold text-stone-900 font-serif">
              {customAlert.title || 'Notice'}
            </h4>
            <p className="text-xs text-stone-600 leading-relaxed">
              {customAlert.message}
            </p>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setCustomAlert(null)}
                className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold cursor-pointer"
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
