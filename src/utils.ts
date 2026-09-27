import React from 'react';
import { CardDesign, CardElement } from './types';
import LZString from 'lz-string';
import html2canvas from 'html2canvas';

const KEY_MAP_DESIGN: Record<string, string> = {
  occasion: 'oc',
  aspectRatio: 'ar',
  backgroundColor: 'bc',
  backgroundGradient: 'bg',
  backgroundPattern: 'bp',
  backgroundImage: 'bi',
  elements: 'el',
  coverTitle: 'ct',
  coverSubtitle: 'cs',
  coverColor: 'cc',
  coverGradient: 'cg',
  coverPattern: 'cp',
  coverImage: 'ci',
  coverImageFull: 'cf',
  coverEmoji: 'ce',
  coverStampImage: 'csi',
  musicTrack: 'mt',
  musicInstrument: 'mi',
  customAudioUrl: 'au',
  customAudioBase64: 'ab',
  customAudioName: 'an',
};

const KEY_MAP_ELEMENT: Record<string, string> = {
  id: 'i',
  type: 't',
  x: 'x',
  y: 'y',
  width: 'w',
  height: 'h',
  rotation: 'r',
  zIndex: 'z',
  text: 'tx',
  fontFamily: 'ff',
  fontSize: 'fs',
  color: 'co',
  align: 'al',
  bold: 'b',
  italic: 'it',
  src: 's',
  borderRadius: 'br',
};

/**
 * Utility function to convert standard unicode emojis into safe, fast high-quality
 * Twemoji vector SVG URLs hosted on the jsDelivr open-source CDN.
 * 
 * Supports multi-character emojis and safely strips the U+FE0F variation selector 
 * to guarantee image resolution.
 */
export function getEmojiSvgUrl(emojiStr: string): string {
  if (!emojiStr) return '';
  
  const codePointsList: string[] = [];
  
  for (let i = 0; i < emojiStr.length; i++) {
    const cp = emojiStr.codePointAt(i);
    if (cp === undefined) continue;
    
    // Skip surrogate pair low halves since codePointAt retrieves the full codepoint on the high surrogate
    if (cp > 0xffff) {
      i++;
    }
    
    // Twemoji filenames typically skip the variation selector U+FE0F
    if (cp === 0xfe0f) {
      continue;
    }
    
    codePointsList.push(cp.toString(16).toLowerCase());
  }
  
  const codepointHex = codePointsList.join('-');
  
  // High-reliability jsDelivr flat-vector SVG emoji asset pack
  return `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepointHex}.svg`;
}

/**
 * Compresses or optimizes an image data URL preserving crisp high resolution and quality.
 * Limits max dimension to 1600px and exports high-quality JPEG (or PNG if transparent).
 */
export function compressImageBase64(dataUrl: string, maxDimension: number = 1600, quality: number = 0.88): Promise<string> {
  return new Promise((resolve) => {
    if (!dataUrl || !dataUrl.startsWith('data:image')) {
      resolve(dataUrl);
      return;
    }
    
    // If it's a PNG image with transparency, export as PNG or keep original if small
    const isPng = dataUrl.startsWith('data:image/png');
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;
      
      // If image is already smaller than maxDimension and not excessively large base64, return original
      if (width <= maxDimension && height <= maxDimension && dataUrl.length < (maxDimension <= 500 ? 50000 : 1500000)) {
        resolve(dataUrl);
        return;
      }
      
      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }
      
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      
      // Enable high quality canvas smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);
      
      const outputType = isPng ? 'image/png' : 'image/jpeg';
      const compressed = isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality);
      resolve(compressed);
    };
    img.onerror = () => {
      resolve(dataUrl);
    };
    img.src = dataUrl;
  });
}

/**
 * Loads image metadata (natural width, natural height, aspect ratio) from a Data URL or Image URL.
 */
export function getImageDimensions(src: string): Promise<{ width: number; height: number; aspectRatio: number }> {
  return new Promise((resolve) => {
    if (!src) {
      resolve({ width: 150, height: 110, aspectRatio: 150 / 110 });
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const width = img.naturalWidth || img.width || 150;
      const height = img.naturalHeight || img.height || 110;
      const aspectRatio = width / (height || 1);
      resolve({ width, height, aspectRatio });
    };
    img.onerror = () => {
      resolve({ width: 150, height: 110, aspectRatio: 1.36 });
    };
    img.src = src;
  });
}

/**
 * Optimizes base64 favicon images while preserving PNG alpha transparency.
 */
