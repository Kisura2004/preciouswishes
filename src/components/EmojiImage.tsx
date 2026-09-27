import React, { useState, useEffect } from 'react';
import { getEmojiSvgUrl } from '../utils';

interface EmojiImageProps {
  emoji: string;
  className?: string;
  alt?: string;
  style?: React.CSSProperties;
}

// Memory cache for inlined SVG content to prevent double fetching
const svgCache: Record<string, string> = {};

export default function EmojiImage({ emoji, className, alt, style }: EmojiImageProps) {
  const [svgContent, setSvgContent] = useState<string>('');

  if (emoji && (emoji.startsWith('data:') || emoji.startsWith('http'))) {
    return (
      <img 
        src={emoji} 
        alt={alt || 'Custom stamp'} 
        className={`${className || ''} object-contain pointer-events-none select-none`}
        style={style}
        crossOrigin={emoji.startsWith('data:') ? undefined : 'anonymous'}
      />
    );
  }

  useEffect(() => {
    const url = getEmojiSvgUrl(emoji);
    if (!url) {
      setSvgContent('');
      return;
    }

    if (svgCache[emoji]) {
      setSvgContent(svgCache[emoji]);
      return;
    }

    let active = true;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('CORS or Network error loading Twemoji SVG');
        return res.text();
      })
      .then((svgText) => {
        // Enforce full scaling flexibility by injecting width/height attributes if missing
        const processed = svgText.replace(/<svg([^>]+)>/, '<svg$1 width="100%" height="100%">');
        svgCache[emoji] = processed;
        if (active) {
          setSvgContent(processed);
        }
      })
      .catch((err) => {
        console.warn('Fallback to native rendering:', emoji, err);
        if (active) {
          setSvgContent('');
        }
      });

    return () => {
      active = false;
    };
  }, [emoji]);

  // Fallback to beautiful native render if downloading/fetching/cors stalls
  if (!svgContent) {
    return (
      <div 
        className={`${className || ''} flex items-center justify-center`} 
        style={{ ...style, fontSize: '0.85em', userSelect: 'none' }}
      >
        {emoji}
      </div>
    );
  }

  return (
    <div
      className={`${className || ''} flex items-center justify-center select-none pointer-events-none`}
      style={{ ...style, display: 'inline-flex', width: '100%', height: '100%' }}
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
}

