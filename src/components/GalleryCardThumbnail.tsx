import React from 'react';
import { CardDesign } from '../types';
import { RATIO_PROFILES, FONTS_LIST } from '../constants';
import EmojiImage from './EmojiImage';
import { Eye, Sparkles } from 'lucide-react';

interface GalleryCardThumbnailProps {
  design: CardDesign;
  title: string;
  onClick?: () => void;
}

function getFontFamilyClass(fontId: string): string {
  const font = FONTS_LIST.find((f) => f.id === fontId);
  return font ? font.styleName : 'font-sans';
}

export const GalleryCardThumbnail: React.FC<GalleryCardThumbnailProps> = ({
  design,
  title,
  onClick,
}) => {
  const ratioKey = (design.aspectRatio || 'landscape') as 'landscape' | 'portrait' | 'square';
  const profile = RATIO_PROFILES[ratioKey] || RATIO_PROFILES.landscape;

  // Aspect ratio class mapping
  const aspectClass =
    ratioKey === 'portrait'
      ? 'aspect-[5/7]'
      : ratioKey === 'square'
      ? 'aspect-[1/1]'
      : 'aspect-[4/3]';

  return (
    <div
      onClick={onClick}
      className={`relative w-full ${aspectClass} rounded-2xl overflow-hidden cursor-pointer group shadow-sm hover:shadow-xl transition-all duration-300 border border-stone-200/90 select-none bg-stone-100 flex flex-col justify-center items-center`}
    >
      {/* Background layer */}
      <div
        className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]"
        style={{
          background: design.backgroundGradient || design.backgroundColor || '#fffdfa',
          backgroundImage: design.backgroundImage ? `url('${design.backgroundImage}')` : undefined,
          backgroundSize: design.backgroundImageFit === 'tile' ? 'auto' : (design.backgroundImageFit || 'cover'),
          backgroundRepeat: design.backgroundImageFit === 'tile' ? 'repeat' : 'no-repeat',
          backgroundPosition: 'center',
          opacity: design.backgroundImage ? ((design.backgroundImageOpacity ?? 95) / 100) : 1,
          filter: `blur(${design.backgroundImageBlur || 0}px) brightness(${design.backgroundImageBrightness ?? 100}%) contrast(${design.backgroundImageContrast ?? 100}%)`,
        }}
      />

      {/* Warm paper subtle texture highlight */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-white/20 pointer-events-none opacity-60 group-hover:opacity-40 transition-opacity" />

      {/* Decorative Border if configured */}
      {design.borderStyle && design.borderStyle !== 'none' && (
        <div
          className="absolute inset-2 pointer-events-none z-10"
          style={{
            border: `${Math.max(1, (design.borderWidth ?? 2) * 0.6)}px ${design.borderStyle} ${design.borderColor ?? '#d97706'}`,
            borderRadius: `${Math.max(4, (design.borderRadius ?? 8) * 0.7)}px`,
          }}
        />
      )}

      {/* Rendered Elements Preview (Scaled for thumbnail fidelity) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden p-3">
        {(design.elements || []).map((el) => {
          const fontClass = el.type === 'text' ? getFontFamilyClass(el.fontFamily || 'font-sans') : '';
          // Scale font size down proportionally for mini canvas preview
          const scaledFontSize = el.fontSize ? Math.max(9, Math.round(el.fontSize * 0.42)) : 11;

          return (
            <div
              key={el.id}
              style={{
                position: 'absolute',
                left: `${el.x}%`,
                top: `${el.y}%`,
                transform: `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`,
                zIndex: el.zIndex || 1,
                maxWidth: '85%',
              }}
            >
              {el.type === 'text' ? (
                <p
                  style={{
                    fontSize: `${scaledFontSize}px`,
                    color: el.color || '#1c1917',
                    textAlign: el.align || 'center',
                    textShadow: el.textShadowColor
                      ? `0 1px 4px ${el.textShadowColor}`
                      : '0 1px 2px rgba(255,255,255,0.8)',
                    lineHeight: '1.25',
                  }}
                  className={`${fontClass} ${el.bold ? 'font-bold' : ''} ${el.italic ? 'italic' : ''} whitespace-pre-wrap line-clamp-2`}
                >
                  {el.text || ''}
                </p>
              ) : el.type === 'image' ? (
                <div
                  style={{
                    width: `${Math.max(36, Math.round((el.width || 120) * 0.38))}px`,
                    height: `${Math.max(30, Math.round((el.height || 100) * 0.38))}px`,
                    borderRadius: `${Math.max(3, Math.round((el.borderRadius ?? 8) * 0.4))}px`,
                  }}
                  className="overflow-hidden border border-white/80 shadow-xs"
                >
                  <img
                    src={el.src}
                    alt="Card art"
                    crossOrigin={el.src?.startsWith('data:') ? undefined : 'anonymous'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : el.type === 'sticker' ? (
                <div
                  style={{
                    width: `${Math.max(20, Math.round((el.width || el.fontSize || 40) * 0.55))}px`,
                    height: `${Math.max(20, Math.round((el.height || el.fontSize || 40) * 0.55))}px`,
                  }}
                  className="flex items-center justify-center"
                >
                  <EmojiImage emoji={el.src || '✨'} className="max-w-full max-h-full object-contain" />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Top right ratio badge */}
      <div className="absolute top-2.5 right-2.5 z-20">
        <span className="px-2 py-0.5 rounded-full bg-stone-900/75 backdrop-blur-md text-white text-[9px] font-mono font-medium tracking-tight shadow-xs border border-white/20">
          {profile.label}
        </span>
      </div>

      {/* Hover action overlay */}
      <div className="absolute inset-0 bg-stone-950/30 backdrop-blur-[1.5px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-30 flex flex-col items-center justify-center p-3 gap-2">
        <span className="px-3.5 py-1.5 rounded-full bg-white/95 text-stone-900 text-xs font-bold shadow-md flex items-center gap-1.5 transform translate-y-1 group-hover:translate-y-0 transition-transform">
          <Eye size={13} className="text-amber-500" />
          <span>Open Envelope Preview</span>
        </span>
        <span className="text-[10px] text-amber-200/90 font-mono tracking-wide flex items-center gap-1">
          <Sparkles size={10} />
          <span>Tap to test sound & physics</span>
        </span>
      </div>
    </div>
  );
};
