import { CardDesign, CardOccasion } from './types';

export const OCCASIONS_LIST = [
  { id: 'birthday', label: 'Birthday', icon: '🎂', color: 'from-pink-100 to-rose-200', theme: 'pink' },
  { id: 'christmas', label: 'Christmas Wish', icon: '🎄', color: 'from-red-100 to-emerald-100', theme: 'rose' },
  { id: 'wedding', label: 'Wedding & Marriage', icon: '💍', color: 'from-orange-100 to-pink-200', theme: 'pink' },
  { id: 'goodluck', label: 'Good Luck & Success', icon: '🍀', color: 'from-pink-100 to-amber-100', theme: 'rose' },
  { id: 'congratulations', label: 'Congratulations!', icon: '✨', color: 'from-rose-100 to-pink-200', theme: 'pink' },
  { id: 'getwell', label: 'Get Well Soon', icon: '🩹', color: 'from-pink-50 to-orange-100', theme: 'rose' },
  { id: 'anniversary', label: 'Anniversary', icon: '❤️', color: 'from-red-100 to-pink-200', theme: 'pink' },
  { id: 'thankyou', label: 'Thank You', icon: '🙏', color: 'from-amber-100 to-pink-100', theme: 'rose' },
  { id: 'graduation', label: 'Graduation', icon: '🎓', color: 'from-pink-100 to-rose-200', theme: 'pink' },
] as const;

export const FONTS_LIST = [
  { id: 'font-sans', label: 'Modern Sans', styleName: 'font-sans' },
  { id: 'font-playfair', label: 'Elegant Serif (Playfair)', styleName: 'font-playfair' },
  { id: 'font-vibes', label: 'Graceful Script (Great Vibes)', styleName: 'font-vibes' },
  { id: 'font-pacifico', label: 'Playful Retro (Pacifico)', styleName: 'font-pacifico' },
  { id: 'font-josefin', label: 'Clean Geometric (Josefin)', styleName: 'font-josefin' },
  { id: 'font-caveat', label: 'Personal Handwriting (Caveat)', styleName: 'font-caveat' },
  { id: 'font-orbitron', label: 'Sci-Fi Tech (Orbitron)', styleName: 'font-orbitron' },
  { id: 'font-space', label: 'Modern Grotesque (Space)', styleName: 'font-space' },
];

export interface RatioProfile {
  id: 'landscape' | 'portrait' | 'square';
  name: string;
  label: string;
  icon: string;
  editorWidth: number;
  editorHeight: number;
  simPageWidth: number;
  simPageHeight: number;
  aspectClass: string; // e.g. "aspect-[4/3]" etc.
  blockScale: number;
}

export const RATIO_PROFILES: Record<'landscape' | 'portrait' | 'square', RatioProfile> = {
  landscape: {
    id: 'landscape',
    name: '4:3 Classic Landscape',
    label: 'Landscape (4:3)',
    icon: '🌅',
    editorWidth: 800,
    editorHeight: 600,
    simPageWidth: 400,
    simPageHeight: 300,
    aspectClass: 'aspect-[4/3]',
    blockScale: 0.5
  },
  portrait: {
    id: 'portrait',
    name: '5:7 Elegant Portrait',
    label: 'Portrait (5:7)',
    icon: '🌌',
    editorWidth: 500,
    editorHeight: 700,
    simPageWidth: 300,
    simPageHeight: 420,
    aspectClass: 'aspect-[5/7]',
    blockScale: 0.6
  },
  square: {
    id: 'square',
    name: '1:1 Balanced Square',
    label: 'Square (1:1)',
    icon: '⬜',
    editorWidth: 600,
    editorHeight: 600,
    simPageWidth: 360,
    simPageHeight: 360,
    aspectClass: 'aspect-[1/1]',
    blockScale: 0.6
  }
};

export const PRESET_GRADIENTS = [
  { name: 'Blush Dream', value: 'linear-gradient(135deg, #fff5f5, #fed7d7)' },
  { name: 'Sweet Pink', value: 'linear-gradient(135deg, #fff0f6, #fcc2d7)' },
  { name: 'Cream Vanilla', value: 'linear-gradient(135deg, #fffdfa, #fdf6e2)' },
  { name: 'Cotton Candy', value: 'linear-gradient(135deg, #e0f2fe, #fbcfe8)' },
  { name: 'Peach Sorbet', value: 'linear-gradient(135deg, #fffaf0, #ffd8a8)' },
  { name: 'Lavender Blush', value: 'linear-gradient(135deg, #faf5ff, #f3e8ff)' },
  { name: 'Mint Dream', value: 'linear-gradient(135deg, #f0fdf4, #ccfbf1)' },
  { name: 'Sunset Glow', value: 'linear-gradient(135deg, #fecdd3, #ffedd5, #fbcfe8)' },
  { name: 'Ocean Breeze', value: 'linear-gradient(135deg, #ccfbf1, #e0f2fe, #f5f3ff)' },
  { name: 'Golden Hour', value: 'linear-gradient(135deg, #ffedd5, #fdba74, #fecdd3)' },
  { name: 'Cosmic Pastel', value: 'linear-gradient(135deg, #f3e8ff, #fae8ff, #e0f2fe)' },
  { name: 'Warm Terracotta', value: 'linear-gradient(135deg, #ffedd5, #fed7aa, #fecaca)' },
  { name: 'Emerald Dream', value: 'linear-gradient(135deg, #ecfdf5, #a7f3d0, #ccfbf1)' },
  { name: 'Amethyst Mist', value: 'linear-gradient(135deg, #f5f3ff, #ddd6fe, #fbcfe8)' },
  { name: 'Cherry Blossom', value: 'linear-gradient(135deg, #fff1f2, #ffe4e6, #fecdd3)' },
  { name: 'Pure White', value: '#ffffff' },
  { name: 'Soft Cream', value: '#fafaf9' },
  { name: 'Rose Petal', value: '#fff1f2' },
];

