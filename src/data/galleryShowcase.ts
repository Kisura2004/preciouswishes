import { CardDesign } from '../types';

export interface GalleryShowcaseCard {
  id: string;
  title: string;
  occasion: string;
  description: string;
  tag: string;
  cozyNote: string;
  design: CardDesign;
  createdAt?: string;
}

export const CURATED_GALLERY_SHOWCASE: GalleryShowcaseCard[] = [
  {
    id: 'showcase_ghibli_sunset',
    title: 'Studio Ghibli Sunset Meadow',
    occasion: 'anniversary',
    tag: 'Ghibli Style • Romance',
    cozyNote: 'Soft twilight pastel palette with golden lettering',
    description: 'Dreamy watercolor sunset meadow inspired by classic animation. Features warm glowing hand-script typography and gentle cherry blossoms.',
    design: {
      occasion: 'anniversary',
      backgroundColor: '#fdf2f8',
      backgroundImage: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
      backgroundImageOpacity: 92,
      backgroundImageFit: 'cover',
      aspectRatio: 'portrait',
      musicTrack: 'anniversary',
      coverColor: '#e11d48',
      coverGradient: 'linear-gradient(135deg, #be123c, #fb7185)',
      coverTitle: 'For My One & Only',
      coverSubtitle: 'A gentle twilight wish delivered with love',
      coverEmoji: '🌸',
      elements: [
        { id: 'gb1', type: 'text', x: 50, y: 22, rotation: 0, zIndex: 2, text: 'HAPPY ANNIVERSARY', fontFamily: 'font-dancing', fontSize: 34, color: '#ffffff', align: 'center', bold: true, textShadowColor: 'rgba(190, 18, 60, 0.8)', textShadowBlur: 10 },
        { id: 'gb2', type: 'text', x: 50, y: 46, rotation: 0, zIndex: 3, text: 'You are my favorite dream come true 💕', fontFamily: 'font-vibes', fontSize: 26, color: '#fef08a', align: 'center', textGlowColor: '#facc15', textGlowRadius: 10 },
        { id: 'gb3', type: 'text', x: 50, y: 74, rotation: 0, zIndex: 4, text: 'Living life by your side feels like walking through a warm sunlit fairytale. Thank you for every laugh, embrace, and quiet cup of tea.', fontFamily: 'font-sans', fontSize: 14, color: '#ffffff', align: 'center', textShadowColor: 'rgba(0,0,0,0.4)', textShadowBlur: 4 },
        { id: 'gb4', type: 'sticker', x: 16, y: 16, rotation: -12, zIndex: 5, src: '🌸', width: 38, height: 38 },
        { id: 'gb5', type: 'sticker', x: 84, y: 16, rotation: 12, zIndex: 6, src: '🌹', width: 38, height: 38 },
        { id: 'gb6', type: 'sticker', x: 50, y: 58, rotation: 0, zIndex: 7, src: '✨', width: 28, height: 28 }
      ]
    }
  },
  {
    id: 'showcase_cottagecore_wildflowers',
    title: 'Cottagecore Wildflower Haven',
    occasion: 'anniversary',
    tag: 'Cottagecore Warmth',
    cozyNote: 'Sun-dappled meadow with amber calligraphy',
    description: 'Golden sunlit meadow blossoms with deep honey and terracotta handwriting. Perfect for romantic anniversaries and heartfelt memories.',
    design: {
      occasion: 'anniversary',
      backgroundColor: '#fffdf7',
      backgroundImage: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
      backgroundImageOpacity: 88,
      aspectRatio: 'portrait',
      musicTrack: 'anniversary',
      coverColor: '#d97706',
      coverGradient: 'linear-gradient(135deg, #b45309, #f59e0b, #fed7aa)',
      coverTitle: 'Our Story in Sunlight',
      coverSubtitle: 'Handcrafted with warmth and quiet joy',
      coverEmoji: '🌿',
      elements: [
        { id: 'cw1', type: 'text', x: 50, y: 24, rotation: 0, zIndex: 2, text: 'Home Is Wherever You Are', fontFamily: 'font-caveat', fontSize: 40, color: '#451a03', align: 'center', bold: true, textShadowColor: 'rgba(255,255,255,0.7)', textShadowBlur: 8 },
        { id: 'cw2', type: 'text', x: 50, y: 48, rotation: 0, zIndex: 3, text: 'OUR BEAUTIFUL DAYS', fontFamily: 'font-cinzel', fontSize: 20, color: '#78350f', align: 'center', bold: true },
        { id: 'cw3', type: 'text', x: 50, y: 74, rotation: 0, zIndex: 4, text: 'Loving you is as natural as breathing and as warm as a lazy Sunday afternoon in the countryside. I treasure you endlessly.', fontFamily: 'font-sans', fontSize: 14, color: '#271003', align: 'center' },
        { id: 'cw4', type: 'sticker', x: 50, y: 58, rotation: 0, zIndex: 5, src: '💌', width: 34, height: 34 }
      ]
    }
  },
  {
    id: 'showcase_warm_terracotta',
    title: 'Warm Terracotta & Dried Botanicals',
    occasion: 'thankyou',
    tag: 'Heartfelt Gratitude',
    cozyNote: 'Earthy ceramic tones with elegant Roman typography',
    description: 'Artisan landscape design inspired by botanical pressed flowers, morning coffee, and heartfelt thank-you sentiments.',
    design: {
      occasion: 'thankyou',
      backgroundColor: '#fef3c7',
      backgroundImage: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=1200&q=80',
      backgroundImageOpacity: 85,
      aspectRatio: 'landscape',
      musicTrack: 'thankyou',
      coverColor: '#b45309',
      coverGradient: 'linear-gradient(135deg, #78350f, #d97706)',
      coverTitle: 'Deeply Thankful',
      coverSubtitle: 'For your kindness, care, and generosity',
      coverEmoji: '☕',
      elements: [
        { id: 'wt1', type: 'text', x: 50, y: 22, rotation: 0, zIndex: 2, text: 'WITH HEARTFELT GRATITUDE', fontFamily: 'font-cinzel', fontSize: 28, color: '#78350f', align: 'center', bold: true },
        { id: 'wt2', type: 'text', x: 50, y: 44, rotation: 0, zIndex: 3, text: 'Thank You For Everything', fontFamily: 'font-vibes', fontSize: 36, color: '#9a3412', align: 'center' },
        { id: 'wt3', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 4, text: 'Your endless generosity, warm smile, and constant support made an incredible difference. Wishing you all the happiness and peace you give so freely to others.', fontFamily: 'font-sans', fontSize: 15, color: '#431407', align: 'center' },
        { id: 'wt4', type: 'sticker', x: 18, y: 48, rotation: -8, zIndex: 5, src: '🌿', width: 36, height: 36 },
        { id: 'wt5', type: 'sticker', x: 82, y: 48, rotation: 8, zIndex: 6, src: '☕', width: 36, height: 36 }
      ]
    }
  },
  {
    id: 'showcase_cozy_hearth',
    title: 'Cozy Hearth & Winter Glow',
    occasion: 'christmas',
    tag: 'Warm Holiday Comfort',
    cozyNote: 'Crackling firelight with pine cones and amber cocoa',
    description: 'A deeply comforting winter evening card featuring glowing fireplace warmth, hot cocoa, and golden handwritten holiday greetings.',
    design: {
      occasion: 'christmas',
      backgroundColor: '#1c1917',
      backgroundImage: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=1200&q=80',
      backgroundImageOpacity: 85,
      aspectRatio: 'portrait',
      musicTrack: 'christmas',
      coverColor: '#15803d',
      coverGradient: 'linear-gradient(135deg, #14532d, #15803d, #b91c1c)',
      coverTitle: 'Warmest Holiday Wishes',
      coverSubtitle: 'May your hearth be cozy and your spirits bright',
      coverEmoji: '🕯️',
      elements: [
        { id: 'ch1', type: 'text', x: 50, y: 20, rotation: 0, zIndex: 2, text: 'WARM HOLIDAY WISHES', fontFamily: 'font-cinzel', fontSize: 26, color: '#fef08a', align: 'center', bold: true, textShadowColor: '#b45309', textShadowBlur: 8 },
        { id: 'ch2', type: 'text', x: 50, y: 44, rotation: 0, zIndex: 3, text: 'May Your Days Be Cozy & Bright', fontFamily: 'font-dancing', fontSize: 32, color: '#ffffff', align: 'center', textShadowColor: 'rgba(0,0,0,0.6)', textShadowBlur: 6 },
        { id: 'ch3', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 4, text: 'Gather close around the fire, sip some spiced hot cocoa, and share warm memories with the ones you love most.', fontFamily: 'font-sans', fontSize: 14, color: '#fef3c7', align: 'center' },
        { id: 'ch4', type: 'sticker', x: 50, y: 56, rotation: 0, zIndex: 5, src: '🕯️', width: 36, height: 36 },
        { id: 'ch5', type: 'sticker', x: 18, y: 22, rotation: -15, zIndex: 6, src: '✨', width: 28, height: 28 },
        { id: 'ch6', type: 'sticker', x: 82, y: 22, rotation: 15, zIndex: 7, src: '🎁', width: 32, height: 32 }
      ]
    }
  },
  {
    id: 'showcase_floral_birthday',
    title: 'Floral Watercolor Birthday Bloom',
    occasion: 'birthday',
    tag: 'Fresh Morning Florals',
    cozyNote: 'Delicate botanical blooms with joyful script',
    description: 'Bright and cheerful spring watercolor card featuring morning sunshine, peony blossoms, and a sweet celebratory birthday wish.',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fff7ed',
      backgroundImage: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80',
      backgroundImageOpacity: 88,
      aspectRatio: 'square',
      musicTrack: 'birthday',
      coverColor: '#ec4899',
      coverGradient: 'linear-gradient(135deg, #db2777, #f472b6, #fbbf24)',
      coverTitle: 'Happy Birthday Celebration',
      coverSubtitle: 'Wishing you sunshine and sweet surprises',
      coverEmoji: '🎂',
      elements: [
        { id: 'fb1', type: 'text', x: 50, y: 22, rotation: 0, zIndex: 2, text: 'HAPPIEST BIRTHDAY!', fontFamily: 'font-dancing', fontSize: 34, color: '#831843', align: 'center', bold: true },
        { id: 'fb2', type: 'text', x: 50, y: 46, rotation: 0, zIndex: 3, text: 'May this year bloom with wonder 🌺', fontFamily: 'font-vibes', fontSize: 26, color: '#9d174d', align: 'center' },
        { id: 'fb3', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 4, text: 'Sending you immense love, endless laughter, and beautiful new adventures. Enjoy your special celebration!', fontFamily: 'font-sans', fontSize: 14, color: '#500724', align: 'center' },
        { id: 'fb4', type: 'sticker', x: 50, y: 57, rotation: 0, zIndex: 5, src: '🎂', width: 38, height: 38 },
        { id: 'fb5', type: 'sticker', x: 20, y: 20, rotation: -10, zIndex: 6, src: '🎉', width: 30, height: 30 },
        { id: 'fb6', type: 'sticker', x: 80, y: 20, rotation: 10, zIndex: 7, src: '✨', width: 30, height: 30 }
      ]
    }
  },
  {
    id: 'showcase_champagne_twilight',
    title: 'Champagne Sparkle & Golden Twilight',
    occasion: 'birthday',
    tag: 'Golden Hour Sparkle',
    cozyNote: 'Festive bubbles with golden foil calligraphy',
    description: 'Golden hour bokeh background with warm shimmering confetti and celebratory champagne glasses.',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fefce8',
      backgroundImage: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
      backgroundImageOpacity: 90,
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      coverColor: '#ca8a04',
      coverGradient: 'linear-gradient(135deg, #a16207, #eab308, #fde047)',
      coverTitle: 'Raise a Toast',
      coverSubtitle: 'To another year of brilliance and joy',
      coverEmoji: '🥂',
      elements: [
        { id: 'ct1', type: 'text', x: 50, y: 24, rotation: 0, zIndex: 2, text: 'CHEERS TO ANOTHER AMAZING YEAR', fontFamily: 'font-cinzel', fontSize: 26, color: '#713f12', align: 'center', bold: true },
        { id: 'ct2', type: 'text', x: 50, y: 46, rotation: 0, zIndex: 3, text: 'Happy Birthday to You', fontFamily: 'font-vibes', fontSize: 38, color: '#854d0e', align: 'center' },
        { id: 'ct3', type: 'text', x: 50, y: 74, rotation: 0, zIndex: 4, text: 'Here is to new milestones, cherished memories, and dreams realized. You deserve all the good things coming your way.', fontFamily: 'font-sans', fontSize: 14, color: '#422006', align: 'center' },
        { id: 'ct4', type: 'sticker', x: 18, y: 48, rotation: -12, zIndex: 5, src: '🥂', width: 38, height: 38 },
        { id: 'ct5', type: 'sticker', x: 82, y: 48, rotation: 12, zIndex: 6, src: '✨', width: 34, height: 34 }
      ]
    }
  },
  {
    id: 'showcase_eucalyptus_wedding',
    title: 'Eucalyptus & Ivory Linen Wedding',
    occasion: 'wedding',
    tag: 'Botanical Romance',
    cozyNote: 'Fresh organic greens with timeless Roman lettering',
    description: 'Calm and sophisticated ivory linen with soft watercolor eucalyptus foliage. Perfect for weddings, vows, and milestone engagements.',
    design: {
      occasion: 'wedding',
      backgroundColor: '#f8fafc',
      backgroundImage: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
      backgroundImageOpacity: 86,
      aspectRatio: 'portrait',
      musicTrack: 'wedding',
      coverColor: '#0f766e',
      coverGradient: 'linear-gradient(135deg, #115e59, #0d9488, #99f6e4)',
      coverTitle: 'To Love & Cherish',
      coverSubtitle: 'Celebrating two hearts joined in harmony',
      coverEmoji: '🕊️',
      elements: [
        { id: 'ew1', type: 'text', x: 50, y: 22, rotation: 0, zIndex: 2, text: 'CONGRATULATIONS ON YOUR WEDDING', fontFamily: 'font-cinzel', fontSize: 24, color: '#134e4a', align: 'center', bold: true },
        { id: 'ew2', type: 'text', x: 50, y: 44, rotation: 0, zIndex: 3, text: 'A Lifetime of Love Begins Today', fontFamily: 'font-serif', fontSize: 28, color: '#115e59', align: 'center', italic: true },
        { id: 'ew3', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 4, text: 'May your marriage be filled with tender moments, deep understanding, and boundless laughter for all the years to come.', fontFamily: 'font-sans', fontSize: 14, color: '#042f2e', align: 'center' },
        { id: 'ew4', type: 'sticker', x: 50, y: 57, rotation: 0, zIndex: 5, src: '🕊️', width: 36, height: 36 },
        { id: 'ew5', type: 'sticker', x: 20, y: 22, rotation: -8, zIndex: 6, src: '🌿', width: 32, height: 32 },
        { id: 'ew6', type: 'sticker', x: 80, y: 22, rotation: 8, zIndex: 7, src: '💍', width: 32, height: 32 }
      ]
    }
  },
  {
    id: 'showcase_lavender_dusk',
    title: 'Lavender Fields at Golden Sunset',
    occasion: 'thankyou',
    tag: 'Peaceful Nature',
    cozyNote: 'Fragrant purple meadows under a warm twilight sky',
    description: 'Serene landscape featuring fragrant blooming lavender fields, comforting cursive typography, and warm well-wishes.',
    design: {
      occasion: 'thankyou',
      backgroundColor: '#faf5ff',
      backgroundImage: 'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=1200&q=80',
      backgroundImageOpacity: 88,
      aspectRatio: 'landscape',
      musicTrack: 'thankyou',
      coverColor: '#7e22ce',
      coverGradient: 'linear-gradient(135deg, #581c87, #9333ea, #e9d5ff)',
      coverTitle: 'Peace & Serenity',
      coverSubtitle: 'Sending gentle thoughts your way',
      coverEmoji: '💜',
      elements: [
        { id: 'lf1', type: 'text', x: 50, y: 24, rotation: 0, zIndex: 2, text: 'THINKING OF YOU WITH WARMEST WISHES', fontFamily: 'font-cinzel', fontSize: 24, color: '#581c87', align: 'center', bold: true },
        { id: 'lf2', type: 'text', x: 50, y: 46, rotation: 0, zIndex: 3, text: 'Sending Comfort & Sunshine', fontFamily: 'font-dancing', fontSize: 34, color: '#6b21a8', align: 'center' },
        { id: 'lf3', type: 'text', x: 50, y: 74, rotation: 0, zIndex: 4, text: 'Just a gentle reminder of how much you are loved and appreciated. Take time to breathe, relax, and savor this beautiful day.', fontFamily: 'font-sans', fontSize: 14, color: '#3b0764', align: 'center' },
        { id: 'lf4', type: 'sticker', x: 20, y: 48, rotation: -10, zIndex: 5, src: '🌸', width: 34, height: 34 },
        { id: 'lf5', type: 'sticker', x: 80, y: 48, rotation: 10, zIndex: 6, src: '🦋', width: 34, height: 34 }
      ]
    }
  }
];
