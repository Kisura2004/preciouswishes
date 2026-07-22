import { CardDesign } from './types';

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
 * Compresses an image data URL using an offscreen canvas to keep shared payload weights light.
 * Limits the maximum dimension and outputs a highly-optimized JPEG format.
 */
export function compressImageBase64(dataUrl: string, maxDimension: number = 400): Promise<string> {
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
      // Export as compact JPEG with 0.6 quality for minimal size with great look
      const compressed = canvas.toDataURL('image/jpeg', 0.6);
      resolve(compressed);
    };
    img.onerror = () => {
      resolve(dataUrl);
    };
    img.src = dataUrl;
  });
}

/**
 * Encodes the CardDesign state object to a robust, URL-safe Base64 encoded string.
 * It automatically checks for massive custom raw images to prevent query string truncation limits.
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

  const jsonStr = JSON.stringify(copy);
  
  // Standard unicode-safe base64 encoding scheme to handle emojis perfectly
  const utf8Bytes = new TextEncoder().encode(jsonStr);
  const binaryStr = Array.from(utf8Bytes, byte => String.fromCharCode(byte)).join('');
  const base64Str = btoa(binaryStr);
  
  return encodeURIComponent(base64Str);
}

/**
 * Decodes a URL-safe Base64 representation of CardDesign state safely back to the object format.
 */
export function deserializeCard(param: string): CardDesign | null {
  if (!param) return null;
  try {
    const decodedB64 = decodeURIComponent(param);
    const binaryStr = atob(decodedB64);
    const bytes = new Uint8Array(Array.from(binaryStr, char => char.charCodeAt(0)));
    const jsonStr = new TextDecoder().decode(bytes);
    return JSON.parse(jsonStr) as CardDesign;
  } catch (err) {
    console.warn('URL parsing fallback active: Invalid or corrupted Card parameters verified', err);
    return null;
  }
}
