import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Music, 
  Upload, 
  Sparkles, 
  HelpCircle, 
  RotateCcw, 
  Eye, 
  Settings, 
  Sliders,
  Maximize2,
  Heart
} from 'lucide-react';
import { CardDesign } from '../types';
import { RATIO_PROFILES, OCCASION_MUSIC_MAP } from '../constants';
import EmojiImage from './EmojiImage';

// Global flattened music register with all legacy and occasion-specific audio themes to ensure flawless playback resolutions
export const ALL_MUSIC_TRACKS = [
  { id: 'dream', name: '🌸 Clair de Lune - Debussy (Cozy Moonlight Piano)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/ab/Claude_Debussy_-_Suite_bergamasque_-_3._Clair_de_lune.ogg/Claude_Debussy_-_Suite_bergamasque_-_3._Clair_de_lune.ogg.mp3' },
  { id: 'guitar', name: '🩹 Gymnopédie No.1 - Satie (Therapeutic Warm Piano)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b7/Erik_Satie_-_Gymnopedie_No._1_performed_by_Robin_Alciatore.ogg/Erik_Satie_-_Gymnopedie_No._1_performed_by_Robin_Alciatore.ogg.mp3' },
  { id: 'playful', name: '🧚 Dance of the Sugar Plum Fairy - Tchaikovsky (Delicate Celesta)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/e/ec/Kevin_MacLeod_-_P_I_Tchaikovsky_Dance_of_the_Sugar_Plum_Fairy.ogg/Kevin_MacLeod_-_P_I_Tchaikovsky_Dance_of_the_Sugar_Plum_Fairy.ogg.mp3' },
  ...Object.values(OCCASION_MUSIC_MAP).flat()
];

const MUSIC_PRESETS = ALL_MUSIC_TRACKS;

interface CardOpeningSimulationProps {
  design: CardDesign;
  onUpdateDesign?: (updated: CardDesign) => void;
  readOnly?: boolean;
}

