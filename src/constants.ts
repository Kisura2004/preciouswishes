import { CardDesign } from './types';

export const OCCASIONS_LIST = [
  { id: 'birthday', label: 'Birthday', icon: '🎂', color: 'from-pink-100 to-rose-200', theme: 'pink' },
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

export const PRESET_GRADIENTS = [
  { name: 'Blush Dream', value: 'linear-gradient(135deg, #fff5f5, #fed7d7)' },
  { name: 'Sweet Pink', value: 'linear-gradient(135deg, #fff0f6, #fcc2d7)' },
  { name: 'Cream Vanilla', value: 'linear-gradient(135deg, #fffdfa, #fdf6e2)' },
  { name: 'Cotton Candy', value: 'linear-gradient(135deg, #e0f2fe, #fbcfe8)' },
  { name: 'Peach Sorbet', value: 'linear-gradient(135deg, #fffaf0, #ffd8a8)' },
  { name: 'Lavender Blush', value: 'linear-gradient(135deg, #faf5ff, #f3e8ff)' },
  { name: 'Mint Dream', value: 'linear-gradient(135deg, #f0fdf4, #ccfbf1)' },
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
    }
  ]
};
