import { CardDesign } from '../types';
import { RATIO_PROFILES, FONTS_LIST } from '../constants';
import { safeHtml2Canvas, buildTextStyle, getEmojiSvgUrl } from '../utils';

export interface CardExportResult {
  dataUrl: string;
  width: number;
  height: number;
  ratioKey: 'landscape' | 'portrait' | 'square';
  ratioLabel: string;
  filename: string;
}

export interface ExportOptions {
  scale?: number;
  mode?: 'flat' | 'fold' | 'cover';
}

function getFontFamilyClass(fontId: string): string {
  const font = FONTS_LIST.find((f) => f.id === fontId);
  return font ? font.styleName : 'font-sans';
}

/**
 * High-fidelity card export engine.
 * Renders the CardDesign onto an unscaled, dedicated off-screen DOM canvas
 * with the EXACT dimensions of the chosen aspect ratio (Landscape 800x600, Portrait 500x700, Square 600x600).
 * Produces crisp 2x HD PNG output with 100% faithful aspect ratio and zero distortion.
 */
export async function exportCardAsImage(
  design: CardDesign,
  options: ExportOptions = {}
): Promise<CardExportResult> {
  const ratioKey = (design.aspectRatio || 'landscape') as 'landscape' | 'portrait' | 'square';
  const profile = RATIO_PROFILES[ratioKey] || RATIO_PROFILES.landscape;
  const scaleMultiplier = options.scale || 2.0; // 2x crisp HD by default
  const isFoldMode = options.mode === 'fold';
  const isCoverOnly = options.mode === 'cover';

  const baseWidth = isFoldMode ? profile.editorWidth * 2 : profile.editorWidth;
  const baseHeight = profile.editorHeight;

  // Create clean isolated container in DOM
  const container = document.createElement('div');
  container.id = `pw-export-root-${Date.now()}`;
  container.style.position = 'fixed';
  container.style.left = '-99999px';
  container.style.top = '0px';
  container.style.width = `${baseWidth}px`;
  container.style.height = `${baseHeight}px`;
  container.style.overflow = 'hidden';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '-99999';
  container.style.margin = '0';
  container.style.padding = '0';
  container.style.boxSizing = 'border-box';
  container.style.fontFamily = 'Plus Jakarta Sans, sans-serif';

  const imageLoadPromises: Promise<any>[] = [];

  // Helper to build high-fidelity cover element
  const buildCoverPage = () => {
    const coverDiv = document.createElement('div');
    coverDiv.style.width = `${profile.editorWidth}px`;
    coverDiv.style.height = `${profile.editorHeight}px`;
    coverDiv.style.position = 'relative';
    coverDiv.style.display = 'flex';
    coverDiv.style.flexDirection = 'column';
    coverDiv.style.justifyContent = 'space-between';
    coverDiv.style.padding = '40px';
    coverDiv.style.boxSizing = 'border-box';
    coverDiv.style.color = '#ffffff';
    coverDiv.style.overflow = 'hidden';

    if (design.coverImage && design.coverImageFull) {
      coverDiv.style.backgroundImage = `url('${design.coverImage}')`;
      coverDiv.style.backgroundSize = 'cover';
      coverDiv.style.backgroundPosition = 'center';
      coverDiv.style.backgroundRepeat = 'no-repeat';

      const coverImg = new Image();
      if (!design.coverImage.startsWith('data:')) {
        coverImg.crossOrigin = 'anonymous';
      }
      imageLoadPromises.push(
        new Promise((res) => {
          coverImg.onload = res;
          coverImg.onerror = res;
          coverImg.src = design.coverImage!;
        })
      );
    } else {
      coverDiv.style.background = design.coverGradient || design.coverColor || '#f43f5e';
    }

    // Pattern overlays
    if ((!design.coverImageFull || !design.coverImage) && design.coverPattern === 'stars') {
      const starPat = document.createElement('div');
      starPat.style.position = 'absolute';
      starPat.style.inset = '0';
      starPat.style.opacity = '0.18';
      starPat.style.backgroundImage = 'radial-gradient(circle, white 10%, transparent 11%)';
      starPat.style.backgroundSize = '24px 24px';
      starPat.style.pointerEvents = 'none';
      coverDiv.appendChild(starPat);
    } else if ((!design.coverImageFull || !design.coverImage) && design.coverPattern === 'stripes') {
      const strPat = document.createElement('div');
      strPat.style.position = 'absolute';
      strPat.style.inset = '0';
      strPat.style.opacity = '0.15';
      strPat.style.backgroundImage = 'linear-gradient(45deg, white 25%, transparent 25%, transparent 75%, white 75%, white)';
      strPat.style.backgroundSize = '30px 30px';
      strPat.style.pointerEvents = 'none';
      coverDiv.appendChild(strPat);
    }

    // Top-left and bottom-right subtle corner flourishes
    const c1 = document.createElement('div');
    c1.style.position = 'absolute';
    c1.style.top = '16px';
    c1.style.left = '16px';
    c1.style.width = '24px';
    c1.style.height = '24px';
    c1.style.borderTop = '2px solid rgba(255,255,255,0.3)';
    c1.style.borderLeft = '2px solid rgba(255,255,255,0.3)';
    coverDiv.appendChild(c1);

    const c2 = document.createElement('div');
    c2.style.position = 'absolute';
    c2.style.bottom = '16px';
    c2.style.right = '16px';
    c2.style.width = '24px';
    c2.style.height = '24px';
    c2.style.borderBottom = '2px solid rgba(255,255,255,0.3)';
    c2.style.borderRight = '2px solid rgba(255,255,255,0.3)';
    coverDiv.appendChild(c2);

    // Cover Center Content (Photo / Custom Stamp Image / Emoji Stamp + Titles)
    const coverContent = document.createElement('div');
    coverContent.style.display = 'flex';
    coverContent.style.flexDirection = 'column';
    coverContent.style.alignItems = 'center';
    coverContent.style.justifyContent = 'center';
    coverContent.style.flex = '1';
    coverContent.style.gap = '14px';
    coverContent.style.textAlign = 'center';
    coverContent.style.zIndex = '2';

    // 1. Framed Cover Photo (if not full bleed)
    if (design.coverImage && !design.coverImageFull) {
      const cImg = document.createElement('img');
      cImg.style.width = '140px';
      cImg.style.height = '140px';
      cImg.style.objectFit = 'cover';
      cImg.style.borderRadius = '16px';
      cImg.style.border = '3px solid rgba(255, 255, 255, 0.9)';
      cImg.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.22)';
      if (!design.coverImage.startsWith('data:')) {
        cImg.crossOrigin = 'anonymous';
      }
      imageLoadPromises.push(
        new Promise((res) => {
          cImg.onload = res;
          cImg.onerror = res;
          cImg.src = design.coverImage!;
        })
      );
      coverContent.appendChild(cImg);
    } 
    // 2. Custom User-Uploaded Stamp Image or Sticker
    else if (design.coverStampImage) {
      const stampWrapper = document.createElement('div');
      stampWrapper.style.width = '64px';
      stampWrapper.style.height = '64px';
      stampWrapper.style.borderRadius = '20px';
      stampWrapper.style.border = '2px solid rgba(255, 255, 255, 0.8)';
      stampWrapper.style.background = 'rgba(255, 255, 255, 0.2)';
      stampWrapper.style.padding = '4px';
      stampWrapper.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.15)';
      stampWrapper.style.overflow = 'hidden';
      stampWrapper.style.display = 'flex';
      stampWrapper.style.alignItems = 'center';
      stampWrapper.style.justifyContent = 'center';

      const stampImg = document.createElement('img');
      stampImg.style.width = '100%';
      stampImg.style.height = '100%';
      stampImg.style.objectFit = 'cover';
      stampImg.style.borderRadius = '16px';
      if (!design.coverStampImage.startsWith('data:')) {
        stampImg.crossOrigin = 'anonymous';
      }
      imageLoadPromises.push(
        new Promise((res) => {
          stampImg.onload = res;
          stampImg.onerror = res;
          stampImg.src = design.coverStampImage!;
        })
      );
      stampWrapper.appendChild(stampImg);
      coverContent.appendChild(stampWrapper);
    }
    // 3. Emoji Stamp
    else if (design.coverEmoji && design.coverEmoji !== 'none') {
      const emojiWrapper = document.createElement('div');
      emojiWrapper.style.width = '56px';
      emojiWrapper.style.height = '56px';
      emojiWrapper.style.borderRadius = '18px';
      emojiWrapper.style.border = '1px solid rgba(255, 255, 255, 0.3)';
      emojiWrapper.style.background = 'rgba(255, 255, 255, 0.2)';
      emojiWrapper.style.display = 'flex';
      emojiWrapper.style.alignItems = 'center';
      emojiWrapper.style.justifyContent = 'center';
      emojiWrapper.style.fontSize = '32px';
      emojiWrapper.textContent = design.coverEmoji;
      coverContent.appendChild(emojiWrapper);
    }

    const titleH = document.createElement('h2');
    titleH.style.fontFamily = 'Playfair Display, serif';
    titleH.style.fontSize = '24px';
    titleH.style.fontWeight = 'bold';
    titleH.style.margin = '0';
    titleH.style.textShadow = '0 2px 8px rgba(0,0,0,0.25)';
    titleH.style.letterSpacing = '0.04em';
    titleH.style.textTransform = 'uppercase';
    titleH.textContent = design.coverTitle || 'A Special Greeting';
    coverContent.appendChild(titleH);

    if (design.coverSubtitle) {
      const subP = document.createElement('p');
      subP.style.fontSize = '12px';
      subP.style.opacity = '0.9';
      subP.style.margin = '0';
      subP.style.fontStyle = 'italic';
      subP.textContent = design.coverSubtitle;
      coverContent.appendChild(subP);
    }

    coverDiv.appendChild(coverContent);

    // Subtle footer watermark
    const footerMark = document.createElement('div');
    footerMark.style.textAlign = 'center';
    footerMark.style.fontSize = '10px';
    footerMark.style.letterSpacing = '0.08em';
    footerMark.style.opacity = '0.6';
    footerMark.textContent = 'PRECIOUS WISHES';
    coverDiv.appendChild(footerMark);

    return coverDiv;
  };

  if (isCoverOnly) {
    // ----------------------------------------------------
    // COVER ONLY EXPORT (Exact card ratio: 4:3, 5:7, or 1:1)
    // ----------------------------------------------------
    container.appendChild(buildCoverPage());
  } else if (!isFoldMode) {
    // ----------------------------------------------------
    // FLAT INSIDE CARD EXPORT (Exact card ratio: 4:3, 5:7, or 1:1)
    // ----------------------------------------------------
    const cardDiv = document.createElement('div');
    cardDiv.style.position = 'relative';
    cardDiv.style.width = `${baseWidth}px`;
    cardDiv.style.height = `${baseHeight}px`;
    cardDiv.style.overflow = 'hidden';
    cardDiv.style.background = design.backgroundGradient || design.backgroundColor || '#ffffff';
    cardDiv.style.boxSizing = 'border-box';

    // 1. Background image
    if (design.backgroundImage) {
      const bgDiv = document.createElement('div');
      bgDiv.style.position = 'absolute';
      bgDiv.style.inset = '0';
      bgDiv.style.backgroundImage = `url('${design.backgroundImage}')`;
      bgDiv.style.backgroundSize = design.backgroundImageFit === 'tile' ? 'auto' : (design.backgroundImageFit || 'cover');
      bgDiv.style.backgroundRepeat = design.backgroundImageFit === 'tile' ? 'repeat' : 'no-repeat';
      bgDiv.style.backgroundPosition = 'center';
      bgDiv.style.opacity = `${(design.backgroundImageOpacity ?? 100) / 100}`;
      bgDiv.style.filter = `blur(${design.backgroundImageBlur || 0}px) brightness(${design.backgroundImageBrightness ?? 100}%) contrast(${design.backgroundImageContrast ?? 100}%)`;
      bgDiv.style.zIndex = '0';
      cardDiv.appendChild(bgDiv);

      // Preload background image
      const bgImg = new Image();
      bgImg.crossOrigin = 'anonymous';
      imageLoadPromises.push(
        new Promise((res) => {
          bgImg.onload = res;
          bgImg.onerror = res;
          bgImg.src = design.backgroundImage!;
        })
      );
    }

    // 2. Background Patterns
    if (design.backgroundPattern && design.backgroundPattern !== 'none') {
      const patternDiv = document.createElement('div');
      patternDiv.style.position = 'absolute';
      patternDiv.style.inset = '0';
      patternDiv.style.pointerEvents = 'none';
      patternDiv.style.zIndex = '1';
      patternDiv.className = `pattern-${design.backgroundPattern}`;
      patternDiv.style.opacity = '0.4';
      cardDiv.appendChild(patternDiv);
    }

    // 3. Border styling
    if (design.borderStyle && design.borderStyle !== 'none') {
      const borderDiv = document.createElement('div');
      borderDiv.style.position = 'absolute';
      const margin = design.borderMargin ?? 12;
      borderDiv.style.inset = `${margin}px`;
      borderDiv.style.border = `${design.borderWidth ?? 2}px ${design.borderStyle} ${design.borderColor ?? '#d97706'}`;
      borderDiv.style.borderRadius = `${design.borderRadius ?? 8}px`;
      borderDiv.style.pointerEvents = 'none';
      borderDiv.style.zIndex = '10';
      borderDiv.style.boxSizing = 'border-box';
      cardDiv.appendChild(borderDiv);
    }

    // 4. Design Elements
    const sortedElements = [...(design.elements || [])].sort((a, b) => (a.zIndex || 1) - (b.zIndex || 1));

    sortedElements.forEach((el) => {
      const elWrapper = document.createElement('div');
      elWrapper.style.position = 'absolute';
      elWrapper.style.left = `${el.x}%`;
      elWrapper.style.top = `${el.y}%`;
      elWrapper.style.zIndex = `${el.zIndex || 1}`;
      elWrapper.style.transform = `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`;
      elWrapper.style.boxSizing = 'border-box';
      elWrapper.style.pointerEvents = 'none';

      if (el.type === 'text') {
        const textP = document.createElement('p');
        const fontClass = getFontFamilyClass(el.fontFamily || 'font-sans');
        textP.className = `${fontClass} ${el.bold ? 'font-bold' : ''} ${el.italic ? 'italic' : ''}`;
        
        const styleObj = buildTextStyle(el);
        Object.assign(textP.style, styleObj);
        textP.style.margin = '0';
        textP.style.padding = '0';
        textP.style.whiteSpace = 'pre-wrap';
        textP.style.wordBreak = 'break-word';
        textP.style.lineHeight = '1.5';
        if (el.width) {
          textP.style.width = `${el.width}px`;
        }
        textP.textContent = el.text || '';
        elWrapper.appendChild(textP);
      } else if (el.type === 'image') {
        const imgDiv = document.createElement('div');
        const imgW = el.width || 120;
        const imgH = el.height || 100;
        imgDiv.style.width = `${imgW}px`;
        imgDiv.style.height = `${imgH}px`;
        imgDiv.style.borderRadius = `${el.borderRadius ?? 8}px`;
        imgDiv.style.overflow = 'hidden';
        imgDiv.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';

        const imgEl = document.createElement('img');
        imgEl.style.width = '100%';
        imgEl.style.height = '100%';
        imgEl.style.objectFit = (el.objectFit as any) || 'cover';
        imgEl.style.display = 'block';
        if (!el.src?.startsWith('data:')) {
          imgEl.crossOrigin = 'anonymous';
        }
        imgEl.referrerPolicy = 'no-referrer';

        imageLoadPromises.push(
          new Promise((res) => {
            imgEl.onload = res;
            imgEl.onerror = res;
            imgEl.src = el.src || '';
          })
        );

        imgDiv.appendChild(imgEl);
        elWrapper.appendChild(imgDiv);
      } else if (el.type === 'sticker') {
        const stickerDiv = document.createElement('div');
        const stickerSize = el.width || el.fontSize || 44;
        stickerDiv.style.width = `${stickerSize}px`;
        stickerDiv.style.height = `${stickerSize}px`;
        stickerDiv.style.display = 'flex';
        stickerDiv.style.alignItems = 'center';
        stickerDiv.style.justifyContent = 'center';

        const isUrl = el.src?.startsWith('http') || el.src?.startsWith('data:');
        if (isUrl) {
          const sImg = document.createElement('img');
          sImg.style.maxWidth = '100%';
          sImg.style.maxHeight = '100%';
          sImg.style.objectFit = 'contain';
          if (!el.src?.startsWith('data:')) {
            sImg.crossOrigin = 'anonymous';
          }
          imageLoadPromises.push(
            new Promise((res) => {
              sImg.onload = res;
              sImg.onerror = res;
              sImg.src = el.src || '';
            })
          );
          stickerDiv.appendChild(sImg);
        } else {
          // Native emoji or Twemoji SVG
          const twemojiUrl = getEmojiSvgUrl(el.src || '✨');
          const twImg = document.createElement('img');
          twImg.style.width = '100%';
          twImg.style.height = '100%';
          twImg.style.objectFit = 'contain';
          twImg.crossOrigin = 'anonymous';
          imageLoadPromises.push(
            new Promise((res) => {
              twImg.onload = res;
              twImg.onerror = () => {
                // Fallback text if network blocked
                stickerDiv.innerHTML = `<span style="font-size:${stickerSize * 0.8}px;line-height:1;">${el.src || '✨'}</span>`;
                res(null);
              };
              twImg.src = twemojiUrl;
            })
          );
          stickerDiv.appendChild(twImg);
        }
        elWrapper.appendChild(stickerDiv);
      }

      cardDiv.appendChild(elWrapper);
    });

    container.appendChild(cardDiv);
  } else {
    // ----------------------------------------------------
    // FOLD CARD SPREAD (Cover on Left, Inside on Right)
    // Both pages have EXACT ratio width and height
    // ----------------------------------------------------
    const spreadDiv = document.createElement('div');
    spreadDiv.style.display = 'flex';
    spreadDiv.style.width = `${baseWidth}px`;
    spreadDiv.style.height = `${baseHeight}px`;
    spreadDiv.style.overflow = 'hidden';

    // Left Page: Cover (Using unified buildCoverPage)
    const coverDiv = buildCoverPage();

    // Center fold crease line
    const creaseDiv = document.createElement('div');
    creaseDiv.style.width = '2px';
    creaseDiv.style.height = `${baseHeight}px`;
    creaseDiv.style.background = 'rgba(0, 0, 0, 0.08)';
    creaseDiv.style.boxShadow = 'inset 1px 0 2px rgba(0,0,0,0.1)';

    // Right Page: Inside Card (Canvas)
    const insideDiv = document.createElement('div');
    insideDiv.style.width = `${profile.editorWidth}px`;
    insideDiv.style.height = `${profile.editorHeight}px`;
    insideDiv.style.position = 'relative';
    insideDiv.style.overflow = 'hidden';
    insideDiv.style.background = design.backgroundGradient || design.backgroundColor || '#ffffff';

    if (design.backgroundImage) {
      const bgDiv = document.createElement('div');
      bgDiv.style.position = 'absolute';
      bgDiv.style.inset = '0';
      bgDiv.style.backgroundImage = `url('${design.backgroundImage}')`;
      bgDiv.style.backgroundSize = design.backgroundImageFit === 'tile' ? 'auto' : (design.backgroundImageFit || 'cover');
      bgDiv.style.backgroundRepeat = design.backgroundImageFit === 'tile' ? 'repeat' : 'no-repeat';
      bgDiv.style.backgroundPosition = 'center';
      bgDiv.style.opacity = `${(design.backgroundImageOpacity ?? 100) / 100}`;
      bgDiv.style.filter = `blur(${design.backgroundImageBlur || 0}px) brightness(${design.backgroundImageBrightness ?? 100}%) contrast(${design.backgroundImageContrast ?? 100}%)`;
      insideDiv.appendChild(bgDiv);
    }

    // Inside elements
    (design.elements || []).forEach((el) => {
      const elWrapper = document.createElement('div');
      elWrapper.style.position = 'absolute';
      elWrapper.style.left = `${el.x}%`;
      elWrapper.style.top = `${el.y}%`;
      elWrapper.style.zIndex = `${el.zIndex || 1}`;
      elWrapper.style.transform = `translate(-50%, -50%) rotate(${el.rotation || 0}deg)`;

      if (el.type === 'text') {
        const textP = document.createElement('p');
        const fontClass = getFontFamilyClass(el.fontFamily || 'font-sans');
        textP.className = `${fontClass} ${el.bold ? 'font-bold' : ''} ${el.italic ? 'italic' : ''}`;
        Object.assign(textP.style, buildTextStyle(el));
        textP.style.margin = '0';
        textP.style.whiteSpace = 'pre-wrap';
        textP.style.wordBreak = 'break-word';
        if (el.width) textP.style.width = `${el.width}px`;
        textP.textContent = el.text || '';
        elWrapper.appendChild(textP);
      } else if (el.type === 'image') {
        const imgEl = document.createElement('img');
        imgEl.style.width = `${el.width || 120}px`;
        imgEl.style.height = `${el.height || 100}px`;
        imgEl.style.objectFit = (el.objectFit as any) || 'cover';
        imgEl.style.borderRadius = `${el.borderRadius ?? 8}px`;
        if (!el.src?.startsWith('data:')) {
          imgEl.crossOrigin = 'anonymous';
        }
        imageLoadPromises.push(
          new Promise((res) => {
            imgEl.onload = res;
            imgEl.onerror = res;
            imgEl.src = el.src || '';
          })
        );
        elWrapper.appendChild(imgEl);
      } else if (el.type === 'sticker') {
        const stickerDiv = document.createElement('div');
        const sz = el.width || el.fontSize || 40;
        stickerDiv.style.width = `${sz}px`;
        stickerDiv.style.height = `${sz}px`;
        stickerDiv.innerHTML = `<span style="font-size:${sz * 0.8}px;line-height:1;">${el.src || '✨'}</span>`;
        elWrapper.appendChild(stickerDiv);
      }
      insideDiv.appendChild(elWrapper);
    });

    spreadDiv.appendChild(coverDiv);
    spreadDiv.appendChild(creaseDiv);
    spreadDiv.appendChild(insideDiv);
    container.appendChild(spreadDiv);
  }

  // Mount to body for layout and font rendering
  document.body.appendChild(container);

  try {
    // Wait for all image dependencies (timeout fallback at 1800ms)
    await Promise.race([
      Promise.all(imageLoadPromises),
      new Promise((res) => setTimeout(res, 1800))
    ]);

    // Give browser time to finish font metrics and paint
    await new Promise((resolve) => setTimeout(resolve, 140));

    const canvas = await safeHtml2Canvas(container, {
      width: baseWidth,
      height: baseHeight,
      scale: scaleMultiplier,
      useCORS: true,
      allowTaint: false,
      backgroundColor: null,
      logging: false,
      scrollX: 0,
      scrollY: 0
    });

    const dataUrl = canvas.toDataURL('image/png', 1.0);
    const finalWidth = canvas.width;
    const finalHeight = canvas.height;

    const occasionSlug = (design.occasion || 'greeting').toLowerCase().replace(/[^a-z0-9]/g, '_');
    const ratioSlug = ratioKey;
    const modeSlug = isFoldMode ? 'fold' : isCoverOnly ? 'cover' : 'inside';
    const filename = `preciouswishes_${occasionSlug}_${modeSlug}_${ratioSlug}_hd.png`;

    return {
      dataUrl,
      width: finalWidth,
      height: finalHeight,
      ratioKey,
      ratioLabel: profile.name,
      filename
    };
  } finally {
    // Clean up DOM node
    if (document.body.contains(container)) {
      document.body.removeChild(container);
    }
  }
}