export default function CardOpeningSimulation({ design, onUpdateDesign, readOnly = false }: CardOpeningSimulationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTrack, setActiveTrack] = useState<string>(design.musicTrack || 'dream');
  const [volume, setVolume] = useState<number>(0.6);
  const [isMuted, setIsMuted] = useState(false);
  const [containerWidth, setContainerWidth] = useState<number>(640);
  const [simWidth, setSimWidth] = useState<number>(640);
  const [customTrackName, setCustomTrackName] = useState<string>('');
  
  // Confetti particles
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; size: number; color: string; speedY: number; speedX: number; rotation: number; rotSpeed: number; shape: 'circle' | 'heart' | 'star' }>>([]);
  const particleIdRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-respond to container resizing for responsive visual representation
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const fullWidth = entry.contentRect.width;
        setContainerWidth(fullWidth);
        const isMobile = fullWidth < 640;
        // Accurate side-by-side padding calculation to avoid container overflow/borders clipping
        const padding = isMobile ? 16 : 80;
        const width = Math.min(800, Math.max(200, fullWidth - padding));
        setSimWidth(width);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Sync state variables back to the CardDesign if dispatch is present
  const updateDesignField = (field: keyof CardDesign, value: any) => {
    if (onUpdateDesign) {
      onUpdateDesign({
        ...design,
        [field]: value
      });
    }
  };

  // Audio setup and handlers
  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audioRef.current = audio;

    // Load initial track
    const currentTrackObj = MUSIC_PRESETS.find(t => t.id === activeTrack);
    if (currentTrackObj) {
      audio.src = currentTrackObj.url;
    }
    audio.volume = volume;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  // Sync active track state when design updates (e.g. key preset or template load)
  useEffect(() => {
    if (design.musicTrack && design.musicTrack !== activeTrack) {
      setActiveTrack(design.musicTrack);
    }
  }, [design.musicTrack]);

  // Update track selection
  useEffect(() => {
    if (!audioRef.current) return;
    
    const wasPlaying = isPlaying;
    
    if (activeTrack === 'custom') {
      if (design.customAudioUrl) {
        audioRef.current.src = design.customAudioUrl;
      } else {
        audioRef.current.src = '';
      }
    } else if (activeTrack === 'none') {
      audioRef.current.src = '';
    } else {
      const currentTrackObj = MUSIC_PRESETS.find(t => t.id === activeTrack);
      if (currentTrackObj) {
        audioRef.current.src = currentTrackObj.url;
      }
    }

    if (wasPlaying && audioRef.current.src) {
      audioRef.current.play().catch(err => {
        console.warn('Playback blocked by browser autoplay rules.', err);
        setIsPlaying(false);
      });
    }
  }, [activeTrack, design.customAudioUrl]);

  // Handle Playback State Transitions
  const togglePlayMusic = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (!audioRef.current.src) {
        // If empty, default to active
        const track = MUSIC_PRESETS[0];
        audioRef.current.src = track.url;
        setActiveTrack(track.id);
      }
      
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => {
          console.warn('Playback error: Autoplay restricted. Interacting with the document is required to enable soundtracks.', err);
        });
    }
  };

  // Sync volume state to audio element
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  // Stream particle emitters
  const spawnConfetti = () => {
    const colors = ['#f472b6', '#fb7185', '#f43f5e', '#fb923c', '#fbbf24', '#34d399', '#60a5fa', '#c084fc'];
    const shapes: ('circle' | 'heart' | 'star')[] = ['circle', 'heart', 'star'];
    const list = [...particles];

    for (let i = 0; i < 35; i++) {
      list.push({
        id: particleIdRef.current++,
        x: 20 + Math.random() * 60, // concentrate in core areas
        y: -10 - Math.random() * 10,
        size: 5 + Math.random() * 12,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedY: 2 + Math.random() * 4,
        speedX: -2 + Math.random() * 4,
        rotation: Math.random() * 360,
        rotSpeed: -5 + Math.random() * 10,
        shape: shapes[Math.floor(Math.random() * shapes.length)]
      });
    }
    setParticles(list);
  };

  // Render loop for physics falling micro-particle chimeras
  useEffect(() => {
    const updatePhysics = () => {
      setParticles(prev => {
        if (prev.length === 0) return prev;
        
        return prev
          .map(p => ({
            ...p,
            y: p.y + p.speedY,
            x: p.x + p.speedX,
            rotation: p.rotation + p.rotSpeed
          }))
          .filter(p => p.y < 110 && p.x > -10 && p.x < 110);
      });

      animationFrameRef.current = requestAnimationFrame(updatePhysics);
    };

    animationFrameRef.current = requestAnimationFrame(updatePhysics);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const [ambientAngle, setAmbientAngle] = useState(0);
  useEffect(() => {
    let animId: number;
    const start = Date.now();
    const tick = () => {
      const elapsed = (Date.now() - start) / 1000;
      setAmbientAngle(elapsed);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Listen to open triggers, and play chime + spawn confetti cascade
  const handleOpenCardToggle = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    
    if (nextState) {
      spawnConfetti();
      
      // Auto triggers audio background to create an immersive theatre aura
      if (!isPlaying && activeTrack !== 'none') {
        if (audioRef.current) {
          audioRef.current.play()
            .then(() => setIsPlaying(true))
            .catch(e => console.warn('Autoplay request postponed for click action', e));
        }
      }
    } else {
      setParticles([]);
    }
  };

  // Custom audio upload processor
  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCustomTrackName(file.name);
    const audioUrl = URL.createObjectURL(file);
    updateDesignField('customAudioUrl', audioUrl);
    updateDesignField('musicTrack', 'custom');
    setActiveTrack('custom');

    // Auto-play the custom selection instantly
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play()
          .then(() => setIsPlaying(true))
          .catch(err => console.log('Custom audio block', err));
      }
    }, 150);
  };

  // Helper font class converter 
  const getFontFamilyClass = (val: string) => {
    if (val === 'font-serif' || val === 'playfair') return 'font-serif font-playfair';
    if (val === 'font-mono' || val === 'jetbrains') return 'font-mono';
    return 'font-sans';
  };

  const currentCoverTitle = design.coverTitle || 'A Special Gift For You';
  const currentCoverSubtitle = design.coverSubtitle || 'Click to reveal inner wishes... ✨';
  const coverBgColor = design.coverColor || '#fb7185';
  const coverBgGradient = design.coverGradient || 'linear-gradient(to bottom right, #f43f5e, #fda4af)';

  const currentRatio = design.aspectRatio || 'landscape';
  const profile = RATIO_PROFILES[currentRatio] || RATIO_PROFILES.landscape;

  // Relative sizing and sways calculations (maintain pristine device-adaptive dimensions)
  const scaleFactor = simWidth / (profile.simPageWidth * 2);
  const blockScale = profile.blockScale;

  // Gentle floating 3D ambient swaying loops
  const ambientTiltX = Math.sin(ambientAngle * 1.5) * 3; // slight float up down
  const ambientTiltY = Math.cos(ambientAngle * 1.2) * 4; // slight float left right
  
  return (
    <div ref={containerRef} className="w-full space-y-6 flex flex-col items-center">
      
      {/* IMMERSIVE 3D SHOWCASE PANEL */}
      <div 
        className="relative w-full max-w-4xl bg-gradient-to-b from-[#1e1518] to-[#120b0d] border border-pink-950/40 rounded-3xl p-4 sm:p-8 md:p-10 flex flex-col items-center justify-center overflow-hidden min-h-[440px] sm:min-h-[520px] shadow-2xl shadow-pink-950/20"
        style={{ contentVisibility: 'auto' }}
      >
        {/* Sky constellations micro ornaments */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-pink-950/20 via-black to-black pointer-events-none" />
        <div className="absolute top-1/2 left-1/4 h-2 w-2 rounded-full bg-white/20 blur-[1px] animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 h-1.5 w-1.5 rounded-full bg-pink-100/30 blur-[1px] animate-ping" />
        <div className="absolute top-20 right-20 h-1 w-1 rounded-full bg-white/40" />

        {/* Floating Confetti Particle Layer inside Theatre Stage */}
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {particles.map(p => (
            <div
              key={p.id}
              className="absolute"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.shape === 'circle' ? p.color : undefined,
                borderRadius: p.shape === 'circle' ? '50%' : undefined,
                color: p.color,
                transform: `rotate(${p.rotation}deg)`,
                opacity: 0.85,
                transition: 'transform 0.05s linear'
              }}
            >
              {p.shape === 'heart' && (
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              )}
              {p.shape === 'star' && (
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                </svg>
              )}
            </div>
          ))}
        </div>

        {/* 3D SCENE ROOT BOX */}
        <div 
          className="relative transition-all duration-700 overflow-visible flex items-center justify-center"
          style={{
            width: `${simWidth}px`,
            height: `${simWidth * (profile.simPageHeight / (profile.simPageWidth * 2))}px`,
            minHeight: '150px'
          }}
        >
          {/* Outer Scale Wrapper to fit any viewport dynamically without ratio distortions */}
          <div 
            className="absolute left-1/2 top-1/2 transition-all duration-700"
            style={{
              width: `${profile.simPageWidth * 2}px`,
              height: `${profile.simPageHeight}px`,
              transform: `translate(-50%, -50%) scale(${scaleFactor})`,
              transformOrigin: 'center center'
            }}
          >
            {/* Main Card Pivot Box with ambient 3D swaying parallax tilt */}
            <div 
              className="absolute inset-0 select-none transition-all duration-1000"
              style={{
                perspective: '2000px',
                transformStyle: 'preserve-3d',
                transform: isOpen 
                  ? `translateX(0) rotateX(${2 + ambientTiltX}deg) rotateY(${ambientTiltY}deg)` 
                  : `translateX(-25%) scale(1.35) rotateX(${5 + ambientTiltX}deg) rotateY(${3 + ambientTiltY}deg)`,
                transition: 'transform 1.6s cubic-bezier(0.25, 1, 0.5, 1)',
              }}
            >
              
              {/* CARD BASE: STATIONARY INNER RIGHT BODY (Perfect 4:3 Aspect Page) */}
              <div 
                className="absolute right-0 top-0 w-1/2 h-full bg-white rounded-r-2xl overflow-hidden shadow-2xl border-l border-pink-100 flex flex-col justify-between"
                style={{
                  backfaceVisibility: 'hidden',
                  background: design.backgroundColor,
                  backgroundImage: design.backgroundGradient ? design.backgroundGradient : undefined,
                  boxShadow: '15px 15px 35px rgba(0,0,0,0.45)'
                }}
              >
                {/* Outer patterned sheet inside */}
                {design.backgroundPattern === 'dots' && <div className="pointer-events-none absolute inset-0 pattern-dots" />}
                {design.backgroundPattern === 'dots-white' && <div className="pointer-events-none absolute inset-0 pattern-dots-white" />}
                {design.backgroundPattern === 'stripes' && <div className="pointer-events-none absolute inset-0 pattern-stripes" />}
                {design.backgroundPattern === 'stripes-white' && <div className="pointer-events-none absolute inset-0 pattern-stripes-white" />}

                {/* RENDER DYNAMIC CARD ELEMENTS */}
                <div className="absolute inset-0 p-3 overflow-hidden">
                  {design.elements.map((el) => {
                    const fontClass = el.type === 'text' ? getFontFamilyClass(el.fontFamily || 'font-sans') : '';
                    return (
                      <div
                        key={el.id}
                        style={{
                          left: `${el.x}%`,
                          top: `${el.y}%`,
                          zIndex: el.zIndex,
                          transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg) scale(${blockScale})`,
                          position: 'absolute',
                        }}
                        className="pointer-events-none select-none transition-transform"
                      >
                        {el.type === 'text' ? (
                          <p
                            style={{
                              fontSize: `${el.fontSize || 16}px`,
                              color: el.color || '#334155',
                              textAlign: el.align || 'center',
                            }}
                            className={`${fontClass} leading-snug whitespace-pre-wrap max-w-[280px] ${el.bold ? 'font-bold' : ''} ${el.italic ? 'italic' : ''}`}
                          >
                            {el.text}
                          </p>
                        ) : el.type === 'sticker' ? (
                          <div
                            style={{
                              width: `${el.fontSize || 40}px`,
                              height: `${el.fontSize || 40}px`,
                            }}
                            className="flex items-center justify-center select-none"
                          >
                            <EmojiImage
                              emoji={el.src || '✨'}
                              className="max-w-full max-h-full object-contain"
                            />
                          </div>
                        ) : el.type === 'image' ? (
                          <div
                            style={{
                              width: `${el.width || 120}px`,
                              height: `${el.height || 100}px`,
                              borderRadius: `${el.borderRadius || 0}px`
                            }}
                            className="overflow-hidden border border-pink-100 shadow"
                          >
                            <img
                              src={el.src}
                              alt="Visual Frame"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                {/* Gentle inner shadow fold spine mark */}
                <div className="absolute top-0 left-0 w-6 h-full bg-gradient-to-r from-black/15 to-transparent pointer-events-none" />
              </div>

              {/* CARD BASE LEFT (Inner Left Page Backdrop) */}
              <div
                className={`absolute left-0 top-0 w-1/2 h-full bg-stone-50 rounded-l-2xl overflow-hidden transition-all duration-700 ${
                  isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  boxShadow: '-10px 15px 30px rgba(0,0,0,0.3)',
                }}
              >
                <div className="absolute inset-0 border-r border-[#ece8e2] bg-[#fffdf9]/70 p-6 flex flex-col justify-between" style={{ backgroundImage: 'linear-gradient(45deg, #fbfaf8 25%, transparent 25%, transparent 75%, #fbfaf8 75%, #fbfaf8), linear-gradient(45deg, #fbfaf8 25%, transparent 25%, transparent 75%, #fbfaf8 75%, #fbfaf8)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 10px 10px' }}>
                  <div className="space-y-2 mt-4 text-center">
                    <span className="text-[10px] uppercase font-bold text-pink-400 tracking-widest block font-sans">Original Crafted Greeting</span>
                    <div className="h-0.5 w-12 bg-pink-100 mx-auto" />
                  </div>
                  
                  {/* Visual flower mandala watermark */}
                  <div className="w-14 h-14 rounded-full border border-pink-100/50 flex items-center justify-center mx-auto opacity-35 self-center">
                    <Sparkles size={20} className="text-pink-300" />
                  </div>

                  <div className="text-center text-[10px] text-pink-900/40 italic font-serif">
                    Made with love using PreciousWishes
                  </div>
                </div>
                {/* Gentle inner spine gradient overlay */}
                <div className="absolute top-0 right-0 w-6 h-full bg-gradient-to-l from-black/10 to-transparent pointer-events-none" />
              </div>

              {/* CARD COVER: HINGED OUTER COVER SHEET */}
              <div 
                onClick={handleOpenCardToggle}
                className="absolute right-0 top-0 w-1/2 h-full rounded-r-2xl cursor-pointer select-none"
                style={{
                  transformStyle: 'preserve-3d',
                  transformOrigin: 'left center',
                  transform: isOpen ? 'rotateY(-150deg)' : 'rotateY(0deg)',
                  transition: 'transform 1.6s cubic-bezier(0.25, 1, 0.5, 1)',
                  zIndex: isOpen ? 5 : 20,
                }}
              >
                
                {/* COVER FACE FRONT: (Faced outwards when closed) */}
                <div 
                  className="absolute inset-0 rounded-r-2xl p-6 flex flex-col justify-between text-white overflow-hidden"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    background: coverBgColor,
                    backgroundImage: coverBgGradient,
                    boxShadow: isOpen ? 'none' : '-5px 15px 35px rgba(0,0,0,0.55)',
                  }}
                >
                  {/* Pattern overlay for front page */}
                  {design.coverPattern === 'stars' && (
                    <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 10%, transparent 11%)', backgroundSize: '24px 24px' }} />
                  )}
                  {design.coverPattern === 'stripes' && (
                    <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(45deg, white 25%, transparent 25%, transparent 75%, white 75%, white)', backgroundSize: '30px 30px' }} />
                  )}

                  {/* Corner ornaments styling */}
                  <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-white/30 rounded-tl-sm pointer-events-none" />
                  <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-white/30 rounded-br-sm pointer-events-none" />

                  <div className="flex justify-between items-center relative z-10">
                    <span className="text-[10px] font-mono tracking-widest text-[#fffdfa]/80 bg-white/10 px-2 py-0.5 rounded-full capitalize">
                      🎉 {design.occasion} Edition
                    </span>
                    <div className="h-6 w-6 rounded-full bg-white/15 flex items-center justify-center">
                      <Sparkles size={11} className="text-amber-100 animate-spin duration-5000" />
                    </div>
                  </div>

                  {/* Decorative cover element card box */}
                  <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-4 relative z-10">
                    {design.coverImage ? (
                      <div className="h-28 w-24 rounded-xl border-2 border-white/80 shadow-md overflow-hidden bg-rose-50/20 rotate-[-2deg]">
                        <img src={design.coverImage} alt="Cover graphic preview" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                    ) : (
                      <div className="h-16 w-16 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner animate-pulse">
                        <EmojiImage emoji={design.elements?.[0]?.src || '💝'} className="h-10 w-10" />
                      </div>
                    )}

                    <div className="space-y-1 ml-0.5">
                      <h2 className="text-lg font-bold tracking-tight font-playfair leading-tight text-white drop-shadow-md">
                        {currentCoverTitle}
                      </h2>
                      <p className="text-[10px] text-white/80 font-sans tracking-wide">
                        {currentCoverSubtitle}
                      </p>
                    </div>
                  </div>

                  {/* Front sticker banner stamp */}
                  <div className="flex items-center justify-center relative z-10">
                    <div className="h-0.5 bg-[#fffdfa]/40 flex-1" />
                    <span className="px-3 text-[9px] uppercase font-bold tracking-widest text-white/80 font-sans">Click to open</span>
                    <div className="h-0.5 bg-[#fffdfa]/40 flex-1" />
                  </div>
                </div>

                {/* COVER FACE BACK: (Standard blank canvas fold backside on open, flipped in 3D rotation) */}
                <div 
                  className="absolute inset-0 rounded-l-2xl bg-[#fcfcfa] border-r border-[#ecece9]"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                    boxShadow: 'inset 10px 0 30px rgba(0,0,0,0.06)'
                  }}
                >
                  {/* Back of cover texture */}
                  <div className="absolute inset-0 p-6 flex flex-col items-center justify-center bg-stone-50 border-r border-[#ebdccb] shadow-inner font-serif">
                    <div className="w-14 h-14 rounded-full border border-pink-200/40 p-4 bg-white shadow-xs flex items-center justify-center opacity-65">
                      <Heart size={14} className="text-pink-400" fill="currentColor" />
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>

        {/* Dynamic click state prompt banner with responsive mode helper text */}
        <div className="flex flex-col items-center gap-2 mt-6 z-20">
          <button
            onClick={handleOpenCardToggle}
            className="rounded-full bg-pink-100 border border-pink-200 hover:bg-pink-200 text-pink-950 font-bold px-6 py-2.5 text-xs tracking-wider uppercase transition shadow active:scale-95 flex items-center gap-2 cursor-pointer font-sans"
          >
            {isOpen ? 'Close Card' : 'Open Greeting Card & Play'} ✨
          </button>
          {containerWidth < 640 && (
            <p className="text-[10px] text-pink-300 italic font-medium animate-pulse mt-1">
              📱 Tip: Rotate your device to landscape mode for an immersive widescreen experience!
            </p>
          )}

          {/* Mini elegant soundtrack controller for receivers so they can unmute/control audio easily */}
          {readOnly && activeTrack !== 'none' && (
            <div className="flex items-center gap-3 bg-white/80 backdrop-blur-md px-4 py-1.5 rounded-full border border-pink-100 shadow-sm mt-3 animate-fadeIn">
              <button
                onClick={togglePlayMusic}
                className={`h-7 w-7 rounded-full flex items-center justify-center text-white cursor-pointer shadow-xs active:scale-95 transition-all ${
                  isPlaying ? 'bg-rose-500 hover:bg-rose-600' : 'bg-pink-400 hover:bg-pink-500'
                }`}
                title={isPlaying ? 'Pause music' : 'Play music'}
              >
                {isPlaying ? <Pause size={12} /> : <Play size={12} className="ml-0.5" />}
              </button>
              <div className="text-left">
                <p className="text-[9px] font-bold text-pink-950 font-sans leading-none">
                  {isPlaying ? 'Playing Ambient Soundtrack' : 'Soundtrack Paused'}
                </p>
                <p className="text-[8px] text-pink-700/80 font-mono mt-0.5">
                  {MUSIC_PRESETS.find(t => t.id === activeTrack)?.name.replace(/^[^\s]+\s+/, '') || 'Audio Theme'}
                </p>
              </div>
              <div className="h-4 w-[1px] bg-pink-100 mx-1" />
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`h-6 w-6 rounded-md flex items-center justify-center transition-all cursor-pointer text-pink-850 hover:bg-pink-50`}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX size={11} /> : <Volume2 size={11} />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* AUDIO SOUNDTRACK & COVER CONFIGURATOR PANEL */}
      {!readOnly && (
        <div className="w-full grid gap-6 md:grid-cols-2">
          
          {/* SOUNDTRACK CONTROLLER BOX */}
        <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-pink-100 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 border-b border-pink-50 pb-3">
            <div className="h-8 w-8 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center">
              <Music size={15} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-pink-950 font-playfair">Soundtrack Ambient & Audio</h3>
              <p className="text-[10px] text-pink-850">Include ambient uncopyrighted melodies or upload your own song.</p>
            </div>
          </div>

          <div className="space-y-4 text-xs font-sans">
            {/* Play controls */}
            <div className="bg-[#fffdfa] rounded-xl border border-pink-100/70 p-4 flex items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3">
                <button
                  onClick={togglePlayMusic}
                  className={`h-11 w-11 rounded-full flex items-center justify-center text-white cursor-pointer shadow-sm active:scale-90 transition-all ${
                    isPlaying ? 'bg-rose-500 hover:bg-rose-600' : 'bg-pink-400 hover:bg-pink-500'
                  }`}
                  title={isPlaying ? 'Pause music' : 'Play music loop'}
                >
                  {isPlaying ? <Pause size={17} /> : <Play size={17} className="ml-0.5" />}
                </button>
                <div>
                  <span className="font-bold text-pink-950 text-[11px] block">
                    {activeTrack === 'none' ? '🔇 Ambient Sound Silent' : isPlaying ? '🔊 Now Playing Soundtrack' : '⏸️ Audio Track Paused'}
                  </span>
                  <span className="text-[10px] text-pink-800">
                    {activeTrack === 'custom' 
                      ? `Custom uploads: ${customTrackName || 'custom.mp3'}` 
                      : MUSIC_PRESETS.find(t => t.id === activeTrack)?.name || 'Silence'}
                  </span>
                </div>
              </div>

              {/* Mute toggle button */}
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`h-8 w-8 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                  isMuted ? 'bg-pink-50 border-pink-200 text-pink-700' : 'bg-white border-pink-100 text-pink-850 hover:bg-pink-50'
                }`}
                title={isMuted ? 'Unmute sound' : 'Mute sound'}
              >
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
            </div>

            {/* Track Selector List */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-pink-700 block">Select Soundtrack Premium Melody</label>
              <div className="space-y-1.5">
                {((): Array<{ id: string; name: string; url: string }> => {
                  const currentOccasion = design.occasion || 'birthday';
                  const occasionTracks = OCCASION_MUSIC_MAP[currentOccasion] || OCCASION_MUSIC_MAP['birthday'];
                  return [{ id: 'none', name: '🔇 No Music (Silent Presentation)', url: '' }, ...occasionTracks];
                })().map((track) => (
                  <button
                    key={track.id}
                    onClick={() => {
                      setActiveTrack(track.id);
                      updateDesignField('musicTrack', track.id);
                      if (track.id !== 'none' && !isPlaying) {
                        setIsPlaying(true);
                        setTimeout(() => audioRef.current?.play().catch(e => console.log(e)), 80);
                      } else if (track.id === 'none') {
                        setIsPlaying(false);
                        audioRef.current?.pause();
                      }
                    }}
                    className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-all flex items-center justify-between text-[11px] cursor-pointer ${
                      activeTrack === track.id
                        ? 'border-pink-300 bg-pink-100/50 font-bold text-pink-950'
                        : 'border-pink-100 bg-white text-pink-850 hover:bg-pink-50'
                    }`}
                  >
                    <span>{track.name}</span>
                    {activeTrack === track.id && <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom File Audio Uploader */}
            <div className="space-y-2 pt-2 border-t border-pink-50">
              <span className="text-[10px] uppercase font-bold text-pink-700 block">Upload Personal Soundtrack File</span>
              <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-pink-200 bg-[#fffdfa] hover:bg-pink-50/30 p-3 hover:border-pink-300 transition-colors cursor-pointer text-center">
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioUpload}
                  className="hidden"
                />
                <Upload size={13} className="text-pink-600" />
                <span className="font-bold text-pink-950 text-[11px]">
                  {customTrackName ? `Change: ${customTrackName.substring(0, 20)}...` : 'Choose .mp3 / .wav audio file...'}
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* COVER DECORATIVE CONFIGURATOR */}
        <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-pink-100 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 border-b border-pink-50 pb-3">
            <div className="h-8 w-8 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center">
              <Settings size={15} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-pink-950 font-playfair">Front Cover Customizer</h3>
              <p className="text-[10px] text-pink-850">Customize titles, styles, patterns, and front designs.</p>
            </div>
          </div>

          <div className="space-y-3.5 text-xs text-pink-950 font-sans">
            {/* Title field */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-pink-700 block">Front Banner Title text</label>
              <input
                type="text"
                placeholder="E.g., A Special Gift For You"
                value={design.coverTitle || ''}
                onChange={(e) => updateDesignField('coverTitle', e.target.value)}
                className="w-full text-xs rounded-xl border border-pink-100 bg-[#fffdfa] px-3.5 py-2.5 max-w-full focus:outline-none focus:ring-1 focus:ring-pink-300 shadow-inner"
              />
            </div>

            {/* Subtitle fields */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-pink-700 block">Front Subtitle Call-to-Action</label>
              <input
                type="text"
                placeholder="E.g., Click to reveal inner wishes... ✨"
                value={design.coverSubtitle || ''}
                onChange={(e) => updateDesignField('coverSubtitle', e.target.value)}
                className="w-full text-xs rounded-xl border border-pink-100 bg-[#fffdfa] px-3.5 py-2.5 max-w-full focus:outline-none focus:ring-1 focus:ring-pink-300 shadow-inner"
              />
            </div>

            {/* Preset Color Themes for the cover slide */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-pink-700 block">Choose Front Cover Colorway</label>
              <div className="flex flex-wrap gap-2">
                {[
                  { name: 'Rose', base: '#fb7185', grad: 'linear-gradient(to bottom right, #f43f5e, #fda4af)' },
                  { name: 'Gold', base: '#fbbf24', grad: 'linear-gradient(to bottom right, #ca8a04, #fde047)' },
                  { name: 'Plum', base: '#a855f7', grad: 'linear-gradient(to bottom right, #701a75, #d8b4fe)' },
                  { name: 'Teal', base: '#14b8a6', grad: 'linear-gradient(to bottom right, #0f766e, #99f6e4)' },
                  { name: 'Dreamy Space', base: '#3b82f6', grad: 'linear-gradient(to bottom right, #1e3a8a, #93c5fd)' }
                ].map((colorway, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      updateDesignField('coverColor', colorway.base);
                      updateDesignField('coverGradient', colorway.grad);
                    }}
                    className={`h-8 px-2.5 rounded-lg border flex items-center justify-center text-[10px] font-bold transition-all hover:scale-105 active:scale-95 text-white/90 cursor-pointer ${
                      coverBgColor === colorway.base ? 'ring-2 ring-pink-500 border-white' : 'border-pink-100'
                    }`}
                    style={{ background: colorway.grad }}
                  >
                    {colorway.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Patterns overlay selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-pink-700 block">Cover Screen Pattern Overlay</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'none', label: 'Plain' },
                  { id: 'stars', label: 'Magical Dots' },
                  { id: 'stripes', label: 'Linen Stripes' }
                ].map(p => (
                  <button
                    key={p.id}
                    onClick={() => updateDesignField('coverPattern', p.id)}
                    className={`rounded-lg py-2 border text-center font-bold text-[10px] transition cursor-pointer ${
                      (design.coverPattern || 'none') === p.id
                        ? 'border-pink-300 bg-pink-100/50 text-pink-950'
                        : 'border-pink-100 bg-white text-pink-850 hover:bg-pink-50'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom cover visual image picture uploader */}
            <div className="space-y-1.5 pt-2 border-t border-pink-50">
              <label className="text-[10px] uppercase font-bold text-pink-700 block">Upload Cover Cover Graphic / Photo</label>
              <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-pink-200 bg-[#fffdfa] hover:bg-pink-50/30 p-2.5 hover:border-pink-300 transition-colors cursor-pointer text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const r = new FileReader();
                    r.onload = (ev) => {
                      updateDesignField('coverImage', ev.target?.result as string);
                    };
                    r.readAsDataURL(file);
                  }}
                  className="hidden"
                />
                <Upload size={13} className="text-pink-600" />
                <span className="font-bold text-pink-950 text-[11px]">
                  {design.coverImage ? 'Change Front Graphic' : 'Upload custom graphic/photo...'}
                </span>
              </label>
              {design.coverImage && (
                <button
                  onClick={() => updateDesignField('coverImage', undefined)}
                  className="text-[9px] font-bold text-rose-600 hover:text-rose-800 transition block mt-1"
                >
                  Clear custom cover graphic
                </button>
              )}
            </div>
          </div>
        </div>

      </div>
      )}

    </div>
  );
}