export const STICKERS_GALLERY = [
  // Birthday stickers
  { id: 'st_balloon', emoji: '🎈', category: 'birthday', label: 'Balloon' },
  { id: 'st_cake', emoji: '🎂', category: 'birthday', label: 'Cake' },
  { id: 'st_gift', emoji: '🎁', category: 'birthday', label: 'Present' },
  { id: 'st_popper', emoji: '🎉', category: 'birthday', label: 'Popper' },
  { id: 'st_hat', emoji: '🥳', category: 'birthday', label: 'Party Hat' },
  
  // Love/Wedding stickers
  { id: 'st_heart', emoji: '❤️', category: 'wedding', label: 'Red Heart' },
  { id: 'st_sparkles', emoji: '✨', category: 'wedding', label: 'Sparkles' },
  { id: 'st_ring', emoji: '💍', category: 'wedding', label: 'Ring' },
  { id: 'st_champagne', emoji: '🥂', category: 'wedding', label: 'Toast' },
  { id: 'st_dove', emoji: '🕊️', category: 'wedding', label: 'Dove' },
  
  // Congratulations/Graduation
  { id: 'st_diploma', emoji: '📜', category: 'graduation', label: 'Diploma' },
  { id: 'st_cap', emoji: '🎓', category: 'graduation', label: 'Grad Cap' },
  { id: 'st_star', emoji: '⭐', category: 'congratulations', label: 'Star' },
  { id: 'st_fireworks', emoji: '🎆', category: 'congratulations', label: 'Fireworks' },
  { id: 'st_trophy', emoji: '🏆', category: 'congratulations', label: 'Trophy' },
  
  // Luck / Well wishes
  { id: 'st_clover', emoji: '🍀', category: 'goodluck', label: 'Clover' },
  { id: 'st_medkit', emoji: '🩹', category: 'getwell', label: 'Bandage' },
  { id: 'st_flower', emoji: '🌸', category: 'getwell', label: 'Flower' },
  { id: 'st_sun', emoji: '☀️', category: 'goodluck', label: 'Sun' },
  { id: 'st_rainbow', emoji: '🌈', category: 'goodluck', label: 'Rainbow' },
  
  // General Emojis
  { id: 'st_cat', emoji: '🐱', category: 'general', label: 'Cute Cat' },
  { id: 'st_bear', emoji: '🧸', category: 'general', label: 'Teddy Bear' },
  { id: 'st_crown', emoji: '👑', category: 'general', label: 'Crown' },
  { id: 'st_heart_glasses', emoji: '😍', category: 'general', label: 'Love Eyes' },
  { id: 'st_wink', emoji: '😉', category: 'general', label: 'Wink' },
];

