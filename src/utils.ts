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