export function compressFaviconBase64(dataUrl: string, maxDimension: number = 128): Promise<string> {
  return new Promise((resolve) => {
    if (!dataUrl || !dataUrl.startsWith('data:image')) {
      resolve(dataUrl);
      return;
    }
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      
      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      
      ctx.drawImage(img, 0, 0, width, height);
      // Export as PNG to preserve transparent background
      const compressed = canvas.toDataURL('image/png');
      resolve(compressed);
    };
    img.onerror = () => {
      resolve(dataUrl);
    };
    img.src = dataUrl;
  });
}

/**
 * Encodes the CardDesign state object to a highly-compressed, URL-safe string.
 * Uses key-abbreviation mappings and LZ-string compression to produce minimal size.
 */
export function serializeCard(design: CardDesign): string {
  const copy = JSON.parse(JSON.stringify(design)) as CardDesign;
  
  // Prevent massive base64 image data sizes from breaking browser query strings
  copy.elements = copy.elements.map(el => {
    if (el.type === 'image' && el.src && el.src.startsWith('data:') && el.src.length > 150000) {
      // Fallback elegant ornament photo
      return {
        ...el,
        src: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=350&auto=format&fit=crop'
      };
    }
    return el;
  });

  // Blob URLs are device-bound, clear temporary custom file references to prevent broken audio rendering
  copy.customAudioUrl = undefined;

  // Build a compact abbreviated object mapping long property names to single/double characters
  const abbreviated: any = {};
  for (const [fullKey, value] of Object.entries(copy)) {
    // Strip default or empty values to optimize space
    if (
      value === undefined || 
      value === null || 
      value === '' || 
      value === false ||
      (Array.isArray(value) && value.length === 0)
    ) {
      continue;
    }

    const shortKey = KEY_MAP_DESIGN[fullKey] || fullKey;
    if (fullKey === 'elements' && Array.isArray(value)) {
      abbreviated[shortKey] = value.map(el => {
        const shortEl: any = {};
        for (const [elKey, elVal] of Object.entries(el)) {
          // Strip empty or false values for elements (e.g. bold: false, italic: false)
          if (
            elVal === undefined || 
            elVal === null || 
            elVal === '' || 
            elVal === false
          ) {
            continue;
          }
          const shortElKey = KEY_MAP_ELEMENT[elKey] || elKey;
          shortEl[shortElKey] = elVal;
        }
        return shortEl;
      });
    } else {
      abbreviated[shortKey] = value;
    }
  }

  const jsonStr = JSON.stringify(abbreviated);
  
  // LZString compression guarantees the absolute shortest URI-safe representation
  return LZString.compressToEncodedURIComponent(jsonStr);
}

/**
 * Decodes a URL-safe LZString or legacy Base64 representation of CardDesign state safely back to the object format.
 */
export function deserializeCard(param: string): CardDesign | null {
  if (!param) return null;
  try {
    const decodedParam = decodeURIComponent(param);
    
    // 1. Try decompresing via LZString
    let jsonStr: string | null = null;
    try {
      jsonStr = LZString.decompressFromEncodedURIComponent(decodedParam);
      if (!jsonStr) {
        jsonStr = LZString.decompressFromEncodedURIComponent(param);
      }
    } catch {
      // ignore compression-specific errors and proceed to base64 fallback
    }

    // 2. Fallback to decoding as uncompressed legacy Base64
    if (!jsonStr) {
      try {
        const decodedB64 = decodeURIComponent(param);
        const binaryStr = atob(decodedB64);
        const bytes = new Uint8Array(Array.from(binaryStr, char => char.charCodeAt(0)));
        jsonStr = new TextDecoder().decode(bytes);
      } catch {
        const binaryStr = atob(param);
        const bytes = new Uint8Array(Array.from(binaryStr, char => char.charCodeAt(0)));
        jsonStr = new TextDecoder().decode(bytes);
      }
    }

    if (!jsonStr) return null;

    const parsed = JSON.parse(jsonStr);

    // If it's a legacy uncompressed card design with direct keys, return it immediately
    if ('occasion' in parsed) {
      return parsed as CardDesign;
    }

    // Otherwise, reverse-map the abbreviated keys back to standard property names
    const REVERSE_DESIGN: Record<string, string> = Object.fromEntries(
      Object.entries(KEY_MAP_DESIGN).map(([k, v]) => [v, k])
    );
    const REVERSE_ELEMENT: Record<string, string> = Object.fromEntries(
      Object.entries(KEY_MAP_ELEMENT).map(([k, v]) => [v, k])
    );

    const fullDesign: any = {};
    for (const [shortKey, value] of Object.entries(parsed)) {
      const fullKey = REVERSE_DESIGN[shortKey] || shortKey;
      if (fullKey === 'elements' && Array.isArray(value)) {
        fullDesign[fullKey] = value.map(el => {
          const fullEl: any = {};
          for (const [shortElKey, elVal] of Object.entries(el)) {
            const fullElKey = REVERSE_ELEMENT[shortElKey] || shortElKey;
            fullEl[fullElKey] = elVal;
          }
          return fullEl;
        });
      } else {
        fullDesign[fullKey] = value;
      }
    }

    return fullDesign as CardDesign;
  } catch (err) {
    console.warn('URL parsing fallback active: Invalid or corrupted Card parameters verified', err);
    return null;
  }
}