export const TEMPLATES_PRESETS: Record<string, CardDesign[]> = {
  birthday: [
    {
      occasion: 'birthday',
      backgroundColor: '#fdf2f8',
      backgroundGradient: 'linear-gradient(135deg, #fdf2f8, #fce7f3)',
      backgroundPattern: 'dots',
      elements: [
        {
          id: 'b1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'HAPPY BIRTHDAY',
          fontFamily: 'font-space',
          fontSize: 34,
          color: '#db2777',
          align: 'center',
          bold: true
        },
        {
          id: 'b2',
          type: 'text',
          x: 50,
          y: 65,
          rotation: 0,
          zIndex: 2,
          text: 'Wishing you another beautiful trip around the sun! May your day be loaded with sweet treats, great laughter, and warm smiles.',
          fontFamily: 'font-sans',
          fontSize: 16,
          color: '#475569',
          align: 'center'
        },
        {
          id: 'b3',
          type: 'sticker',
          x: 50,
          y: 42,
          rotation: -5,
          zIndex: 3,
          src: '🎂',
          fontSize: 54
        },
        {
          id: 'b4',
          type: 'sticker',
          x: 22,
          y: 40,
          rotation: -15,
          zIndex: 4,
          src: '🎈',
          fontSize: 40
        },
        {
          id: 'b5',
          type: 'sticker',
          x: 78,
          y: 40,
          rotation: 15,
          zIndex: 5,
          src: '🎁',
          fontSize: 40
        }
      ]
    },
    {
      occasion: 'birthday',
      backgroundColor: '#ffedd5',
      backgroundGradient: 'linear-gradient(135deg, #ffedd5, #fed7aa)',
      backgroundPattern: 'stripes',
      elements: [
        {
          id: 'b2_1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 2,
          zIndex: 1,
          text: 'LET’S CELEBRATE!',
          fontFamily: 'font-pacifico',
          fontSize: 36,
          color: '#ea580c',
          align: 'center',
          bold: true
        },
        {
          id: 'b2_2',
          type: 'text',
          x: 50,
          y: 66,
          rotation: 0,
          zIndex: 2,
          text: 'Wishing you the happiest, wildest, and most memorable birthday ever! Put on your party hat and blow out those candles in style!',
          fontFamily: 'font-sans',
          fontSize: 15,
          color: '#431407',
          align: 'center'
        },
        {
          id: 'b2_3',
          type: 'sticker',
          x: 50,
          y: 44,
          rotation: -10,
          zIndex: 3,
          src: '🥳',
          fontSize: 54
        },
        {
          id: 'b2_4',
          type: 'sticker',
          x: 25,
          y: 42,
          rotation: -25,
          zIndex: 4,
          src: '🎉',
          fontSize: 45
        },
        {
          id: 'b2_5',
          type: 'sticker',
          x: 76,
          y: 42,
          rotation: 25,
          zIndex: 5,
          src: '🎈',
          fontSize: 45
        }
      ]
    }
  ],
  christmas: [
    {
      occasion: 'christmas',
      backgroundColor: '#f0fdf4',
      backgroundGradient: 'linear-gradient(135deg, #fef2f2, #f0fdf4)',
      backgroundPattern: 'stars',
      elements: [
        {
          id: 'c1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'MERRY CHRISTMAS',
          fontFamily: 'font-space',
          fontSize: 34,
          color: '#dc2626',
          align: 'center',
          bold: true
        },
        {
          id: 'c2',
          type: 'text',
          x: 50,
          y: 65,
          rotation: 0,
          zIndex: 2,
          text: 'Wishing you a season filled with sweet moments, cozy fireside laughs, and beautiful memories. May the magic of Christmas stay with you all year!',
          fontFamily: 'font-sans',
          fontSize: 15,
          color: '#14532d',
          align: 'center'
        },
        {
          id: 'c3',
          type: 'sticker',
          x: 50,
          y: 43,
          rotation: 0,
          zIndex: 3,
          src: '🎄',
          fontSize: 54
        },
        {
          id: 'c4',
          type: 'sticker',
          x: 25,
          y: 40,
          rotation: -10,
          zIndex: 4,
          src: '❄️',
          fontSize: 40
        },
        {
          id: 'c5',
          type: 'sticker',
          x: 75,
          y: 40,
          rotation: 12,
          zIndex: 5,
          src: '🎁',
          fontSize: 40
        }
      ]
    },
    {
      occasion: 'christmas',
      backgroundColor: '#fef2f2',
      backgroundGradient: 'linear-gradient(135deg, #b91c1c, #064e3b)',
      backgroundPattern: 'stars',
      elements: [
        {
          id: 'c2_1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 3,
          zIndex: 1,
          text: 'JOY TO THE WORLD!',
          fontFamily: 'font-playfair',
          fontSize: 36,
          color: '#fef08a',
          align: 'center',
          bold: true
        },
        {
          id: 'c2_2',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 2,
          text: 'Warmest greetings for a wonderful holiday season and a happy, healthy New Year! Peace, love, and joy to you and yours.',
          fontFamily: 'font-sans',
          fontSize: 14,
          color: '#ffffff',
          align: 'center'
        },
        {
          id: 'c2_3',
          type: 'sticker',
          x: 50,
          y: 45,
          rotation: -5,
          zIndex: 3,
          src: '🧑‍🎄',
          fontSize: 52
        },
        {
          id: 'c2_4',
          type: 'sticker',
          x: 20,
          y: 45,
          rotation: -15,
          zIndex: 4,
          src: '🔔',
          fontSize: 42
        },
        {
          id: 'c2_5',
          type: 'sticker',
          x: 80,
          y: 45,
          rotation: 15,
          zIndex: 5,
          src: '⛄',
          fontSize: 42
        }
      ]
    }
  ],
  wedding: [
    {
      occasion: 'wedding',
      backgroundColor: '#fafaf9',
      elements: [
        {
          id: 'w1',
          type: 'text',
          x: 50,
          y: 25,
          rotation: 0,
          zIndex: 1,
          text: 'Happily Ever After',
          fontFamily: 'font-vibes',
          fontSize: 44,
          color: '#be123c',
          align: 'center',
          bold: true
        },
        {
          id: 'w2',
          type: 'text',
          x: 50,
          y: 65,
          rotation: 0,
          zIndex: 2,
          text: 'Two hearts, one beautiful path. Congratulations on your marriage! Wishing you both an incredible adventure of partnership, friendship, and true love.',
          fontFamily: 'font-playfair',
          fontSize: 15,
          color: '#1e293b',
          align: 'center',
          italic: true
        },
        {
          id: 'w3',
          type: 'sticker',
          x: 50,
          y: 42,
          rotation: 0,
          zIndex: 3,
          src: '💍',
          fontSize: 44
        },
        {
          id: 'w4',
          type: 'sticker',
          x: 35,
          y: 42,
          rotation: -10,
          zIndex: 4,
          src: '✨',
          fontSize: 24
        },
        {
          id: 'w5',
          type: 'sticker',
          x: 65,
          y: 42,
          rotation: 10,
          zIndex: 5,
          src: '✨',
          fontSize: 24
        }
      ]
    },
    {
      occasion: 'wedding',
      backgroundColor: '#fff0f6',
      backgroundGradient: 'linear-gradient(135deg, #fff0f6, #ffedd5)',
      backgroundPattern: 'dots',
      elements: [
        {
          id: 'w2_1',
          type: 'text',
          x: 50,
          y: 22,
          rotation: 0,
          zIndex: 1,
          text: 'Love In Bloom',
          fontFamily: 'font-playfair',
          fontSize: 32,
          color: '#9d174d',
          align: 'center',
          bold: true
        },
        {
          id: 'w2_2',
          type: 'text',
          x: 50,
          y: 66,
          rotation: 0,
          zIndex: 2,
          text: 'May your love shine brighter and your companionship grow deeper every single day. Here’s to a beautiful lifetime of shared dreams and true love.',
          fontFamily: 'font-sans',
          fontSize: 14,
          color: '#4c0519',
          align: 'center',
          italic: true
        },
        {
          id: 'w2_3',
          type: 'sticker',
          x: 50,
          y: 44,
          rotation: 5,
          zIndex: 3,
          src: '🕊️',
          fontSize: 44
        },
        {
          id: 'w2_4',
          type: 'sticker',
          x: 30,
          y: 42,
          rotation: -15,
          zIndex: 4,
          src: '🌸',
          fontSize: 32
        },
        {
          id: 'w2_5',
          type: 'sticker',
          x: 70,
          y: 42,
          rotation: 15,
          zIndex: 5,
          src: '🌸',
          fontSize: 32
        }
      ]
    }
  ],
  goodluck: [
    {
      occasion: 'goodluck',
      backgroundColor: '#ecfdf5',
      backgroundGradient: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
      backgroundPattern: 'dots-white',
      elements: [
        {
          id: 'g1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'BEST OF LUCK!',
          fontFamily: 'font-space',
          fontSize: 32,
          color: '#047857',
          align: 'center',
          bold: true
        },
        {
          id: 'g2',
          type: 'sticker',
          x: 50,
          y: 42,
          rotation: 10,
          zIndex: 2,
          src: '🍀',
          fontSize: 60
        },
        {
          id: 'g3',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 3,
          text: 'May fortune smile on you today and in all your future endeavors. Believe in yourself – you are completely prepared and absolutely unstoppable!',
          fontFamily: 'font-sans',
          fontSize: 15,
          color: '#334155',
          align: 'center'
        },
        {
          id: 'g4',
          type: 'sticker',
          x: 20,
          y: 48,
          rotation: -15,
          zIndex: 4,
          src: '☀️',
          fontSize: 32
        }
      ]
    },
    {
      occasion: 'goodluck',
      backgroundColor: '#faf5ff',
      backgroundGradient: 'linear-gradient(135deg, #faf5ff, #f3e8ff)',
      backgroundPattern: 'dots-white',
      elements: [
        {
          id: 'g2_1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'YOU GOT THIS!',
          fontFamily: 'font-orbitron',
          fontSize: 28,
          color: '#6b21a8',
          align: 'center',
          bold: true
        },
        {
          id: 'g2_2',
          type: 'text',
          x: 50,
          y: 66,
          rotation: 0,
          zIndex: 2,
          text: 'Step into your new adventure with complete confidence. Your talent, grit, and bright spirit will carry you straight to success. Go shine like a star!',
          fontFamily: 'font-sans',
          fontSize: 15,
          color: '#3b0764',
          align: 'center'
        },
        {
          id: 'g2_3',
          type: 'sticker',
          x: 50,
          y: 43,
          rotation: 0,
          zIndex: 3,
          src: '⭐️',
          fontSize: 48
        },
        {
          id: 'g2_4',
          type: 'sticker',
          x: 28,
          y: 42,
          rotation: -15,
          zIndex: 4,
          src: '👑',
          fontSize: 36
        },
        {
          id: 'g2_5',
          type: 'sticker',
          x: 72,
          y: 42,
          rotation: 15,
          zIndex: 5,
          src: '✨',
          fontSize: 36
        }
      ]
    }
  ],
  congratulations: [
    {
      occasion: 'congratulations',
      backgroundColor: '#f5f3ff',
      backgroundGradient: 'linear-gradient(135deg, #f5f3ff, #ede9fe)',
      elements: [
        {
          id: 'c1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'CELEBRATE YOUR SUCCESS',
          fontFamily: 'font-space',
          fontSize: 26,
          color: '#5b21b6',
          align: 'center',
          bold: true
        },
        {
          id: 'c2',
          type: 'sticker',
          x: 50,
          y: 44,
          rotation: -5,
          zIndex: 2,
          src: '🏆',
          fontSize: 55
        },
        {
          id: 'c3',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 3,
          text: 'Amazing job! All your hard work, dedication, and long nights have finally paid off in a huge way. So incredibly proud of you!',
          fontFamily: 'font-sans',
          fontSize: 15,
          color: '#1e1b4b',
          align: 'center'
        },
        {
          id: 'c4',
          type: 'sticker',
          x: 25,
          y: 42,
          rotation: -20,
          zIndex: 4,
          src: '🎉',
          fontSize: 36
        },
        {
          id: 'c5',
          type: 'sticker',
          x: 75,
          y: 42,
          rotation: 20,
          zIndex: 5,
          src: '🎉',
          fontSize: 36
        }
      ]
    },
    {
      occasion: 'congratulations',
      backgroundColor: '#ecfdf5',
      backgroundGradient: 'linear-gradient(135deg, #ecfdf5, #ccfbf1)',
      backgroundPattern: 'stripes-white',
      elements: [
        {
          id: 'c2_1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'OUTSTANDING JOB!',
          fontFamily: 'font-space',
          fontSize: 28,
          color: '#065f46',
          align: 'center',
          bold: true
        },
        {
          id: 'c2_2',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 2,
          text: 'You set an ambitious goal, climbed the high mountain, and made it happen. Cheers to this sensational victory! Pop the champagne!',
          fontFamily: 'font-sans',
          fontSize: 15,
          color: '#064e3b',
          align: 'center'
        },
        {
          id: 'c2_3',
          type: 'sticker',
          x: 50,
          y: 44,
          rotation: 12,
          zIndex: 3,
          src: '🥂',
          fontSize: 48
        },
        {
          id: 'c2_4',
          type: 'sticker',
          x: 24,
          y: 45,
          rotation: -15,
          zIndex: 4,
          src: '🎆',
          fontSize: 40
        },
        {
          id: 'c2_5',
          type: 'sticker',
          x: 76,
          y: 45,
          rotation: 15,
          zIndex: 5,
          src: '✨',
          fontSize: 36
        }
      ]
    }
  ],
  getwell: [
    {
      occasion: 'getwell',
      backgroundColor: '#f0f9ff',
      backgroundPattern: 'dots',
      elements: [
        {
          id: 'gw1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'Sigh, Heal, Recover',
          fontFamily: 'font-playfair',
          fontSize: 34,
          color: '#0369a1',
          align: 'center',
          bold: true,
          italic: true
        },
        {
          id: 'gw2',
          type: 'sticker',
          x: 50,
          y: 42,
          rotation: 0,
          zIndex: 2,
          src: '🌸',
          fontSize: 50
        },
        {
          id: 'gw3',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 3,
          text: 'Take all the time you need to heal and rest. Sending you warm thoughts, a cup of comfort, and massive positive rays of sunny health.',
          fontFamily: 'font-sans',
          fontSize: 15,
          color: '#334155',
          align: 'center'
        },
        {
          id: 'gw4',
          type: 'sticker',
          x: 30,
          y: 42,
          rotation: -10,
          zIndex: 4,
          src: '🩹',
          fontSize: 30
        }
      ]
    },
    {
      occasion: 'getwell',
      backgroundColor: '#fffdfa',
      backgroundGradient: 'linear-gradient(135deg, #fffdfa, #fdf6e2)',
      backgroundPattern: 'dots',
      elements: [
        {
          id: 'gw2_1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'Sending Healing Hugs',
          fontFamily: 'font-vibes',
          fontSize: 42,
          color: '#b45309',
          align: 'center',
          bold: true
        },
        {
          id: 'gw2_2',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 2,
          text: 'A little note to wrap you in tender warmth. Just focus on resting up, taking deep breaths, and healing day by day. Better, brighter days are ahead!',
          fontFamily: 'font-sans',
          fontSize: 14,
          color: '#78350f',
          align: 'center'
        },
        {
          id: 'gw2_3',
          type: 'sticker',
          x: 50,
          y: 44,
          rotation: 5,
          zIndex: 3,
          src: '🧸',
          fontSize: 48
        },
        {
          id: 'gw2_4',
          type: 'sticker',
          x: 26,
          y: 42,
          rotation: -10,
          zIndex: 4,
          src: '☀️',
          fontSize: 36
        },
        {
          id: 'gw2_5',
          type: 'sticker',
          x: 74,
          y: 42,
          rotation: 10,
          zIndex: 5,
          src: '🌸',
          fontSize: 36
        }
      ]
    }
  ],
  anniversary: [
    {
      occasion: 'anniversary',
      backgroundColor: '#fff1f2',
      backgroundGradient: 'linear-gradient(135deg, #fff1f2, #ffe4e6)',
      elements: [
        {
          id: 'a1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'Happy Anniversary',
          fontFamily: 'font-vibes',
          fontSize: 44,
          color: '#e11d48',
          align: 'center',
          bold: true
        },
        {
          id: 'a2',
          type: 'sticker',
          x: 50,
          y: 42,
          rotation: 0,
          zIndex: 2,
          src: '❤️',
          fontSize: 55
        },
        {
          id: 'a3',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 3,
          text: 'Celebrating the beautiful bond of love, togetherness, and trust. Wishing you many more years of sheer joy, romance, and shared laughter.',
          fontFamily: 'font-playfair',
          fontSize: 15,
          color: '#4c0519',
          align: 'center'
        }
      ]
    },
    {
      occasion: 'anniversary',
      backgroundColor: '#ffe4e6',
      backgroundGradient: 'linear-gradient(135deg, #ffe4e6, #fecdd3)',
      backgroundPattern: 'dots-white',
      elements: [
        {
          id: 'a2_1',
          type: 'text',
          x: 50,
          y: 22,
          rotation: 0,
          zIndex: 1,
          text: 'Together Forever',
          fontFamily: 'font-playfair',
          fontSize: 32,
          color: '#9f1239',
          align: 'center',
          bold: true
        },
        {
          id: 'a2_2',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 2,
          text: 'Through every happy shared milestone, quiet morning, and joyful memory, your love story continues to inspire. Happy Anniversary to a perfect couple!',
          fontFamily: 'font-sans',
          fontSize: 14,
          color: '#4c0519',
          align: 'center'
        },
        {
          id: 'a2_3',
          type: 'sticker',
          x: 50,
          y: 44,
          rotation: 0,
          zIndex: 3,
          src: '❤️',
          fontSize: 48
        },
        {
          id: 'a2_4',
          type: 'sticker',
          x: 26,
          y: 42,
          rotation: -10,
          zIndex: 4,
          src: '🥂',
          fontSize: 36
        },
        {
          id: 'a2_5',
          type: 'sticker',
          x: 74,
          y: 42,
          rotation: 10,
          zIndex: 5,
          src: '✨',
          fontSize: 32
        }
      ]
    }
  ],
  thankyou: [
    {
      occasion: 'thankyou',
      backgroundColor: '#f0fdfa',
      backgroundGradient: 'linear-gradient(135deg, #f0fdfa, #ccfbf1)',
      elements: [
        {
          id: 't1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'THANK YOU SO MUCH',
          fontFamily: 'font-space',
          fontSize: 28,
          color: '#0f766e',
          align: 'center',
          bold: true
        },
        {
          id: 't2',
          type: 'sticker',
          x: 50,
          y: 42,
          rotation: -5,
          zIndex: 2,
          src: '🙏',
          fontSize: 50
        },
        {
          id: 't3',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 3,
          text: 'I really appreciate your immense generosity, helpful guidance, and unshakeable support. Having you around makes all the difference.',
          fontFamily: 'font-sans',
          fontSize: 15,
          color: '#1e293b',
          align: 'center'
        }
      ]
    },
    {
      occasion: 'thankyou',
      backgroundColor: '#fffbeb',
      backgroundGradient: 'linear-gradient(135deg, #fffbeb, #fef3c7)',
      backgroundPattern: 'stripes',
      elements: [
        {
          id: 't2_1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'Grateful Beyond Words',
          fontFamily: 'font-vibes',
          fontSize: 44,
          color: '#b45309',
          align: 'center',
          bold: true
        },
        {
          id: 't2_2',
          type: 'text',
          x: 50,
          y: 66,
          rotation: 0,
          zIndex: 2,
          text: 'Thank you for your infinite kindness, caring heart, and for being such a wonderful anchor when it mattered most. I am incredibly fortunate to know you!',
          fontFamily: 'font-sans',
          fontSize: 14,
          color: '#78350f',
          align: 'center'
        },
        {
          id: 't2_3',
          type: 'sticker',
          x: 50,
          y: 43,
          rotation: -5,
          zIndex: 3,
          src: '🌸',
          fontSize: 48
        },
        {
          id: 't2_4',
          type: 'sticker',
          x: 28,
          y: 42,
          rotation: -10,
          zIndex: 4,
          src: '🙏',
          fontSize: 36
        },
        {
          id: 't2_5',
          type: 'sticker',
          x: 72,
          y: 42,
          rotation: 10,
          zIndex: 5,
          src: '✨',
          fontSize: 32
        }
      ]
    }
  ],
  graduation: [
    {
      occasion: 'graduation',
      backgroundColor: '#f8fafc',
      backgroundGradient: 'linear-gradient(135deg, #f1f5f9, #cbd5e1)',
      backgroundPattern: 'stripes',
      elements: [
        {
          id: 'gr1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'CLASS OF 2026',
          fontFamily: 'font-orbitron',
          fontSize: 28,
          color: '#0f172a',
          align: 'center',
          bold: true
        },
        {
          id: 'gr2',
          type: 'sticker',
          x: 50,
          y: 42,
          rotation: -10,
          zIndex: 2,
          src: '🎓',
          fontSize: 55
        },
        {
          id: 'gr3',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 3,
          text: 'Congratulations Graduate! You have survived the challenge, completed the work, and shown what is possible. The future is waiting for you to shape it!',
          fontFamily: 'font-josefin',
          fontSize: 16,
          color: '#334155',
          align: 'center'
        }
      ]
    },
    {
      occasion: 'graduation',
      backgroundColor: '#e0f2fe',
      backgroundGradient: 'linear-gradient(135deg, #e0f2fe, #bae6fd)',
      backgroundPattern: 'dots',
      elements: [
        {
          id: 'gr2_1',
          type: 'text',
          x: 50,
          y: 20,
          rotation: 0,
          zIndex: 1,
          text: 'ADVENTURE AWAITS!',
          fontFamily: 'font-space',
          fontSize: 30,
          color: '#0369a1',
          align: 'center',
          bold: true
        },
        {
          id: 'gr2_2',
          type: 'text',
          x: 50,
          y: 68,
          rotation: 0,
          zIndex: 2,
          text: 'Hats off to the graduate! Your spectacular hard work has opened doors to infinite opportunities. Trust your remarkable path and always dream big!',
          fontFamily: 'font-sans',
          fontSize: 15,
          color: '#075985',
          align: 'center'
        },
        {
          id: 'gr2_3',
          type: 'sticker',
          x: 50,
          y: 44,
          rotation: -10,
          zIndex: 3,
          src: '🎓',
          fontSize: 54
        },
        {
          id: 'gr2_4',
          type: 'sticker',
          x: 26,
          y: 42,
          rotation: -15,
          zIndex: 4,
          src: '📜',
          fontSize: 36
        },
        {
          id: 'gr2_5',
          type: 'sticker',
          x: 74,
          y: 42,
          rotation: 15,
          zIndex: 5,
          src: '🌈',
          fontSize: 36
        }
      ]
    }
  ]
};

export const OCCASION_MUSIC_MAP: Record<CardOccasion, Array<{ id: string; name: string; url: string }>> = {
  birthday: [
    { id: 'bday_trad', name: '🎂 Happy Birthday (Traditional Piano Solo)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/3/30/Good_Morning_to_All.ogg/Good_Morning_to_All.ogg.mp3' },
    { id: 'bday_figaro', name: '🎭 Figaro Overture - Mozart (Upbeat Festive Symphony)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/1/1a/W._A._Mozart_-_Overture_to_the_Marriage_of_Figaro.ogg/W._A._Mozart_-_Overture_to_the_Marriage_of_Figaro.ogg.mp3' },
    { id: 'bday_musicbox', name: '🧚 Dance of the Sugar Plum Fairy - Tchaikovsky (Delicate Celesta Bells)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/e/ec/Kevin_MacLeod_-_P_I_Tchaikovsky_Dance_of_the_Sugar_Plum_Fairy.ogg/Kevin_MacLeod_-_P_I_Tchaikovsky_Dance_of_the_Sugar_Plum_Fairy.ogg.mp3' }
  ],
  christmas: [
    { id: 'xmas_jingle', name: '🔔 Jingle Bells (Traditional Carillon & Bells)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/1/1e/Jingle_Bells.ogg/Jingle_Bells.ogg.mp3' },
    { id: 'xmas_wish', name: '🎄 We Wish You A Merry Christmas (Festive Acoustic)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/2/2c/We_Wish_You_A_Merry_Christmas.ogg/We_Wish_You_A_Merry_Christmas.ogg.mp3' },
    { id: 'xmas_deck', name: '❄️ Deck The Halls (Symphonic Orchestration)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/da/Deck_the_Halls_-_orchestrated.ogg/Deck_the_Halls_-_orchestrated.ogg.mp3' }
  ],
  wedding: [
    { id: 'wedding_canon', name: '🌹 Canon in D Major - Pachelbel (Classic String Quartet)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b3/Canon_in_D_major.ogg/Canon_in_D_major.ogg.mp3' },
    { id: 'wedding_march_wagner', name: '💍 Bridal Chorus - Wagner (Traditional Organ Processional)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/1/18/Wagner_-_Bridal_Chorus_-_Lohengrin_-_Organ.ogg/Wagner_-_Bridal_Chorus_-_Lohengrin_-_Organ.ogg.mp3' },
    { id: 'wedding_mendelssohn', name: '🎻 Wedding March - Mendelssohn (Recessional Organ Recital)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/1/1d/Mendelssohn_-_Wedding_March_-_Organ.ogg/Mendelssohn_-_Wedding_March_-_Organ.ogg.mp3' }
  ],
  anniversary: [
    { id: 'anniv_liebestraum', name: '❤️ Liebestraum No.3 - Liszt (Romantic Classic Piano)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d4/Liszt_-_Liebestraum_No._3_in_A-flat_major.ogg/Liszt_-_Liebestraum_No._3_in_A-flat_major.ogg.mp3' },
    { id: 'anniv_clair_de_lune', name: '🌅 Clair de Lune - Debussy (Romance Moonlight Piano Solo)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/ab/Claude_Debussy_-_Suite_bergamasque_-_3._Clair_de_lune.ogg/Claude_Debussy_-_Suite_bergamasque_-_3._Clair_de_lune.ogg.mp3' },
    { id: 'anniv_canon', name: '🌹 Canon in D Major - Pachelbel (Romantic Strings)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b3/Canon_in_D_major.ogg/Canon_in_D_major.ogg.mp3' }
  ],
  congratulations: [
    { id: 'congrat_hallelujah', name: '🎉 Hallelujah Chorus - Handel (Glorious Triumphant Choir)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/7/77/Handel_-_messiah_-_hallelujah_chorus.ogg/Handel_-_messiah_-_hallelujah_chorus.ogg.mp3' },
    { id: 'congrat_spring', name: '🌸 Spring (The Four Seasons) - Vivaldi (Joyful Celebratory Violins)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/3/3c/Vivaldi_-_The_Four_Seasons_-_1._Spring_-_I._Allegro.ogg/Vivaldi_-_The_Four_Seasons_-_1._Spring_-_I._Allegro.ogg.mp3' },
    { id: 'congrat_ode_to_joy', name: '⭐ Ode To Joy - Beethoven (pipe organ recital)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/df/Ode_to_Joy_by_Beethoven_for_Organ.ogg/Ode_to_Joy_by_Beethoven_for_Organ.ogg.mp3' }
  ],
  graduation: [
    { id: 'grad_pomp', name: '🎓 Pomp and Circumstance - Elgar (Traditional Graduate March)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/8/87/Pomp_and_Circumstance.ogg/Pomp_and_Circumstance.ogg.mp3' },
    { id: 'grad_inspiring', name: '🎺 Triumphal March (Verdi\'s Aida) - US Marine Band (Academic Excellence)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/ad/Gloria_all%27Egitto_by_United_States_Marine_Band.ogg/Gloria_all%27Egitto_by_United_States_Marine_Band.ogg.mp3' },
    { id: 'grad_ode_to_joy', name: '⭐ Ode To Joy - Beethoven (Triumphant Academic Anthem)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/df/Ode_to_Joy_by_Beethoven_for_Organ.ogg/Ode_to_Joy_by_Beethoven_for_Organ.ogg.mp3' }
  ],
  goodluck: [
    { id: 'luck_bach_prelude', name: '🍀 Prelude in C Major - Bach (Bright Angelic Piano)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/6/6d/Bach_-_Prelude_in_C_major_BWV_846.ogg/Bach_-_Prelude_in_C_major_BWV_846.ogg.mp3' },
    { id: 'luck_mozart', name: '☀️ Eine kleine Nachtmusik: Allegro - Mozart (Bright Energetic Symphony)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/3/38/Mozart_-_Eine_kleine_Nachtmusik_-_1._Allegro.ogg/Mozart_-_Eine_kleine_Nachtmusik_-_1._Allegro.ogg.mp3' },
    { id: 'luck_spring', name: '🌸 Spring: Allegro - Vivaldi (Fresh Joyful Violins)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/3/3c/Vivaldi_-_The_Four_Seasons_-_1._Spring_-_I._Allegro.ogg/Vivaldi_-_The_Four_Seasons_-_1._Spring_-_I._Allegro.ogg.mp3' }
  ],
  getwell: [
    { id: 'heal_gymnopedie', name: '🩹 Gymnopédie No.1 - Satie (Therapeutic Warm Piano)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b7/Erik_Satie_-_Gymnopedie_No._1_performed_by_Robin_Alciatore.ogg/Erik_Satie_-_Gymnopedie_No._1_performed_by_Robin_Alciatore.ogg.mp3' },
    { id: 'heal_clair', name: '🍃 Clair de Lune - Debussy (Cozy Calming Dream Piano)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/ab/Claude_Debussy_-_Suite_bergamasque_-_3._Clair_de_lune.ogg/Claude_Debussy_-_Suite_bergamasque_-_3._Clair_de_lune.ogg.mp3' },
    { id: 'heal_spa', name: '🪐 Cello Suite No.1: Prelude - Bach (Warm Restful Acoustic Cello)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d1/Johann_Sebastian_Bach_-_Cello_Suite_No.1_in_G_major%2C_BWV_1007_-_I._Pr%C3%A9lude.ogg/Johann_Sebastian_Bach_-_Cello_Suite_No.1_in_G_major%2C_BWV_1007_-_I._Pr%C3%A9lude.ogg.mp3' }
  ],
  thankyou: [
    { id: 'thanks_bach_goldberg', name: '🙏 Goldberg Aria - Bach (Warm Sincere Appreciation)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/5/5f/Bach_-_Goldberg_Variations_Aria_piano.ogg/Bach_-_Goldberg_Variations_Aria_piano.ogg.mp3' },
    { id: 'thanks_ambient', name: '✨ Sincere Sincere Gratitude - Chopin Nocturne Op 9 (Golden Warm Piano)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/8/83/Chopin_Nocturne_op_9_no_2.ogg/Chopin_Nocturne_op_9_no_2.ogg.mp3' },
    { id: 'thanks_chaconne', name: '🌸 Grateful Violin Partita - Bach (Deep Moving Thankfulness)', url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/6/66/Bach_-_Violin_Partita_No._2_in_D_minor_-_Chaconne.ogg/Bach_-_Violin_Partita_No._2_in_D_minor_-_Chaconne.ogg.mp3' }
  ]
};