export async function safeHtml2Canvas(element: HTMLElement, options: any): Promise<HTMLCanvasElement> {
  const originalStyles: { element: HTMLStyleElement; content: string }[] = [];
  const originalLinks: { element: HTMLLinkElement; disabled: boolean }[] = [];
  const temporaryStyles: HTMLStyleElement[] = [];

  try {
    // 1. Sanitize <style> elements
    const styleElements = Array.from(document.querySelectorAll('style'));
    for (const styleEl of styleElements) {
      if (styleEl.innerHTML.includes('oklch')) {
        originalStyles.push({ element: styleEl, content: styleEl.innerHTML });
        styleEl.innerHTML = styleEl.innerHTML.replace(/oklch\([^)]+\)/g, 'rgb(120, 120, 120)');
      }
    }

    // 2. Sanitize <link rel="stylesheet"> elements (if same-origin)
    const linkElements = Array.from(document.querySelectorAll('link[rel="stylesheet"]')) as HTMLLinkElement[];
    for (const link of linkElements) {
      try {
        const res = await fetch(link.href);
        if (res.ok) {
          let cssText = await res.text();
          if (cssText.includes('oklch')) {
            cssText = cssText.replace(/oklch\([^)]+\)/g, 'rgb(120, 120, 120)');
            
            const tempStyle = document.createElement('style');
            tempStyle.innerHTML = cssText;
            document.head.appendChild(tempStyle);
            temporaryStyles.push(tempStyle);
            
            originalLinks.push({ element: link, disabled: link.disabled });
            link.disabled = true;
          }
        }
      } catch (err) {
        // Cross-origin link or network issue, skip
        console.warn('Could not sanitize link stylesheet:', link.href, err);
      }
    }
  } catch (err) {
    console.error('Error during styles sanitization for html2canvas:', err);
  }

  try {
    const canvas = await html2canvas(element, options);
    return canvas;
  } finally {
    // Restore original <style> elements
    for (const style of originalStyles) {
      try {
        style.element.innerHTML = style.content;
      } catch (err) {
        console.warn('Failed to restore style tag content', err);
      }
    }

    // Remove temporary style tags
    for (const tempStyle of temporaryStyles) {
      try {
        tempStyle.remove();
      } catch (err) {
        console.warn('Failed to remove temp style tag', err);
      }
    }

    // Restore <link> elements
    for (const linkObj of originalLinks) {
      try {
        linkObj.element.disabled = linkObj.disabled;
      } catch (err) {
        console.warn('Failed to restore link element disabled state', err);
      }
    }
  }
}

/**
 * Builds CSS style properties for a text element including font size, color, alignment,
 * gradient text, drop shadow, border outline, and glow effects.
 */
export function buildTextStyle(el: CardElement): React.CSSProperties {
  const isGradient = !!el.textGradient && el.textGradient !== 'none';

  // Text Shadow & Glow
  const shadowParts: string[] = [];
  if (el.textShadowColor && (el.textShadowBlur || el.textShadowOffsetX || el.textShadowOffsetY)) {
    shadowParts.push(`${el.textShadowOffsetX || 2}px ${el.textShadowOffsetY || 2}px ${el.textShadowBlur || 4}px ${el.textShadowColor}`);
  }
  if (el.textGlowColor && el.textGlowRadius) {
    shadowParts.push(`0 0 ${el.textGlowRadius}px ${el.textGlowColor}`);
    shadowParts.push(`0 0 ${Math.round(el.textGlowRadius * 1.5)}px ${el.textGlowColor}`);
  }

  const textShadowCss = shadowParts.length > 0 ? shadowParts.join(', ') : undefined;

  // Text Stroke / Outline
  const webkitTextStroke = (el.textBorderWidth && el.textBorderWidth > 0 && el.textBorderColor)
    ? `${el.textBorderWidth}px ${el.textBorderColor}`
    : undefined;

  return {
    fontSize: `${el.fontSize || 16}px`,
    color: isGradient ? 'transparent' : (el.color || '#373234'),
    textAlign: el.align || 'center',
    background: isGradient ? el.textGradient : undefined,
    WebkitBackgroundClip: isGradient ? 'text' : undefined,
    WebkitTextFillColor: isGradient ? 'transparent' : undefined,
    textShadow: textShadowCss,
    WebkitTextStroke: webkitTextStroke,
  };
}
