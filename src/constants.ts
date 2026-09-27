import { CardDesign, CardOccasion } from './types';

export const OCCASIONS_LIST = [
  { id: 'birthday', label: 'Birthday', icon: 'birthday', description: 'Warm birthday wishes for loved ones' },
  { id: 'mothersday', label: "Mother's Day", icon: 'mothersday', description: "Honor mom with loving Mother's Day wishes" },
  { id: 'anniversary', label: 'Anniversary', icon: 'anniversary', description: 'Celebrate love and lasting milestones' },
  { id: 'thankyou', label: 'Thank You', icon: 'thankyou', description: 'Express heartfelt gratitude & appreciation' },
  { id: 'christmas', label: 'Holidays & Christmas', icon: 'christmas', description: 'Festive blessings & seasonal joy' },
  { id: 'wedding', label: 'Wedding & Marriage', icon: 'wedding', description: 'Blessings for the happy couple' },
  { id: 'getwell', label: 'Get Well Soon', icon: 'getwell', description: 'Comforting wishes for a speedy recovery' },
  { id: 'congratulations', label: 'Congratulations', icon: 'congratulations', description: 'Cheer for big wins & milestones' },
  { id: 'goodluck', label: 'Good Luck', icon: 'goodluck', description: 'Best wishes for new journeys' },
  { id: 'graduation', label: 'Graduation', icon: 'graduation', description: 'Honor academic success' },
  { id: 'apology', label: 'Apology', icon: 'apology', description: 'Sincere words of reconciliation' },
  { id: 'custom', label: 'Blank Canvas', icon: 'custom', description: 'Design completely from scratch' },
] as const;

export const FONTS_LIST = [
  { id: 'font-serif', label: 'Classic Serif (Cormorant)', styleName: 'font-serif' },
  { id: 'font-sans', label: 'Clean Sans (Jakarta)', styleName: 'font-sans' },
  { id: 'font-cinzel', label: 'Roman Display (Cinzel)', styleName: 'font-cinzel' },
  { id: 'font-vibes', label: 'Elegant Script (Great Vibes)', styleName: 'font-vibes' },
  { id: 'font-dancing', label: 'Handwritten Script (Dancing)', styleName: 'font-dancing' },
  { id: 'font-pacifico', label: 'Playful Retro (Pacifico)', styleName: 'font-pacifico' },
  { id: 'font-josefin', label: 'Modern Geometric (Josefin)', styleName: 'font-josefin' },
  { id: 'font-caveat', label: 'Casual Handwriting (Caveat)', styleName: 'font-caveat' },
  { id: 'font-courier', label: 'Typewriter (Courier)', styleName: 'font-courier' },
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
  aspectClass: string;
  blockScale: number;
}

export const RATIO_PROFILES: Record<'landscape' | 'portrait' | 'square', RatioProfile> = {
  landscape: {
    id: 'landscape',
    name: '4:3 Landscape',
    label: 'Landscape (4:3)',
    icon: 'landscape',
    editorWidth: 800,
    editorHeight: 600,
    simPageWidth: 400,
    simPageHeight: 300,
    aspectClass: 'aspect-[4/3]',
    blockScale: 0.5
  },
  portrait: {
    id: 'portrait',
    name: '5:7 Portrait',
    label: 'Portrait (5:7)',
    icon: 'portrait',
    editorWidth: 500,
    editorHeight: 700,
    simPageWidth: 300,
    simPageHeight: 420,
    aspectClass: 'aspect-[5/7]',
    blockScale: 0.6
  },
  square: {
    id: 'square',
    name: '1:1 Square',
    label: 'Square (1:1)',
    icon: 'square',
    editorWidth: 600,
    editorHeight: 600,
    simPageWidth: 360,
    simPageHeight: 360,
    aspectClass: 'aspect-[1/1]',
    blockScale: 0.6
  }
};

export const PRESET_GRADIENTS = [
  { name: 'Warm Parchment', value: 'linear-gradient(135deg, #fffdfa, #f5efe6)' },
  { name: 'Blush Rose', value: 'linear-gradient(135deg, #fff5f5, #fed7d7)' },
  { name: 'Soft Cream', value: 'linear-gradient(135deg, #fafaf9, #f5f5f4)' },
  { name: 'Golden Hour', value: 'linear-gradient(135deg, #fffaf0, #feebc8)' },
  { name: 'Sage Garden', value: 'linear-gradient(135deg, #f0fdf4, #dcfce7)' },
  { name: 'Sky Mist', value: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)' },
  { name: 'Lavender Dusk', value: 'linear-gradient(135deg, #faf5ff, #f3e8ff)' },
  { name: 'Midnight Elegance', value: 'linear-gradient(135deg, #1c1917, #292524)' },
  { name: 'Pure White', value: '#ffffff' }
];

export const TEXT_GRADIENTS = [
  { name: 'Solid Color (None)', value: 'none' },
  { name: 'Gold Luxury', value: 'linear-gradient(135deg, #b45309, #f59e0b, #fef08a)' },
  { name: 'Rose Sunset', value: 'linear-gradient(135deg, #e11d48, #f43f5e, #fbbf24)' },
  { name: 'Ocean Wave', value: 'linear-gradient(135deg, #0369a1, #38bdf8, #818cf8)' },
  { name: 'Purple Glow', value: 'linear-gradient(135deg, #6b21a8, #c084fc, #f43f5e)' },
  { name: 'Emerald Spark', value: 'linear-gradient(135deg, #047857, #34d399, #facc15)' },
  { name: 'Chic Rainbow', value: 'linear-gradient(90deg, #ef4444, #f59e0b, #10b981, #3b82f6, #8b5cf6)' }
];

export const PRESET_BACKGROUND_IMAGES = [
  {
    name: 'Floral Romance',
    category: 'Floral',
    url: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Botanical Gold',
    category: 'Wedding',
    url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Sunset Coast',
    category: 'Sunset',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Festive Lights',
    category: 'Holidays',
    url: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Eucalyptus Leaf',
    category: 'Nature',
    url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Golden Sparkles',
    category: 'Party',
    url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Sunlit Meadow',
    category: 'Healing',
    url: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Starry Sky',
    category: 'Cosmic',
    url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Birthday Party Confetti',
    category: 'Birthday',
    url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Cozy Warm Candle Light',
    category: 'Warmth',
    url: 'https://images.unsplash.com/photo-1508672019048-805479767794?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1508672019048-805479767794?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Soft Lavender Blossom',
    category: 'Floral',
    url: 'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=300&q=80'
  },
  {
    name: 'Calm Turquoise Ocean',
    category: 'Nature',
    url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=300&q=80'
  }
];

export interface StockPhoto {
  id: string;
  title: string;
  category: string;
  keywords: string[];
  url: string;
  thumb: string;
}

export const STOCK_PHOTOS_GALLERY: StockPhoto[] = [
  // 1. PETS & ANIMALS
  {
    id: 'sp_dog1',
    title: 'Happy Golden Retriever Puppy',
    category: 'Pets',
    keywords: ['dog', 'puppy', 'pet', 'cute', 'paws', 'golden retriever', 'birthday', 'pawsome'],
    url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_dog2',
    title: 'Playful Corgi Puppy',
    category: 'Pets',
    keywords: ['dog', 'corgi', 'puppy', 'cute', 'pet', 'paws', 'smile', 'pawsome'],
    url: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_cat1',
    title: 'Cute Tabby Kitten',
    category: 'Pets',
    keywords: ['cat', 'kitten', 'kitty', 'pet', 'cute', 'meow', 'purr', 'purrfect', 'birthday'],
    url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_cat2',
    title: 'Sleeping White Cat',
    category: 'Pets',
    keywords: ['cat', 'kitty', 'sleeping', 'fluffy', 'cozy', 'meow', 'cute', 'purrfect'],
    url: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=300&q=80'
  },

  // 2. MOM, DAD & FAMILY (INCLUDING CHILD HUGGING MOM SON & DAUGHTER)
  {
    id: 'sp_mom_son_hug',
    title: 'Mom & Son Warm Loving Hug',
    category: 'Mom & Family',
    keywords: ['child hugging mom', 'mom and son', 'mother son', 'child hugging mother', 'hug', 'mother', 'mom', 'son', 'family', 'love', 'appreciation', 'mothers day'],
    url: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_mom_daughter_hug',
    title: 'Mom & Daughter Sweet Embrace',
    category: 'Mom & Family',
    keywords: ['child hugging mom', 'mom and daughter', 'mother daughter', 'child hugging mother', 'hug', 'mother', 'mom', 'daughter', 'family', 'sweet', 'love', 'mothers day'],
    url: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_mother_child_smile',
    title: 'Mother & Child Sunshine Hug',
    category: 'Mom & Family',
    keywords: ['child hugging mom', 'mother child', 'mom', 'motherhood', 'hug', 'smile', 'family', 'sunshine', 'mama'],
    url: 'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_dad_hero',
    title: 'Best Dad Outdoor Piggyback',
    category: 'Mom & Family',
    keywords: ['cheers to dad', 'dad', 'father', 'papa', 'dad and son', 'dad and daughter', 'fatherhood', 'hero', 'best dad', 'cheers'],
    url: 'https://images.unsplash.com/photo-1485546246426-74dc88dec4d9?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1485546246426-74dc88dec4d9?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_dad_sunset',
    title: 'Father Holding Child Hand Sunset',
    category: 'Mom & Family',
    keywords: ['cheers to dad', 'dad', 'father', 'papa', 'family', 'sunset', 'love', 'guidance', 'parent'],
    url: 'https://images.unsplash.com/photo-1508672019048-805479767794?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1508672019048-805479767794?auto=format&fit=crop&w=300&q=80'
  },

  // 3. STUDIO GHIBLI & ANIME ART
  {
    id: 'sp_ghibli_meadow',
    title: 'Studio Ghibli Sunset Meadow',
    category: 'Art & Anime',
    keywords: ['ghibli', 'studio ghibli', 'anime', 'anime art', 'whimsical', 'sunset', 'meadow', 'clouds', 'dreamy', 'watercolor art'],
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_ghibli_cloud_sky',
    title: 'Ghibli Pastel Clouds & Sky',
    category: 'Art & Anime',
    keywords: ['ghibli', 'studio ghibli', 'anime', 'sky', 'clouds', 'pink', 'blue', 'dreamy', 'fantasy'],
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_ghibli_starry_night',
    title: 'Ghibli Starry Night & Galaxy',
    category: 'Art & Anime',
    keywords: ['ghibli', 'studio ghibli', 'anime', 'stars', 'night', 'galaxy', 'cosmic', 'magical'],
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=300&q=80'
  },

  // 4. 3D ANIMATED CLIPART & CHARACTERS
  {
    id: 'sp_3d_cake',
    title: '3D Animated Birthday Cake',
    category: '3D Clipart',
    keywords: ['3d', '3d clipart', '3d animated', '3d render', 'pixar style', 'birthday cake', 'party', 'cute', 'clipart'],
    url: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_3d_gift',
    title: '3D Animated Sparkle Gift Box',
    category: '3D Clipart',
    keywords: ['3d', '3d clipart', '3d animated', '3d render', 'gift box', 'present', 'ribbon', 'surprise', 'birthday'],
    url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_3d_teddy',
    title: '3D Animated Cute Teddy Bear',
    category: '3D Clipart',
    keywords: ['3d', '3d clipart', '3d animated', '3d render', 'teddy bear', 'cute bear', 'toy', 'hearts', 'love'],
    url: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=300&q=80'
  },

  // 5. PENCIL ART & SKETCHING
  {
    id: 'sp_pencil_rose',
    title: 'Hand Drawn Pencil Sketch Rose',
    category: 'Pencil Art',
    keywords: ['pencil art', 'pencil sketch', 'pencil', 'sketch', 'hand drawn', 'rose', 'floral art', 'monochrome', 'drawing'],
    url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_pencil_botanical',
    title: 'Charcoal Pencil Botanical Leaves',
    category: 'Pencil Art',
    keywords: ['pencil art', 'pencil sketch', 'pencil', 'sketch', 'hand drawn', 'charcoal', 'botanical', 'drawing', 'art'],
    url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80'
  },

  // 6. GRADUATION & CELEBRATION
  {
    id: 'sp_grad_cap',
    title: 'Graduation Caps Sky Throw',
    category: 'Graduation',
    keywords: ['shine on graduate', 'graduate', 'graduation', 'grad', 'diploma', 'degree', 'college', 'school', 'caps', 'congratulations', 'shine on'],
    url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_grad_diploma',
    title: 'Graduate Student Holding Diploma',
    category: 'Graduation',
    keywords: ['shine on graduate', 'graduate', 'graduation', 'grad', 'diploma', 'degree', 'university', 'student', 'success'],
    url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=300&q=80'
  },

  // 7. BIRTHDAY & PARTY
  {
    id: 'sp_bday_cake',
    title: 'Birthday Cake & Candles',
    category: 'Birthday',
    keywords: ['cake', 'candles', 'birthday', 'celebration', 'party', 'sweet'],
    url: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_bday_balloons',
    title: 'Colorful Birthday Balloons',
    category: 'Birthday',
    keywords: ['balloons', 'party', 'confetti', 'birthday', 'joy', 'color'],
    url: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_cake_choc_strawberry',
    title: 'Chocolate Ganache & Berry Cake',
    category: 'Birthday',
    keywords: ['cake', 'chocolate', 'berries', 'candles', 'birthday', 'celebration', 'party', 'dessert'],
    url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_cake_strawberry_shortcake',
    title: 'Strawberry Cream Shortcake',
    category: 'Birthday',
    keywords: ['cake', 'strawberry', 'cream', 'sponge', 'birthday', 'sweet', 'cute'],
    url: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_cake_pink_buttercream',
    title: 'Pastel Rose Buttercream Cake',
    category: 'Birthday',
    keywords: ['cake', 'pink', 'rose', 'floral', 'buttercream', 'birthday', 'elegant'],
    url: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_cake_rustic_naked',
    title: 'Rustic Wild Berry Naked Cake',
    category: 'Birthday',
    keywords: ['cake', 'rustic', 'berries', 'blackberries', 'blueberries', 'birthday', 'naked cake'],
    url: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_cake_cupcakes',
    title: 'Celebration Cupcake Trio with Candles',
    category: 'Birthday',
    keywords: ['cupcakes', 'candles', 'party', 'birthday', 'frosting', 'sweet'],
    url: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=300&q=80'
  },

  // 8. WEDDING & FLORAL
  {
    id: 'sp_wedding_rings',
    title: 'Wedding Bouquet & Rings',
    category: 'Wedding',
    keywords: ['wedding', 'rings', 'marriage', 'bride', 'bouquet', 'white roses', 'love'],
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_bride_bouquet',
    title: 'Bride Bridal Bouquet',
    category: 'Wedding',
    keywords: ['bride', 'wedding', 'bridal', 'bouquet', 'marriage', 'gown', 'white'],
    url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_groom_suit',
    title: 'Gentleman Groom Tuxedo',
    category: 'Wedding',
    keywords: ['groom', 'wedding', 'gentleman', 'suit', 'tuxedo', 'champagne', 'husband'],
    url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_rose_petals',
    title: 'Pink Rose Bouquet',
    category: 'Floral',
    keywords: ['rose', 'pink', 'flowers', 'floral', 'romantic', 'love', 'anniversary'],
    url: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_sunflower',
    title: 'Bright Sunlit Sunflower',
    category: 'Floral',
    keywords: ['sunflower', 'yellow', 'summer', 'bright', 'get well', 'happiness', 'flower'],
    url: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_eucalyptus',
    title: 'Sage Eucalyptus Leaves',
    category: 'Nature',
    keywords: ['eucalyptus', 'leaves', 'botanical', 'greenery', 'thank you', 'nature'],
    url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_sunset_beach',
    title: 'Golden Sunset Ocean',
    category: 'Nature',
    keywords: ['sunset', 'beach', 'ocean', 'romantic', 'golden hour', 'sea', 'waves'],
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_mountain_peak',
    title: 'Mountain Peak Adventure',
    category: 'Nature',
    keywords: ['mountain', 'adventure', 'son', 'boy', 'hike', 'sky', 'summit'],
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_cherry_blossoms',
    title: 'Spring Cherry Blossoms',
    category: 'Nature',
    keywords: ['cherry blossom', 'sakura', 'spring', 'flowers', 'pink', 'japan'],
    url: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_cozy_coffee',
    title: 'Steaming Coffee Mug',
    category: 'Cozy',
    keywords: ['coffee', 'latte', 'cozy', 'warmth', 'mug', 'rustic', 'book'],
    url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_misty_forest',
    title: 'Misty Pine Forest',
    category: 'Nature',
    keywords: ['forest', 'pine', 'trees', 'mist', 'woods', 'green', 'peaceful'],
    url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_xmas_lights',
    title: 'Festive Twinkle Lights',
    category: 'Holidays',
    keywords: ['christmas', 'holidays', 'twinkle lights', 'sparkle', 'warmth', 'winter'],
    url: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_sparkler_party',
    title: 'Golden Sparklers Night',
    category: 'Party',
    keywords: ['sparkler', 'party', 'fireworks', 'celebration', 'congratulations', 'gold'],
    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_baby_teddy',
    title: 'Cozy Baby Soft Pastel',
    category: 'Baby',
    keywords: ['baby', 'newborn', 'teddy bear', 'cute', 'pastel', 'shower', 'infant'],
    url: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'sp_office_boss',
    title: 'Architectural Marble Office',
    category: 'Work',
    keywords: ['office', 'boss', 'coworker', 'colleague', 'manager', 'architecture', 'gold'],
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=300&q=80'
  }
];

export interface BirthdayCakeOption {
  id: string;
  name: string;
  flavor: string;
  category: 'chocolate' | 'strawberry' | 'confetti' | 'aesthetic' | 'classic' | 'cupcakes';
  tag: string;
  url: string;
  thumb: string;
  description: string;
}

export const BIRTHDAY_CAKES_LIST: BirthdayCakeOption[] = [
  {
    id: 'cake_choc_strawberry',
    name: 'Chocolate Ganache & Berries',
    flavor: 'Dark Chocolate & Berries',
    category: 'chocolate',
    tag: 'Rich & Decadent',
    url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80',
    description: 'Triple layer chocolate drip cake loaded with fresh raspberries and glowing birthday candles.'
  },
  {
    id: 'cake_strawberry_shortcake',
    name: 'Fresh Strawberry Shortcake',
    flavor: 'Strawberry & Whipped Cream',
    category: 'strawberry',
    tag: 'Light & Sweet',
    url: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=300&q=80',
    description: 'Fluffy Japanese sponge cake crowned with glazed strawberries and light vanilla chantilly cream.'
  },
  {
    id: 'cake_confetti_sprinkles',
    name: 'Rainbow Funfetti Party Cake',
    flavor: 'Vanilla Funfetti & Sprinkles',
    category: 'confetti',
    tag: 'Party Favorite',
    url: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=300&q=80',
    description: 'Vibrant rainbow confetti sprinkles, buttercream rosettes, and blazing celebratory candles.'
  },
  {
    id: 'cake_pink_buttercream',
    name: 'Pastel Rose Buttercream',
    flavor: 'Rose & Vanilla Buttercream',
    category: 'aesthetic',
    tag: 'Elegant & Dreamy',
    url: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=300&q=80',
    description: 'Delicate pastel pink cake with hand-piped floral petals and soft golden accents.'
  },
  {
    id: 'cake_sparkler_glamour',
    name: 'Midnight Sparkler Celebration',
    flavor: 'Champagne & Salted Caramel',
    category: 'classic',
    tag: 'Luxury Glamour',
    url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=300&q=80',
    description: 'Glamorous tiered party cake surrounded by golden bokeh sparklers and festive confetti.'
  },
  {
    id: 'cake_rustic_naked',
    name: 'Rustic Wild Berry Sponge',
    flavor: 'Wild Blackberry & Lemon Sponge',
    category: 'strawberry',
    tag: 'Farmhouse Rustic',
    url: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=300&q=80',
    description: 'Natural semi-naked rustic sponge cake crowned with blackberries, blueberries, and powdered sugar.'
  },
  {
    id: 'cake_bento_minimalist',
    name: 'Minimalist Bento Cake',
    flavor: 'Aesthetic Milk Cream',
    category: 'aesthetic',
    tag: 'Trendy & Cute',
    url: 'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?auto=format&fit=crop&w=300&q=80',
    description: 'Pastel aesthetic minimalist lunchbox bento cake with vintage scalloped border piping.'
  },
  {
    id: 'cake_cupcake_trio',
    name: 'Celebration Cupcake Trio',
    flavor: 'Velvet, Lemon & Vanilla Cupcakes',
    category: 'cupcakes',
    tag: 'Cute & Bite-sized',
    url: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=300&q=80',
    description: 'Gourmet artisanal cupcakes topped with swirling pastel frosting and sparkling party candles.'
  },
  {
    id: 'cake_red_velvet',
    name: 'Ruby Red Velvet Layer Cake',
    flavor: 'Classic Red Velvet & Cream Cheese',
    category: 'classic',
    tag: 'Timeless Classic',
    url: 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=300&q=80',
    description: 'Deep crimson red velvet cake frosted with silky cream cheese and fine chocolate shavings.'
  },
  {
    id: 'cake_macaron_delight',
    name: 'French Macaron Party Cake',
    flavor: 'Pistachio, Raspberry & Macaron',
    category: 'aesthetic',
    tag: 'Parisian Patisserie',
    url: 'https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&w=1000&q=80',
    thumb: 'https://images.unsplash.com/photo-1562440499-64c9a111f713?auto=format&fit=crop&w=300&q=80',
    description: 'Handcrafted Parisian celebration cake decorated with colorful French macarons and fresh fruit.'
  }
];

export const STICKERS_GALLERY = [
  { id: 'st_balloon', emoji: '🎈', category: 'birthday', label: 'Balloon' },
  { id: 'st_cake', emoji: '🎂', category: 'birthday', label: 'Cake' },
  { id: 'st_gift', emoji: '🎁', category: 'birthday', label: 'Present' },
  { id: 'st_popper', emoji: '🎉', category: 'birthday', label: 'Popper' },
  { id: 'st_dog', emoji: '🐶', category: 'pets', label: 'Dog' },
  { id: 'st_cat', emoji: '🐱', category: 'pets', label: 'Cat' },
  { id: 'st_paws', emoji: '🐾', category: 'pets', label: 'Paws' },
  { id: 'st_heart', emoji: '❤️', category: 'wedding', label: 'Heart' },
  { id: 'st_sparkles', emoji: '✨', category: 'wedding', label: 'Sparkles' },
  { id: 'st_ring', emoji: '💍', category: 'wedding', label: 'Ring' },
  { id: 'st_champagne', emoji: '🥂', category: 'wedding', label: 'Toast' },
  { id: 'st_clover', emoji: '🍀', category: 'goodluck', label: 'Clover' },
  { id: 'st_flower', emoji: '🌸', category: 'getwell', label: 'Flower' },
  { id: 'st_bear', emoji: '🧸', category: 'general', label: 'Teddy' },
  { id: 'st_crown', emoji: '👑', category: 'general', label: 'Crown' },
  { id: 'st_cap', emoji: '🎓', category: 'graduation', label: 'Grad Cap' },
  { id: 'st_trophy', emoji: '🏆', category: 'congratulations', label: 'Trophy' },
  { id: 'st_bottle', emoji: '🍼', category: 'baby', label: 'Baby Bottle' },
  { id: 'st_dove', emoji: '🕊️', category: 'apology', label: 'Peace Dove' },
  { id: 'st_sunflower', emoji: '🌻', category: 'getwell', label: 'Sunflower' },
  { id: 'st_coffee', emoji: '☕', category: 'general', label: 'Coffee Cup' }
];

export interface QuickTemplate {
  id: string;
  title: string;
  occasion: string;
  description: string;
  tag: string;
  keywords: string[];
  design: CardDesign;
}

export const QUICK_BUILD_TEMPLATES: QuickTemplate[] = [
  // ==========================================
  // FEATURED AESTHETIC & HUMAN-CRAFTED TEMPLATES
  // ==========================================
  {
    id: 'ghibli_sunset_meadow',
    title: 'Studio Ghibli Sunset Meadow',
    occasion: 'anniversary',
    tag: 'Ghibli Style • Romantic',
    keywords: ['ghibli', 'anime', 'sunset', 'dreamy', 'pastel', 'meadow', 'clouds', 'romantic', 'love', 'canva'],
    description: 'Dreamy Ghibli-inspired watercolor sunset meadow with soft glowing hand-script typography',
    design: {
      occasion: 'anniversary',
      backgroundColor: '#fdf2f8',
      backgroundImage: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'portrait',
      musicTrack: 'anniversary',
      elements: [
        { id: 'gfd1', type: 'text', x: 50, y: 22, rotation: 0, zIndex: 1, text: 'HAPPY ANNIVERSARY', fontFamily: 'font-dancing', fontSize: 36, color: '#ffffff', align: 'center', bold: true, textShadowColor: '#be123c', textShadowBlur: 8 },
        { id: 'gfd2', type: 'text', x: 50, y: 48, rotation: 0, zIndex: 2, text: 'You are my favorite dream come true 💕', fontFamily: 'font-vibes', fontSize: 28, color: '#fef08a', align: 'center', textGlowColor: '#facc15', textGlowRadius: 10 },
        { id: 'gfd3', type: 'text', x: 50, y: 76, rotation: 0, zIndex: 3, text: 'Living life by your side feels like stepping straight into a magical Studio Ghibli fairytale. I love you endlessly!', fontFamily: 'font-sans', fontSize: 14, color: '#ffffff', align: 'center' },
        { id: 'gfd4', type: 'sticker', x: 12, y: 15, rotation: -10, zIndex: 4, src: '🌸' },
        { id: 'gfd5', type: 'sticker', x: 88, y: 15, rotation: 10, zIndex: 5, src: '🌹' }
      ]
    }
  },
  {
    id: 'canva_terracotta_editorial',
    title: 'Terracotta & Gold Editorial',
    occasion: 'anniversary',
    tag: 'Canva Editorial',
    keywords: ['canva', 'minimalist', 'editorial', 'terracotta', 'rose gold', 'modern', 'aesthetic', 'chic', 'romantic'],
    description: 'Sophisticated magazine-style editorial layout with terracotta frame & gold leaf accents',
    design: {
      occasion: 'anniversary',
      backgroundColor: '#fef3c7',
      backgroundImage: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'portrait',
      musicTrack: 'anniversary',
      elements: [
        { id: 'gfe1', type: 'text', x: 50, y: 18, rotation: 0, zIndex: 1, text: 'TO MY FAVORITE PERSON', fontFamily: 'font-cinzel', fontSize: 26, color: '#881337', align: 'center', bold: true },
        { id: 'gfe2', type: 'text', x: 50, y: 38, rotation: 0, zIndex: 2, text: 'CELEBRATING OUR LOVE', fontFamily: 'font-serif', fontSize: 34, color: '#9f1239', align: 'center', bold: true, italic: true },
        { id: 'gfe3', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 3, text: 'Thank you for filling my ordinary days with extraordinary magic, endless warmth, and boundless joy.', fontFamily: 'font-sans', fontSize: 15, color: '#4c0519', align: 'center' },
        { id: 'gfe4', type: 'sticker', x: 50, y: 55, rotation: 0, zIndex: 4, src: '💌' }
      ]
    }
  },
  {
    id: 'cottagecore_wildflowers',
    title: 'Cottagecore Wildflower Haven',
    occasion: 'anniversary',
    tag: 'Cottagecore Warmth',
    keywords: ['cottagecore', 'flowers', 'wildflowers', 'golden hour', 'sunlight', 'warm', 'cozy', 'romantic'],
    description: 'Golden sun-dappled wildflower fields with warm amber tones and intimate handwriting',
    design: {
      occasion: 'anniversary',
      backgroundColor: '#fffbe3',
      backgroundImage: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'portrait',
      musicTrack: 'anniversary',
      elements: [
        { id: 'gfc1', type: 'text', x: 50, y: 25, rotation: 0, zIndex: 1, text: 'Home Is Wherever You Are', fontFamily: 'font-caveat', fontSize: 42, color: '#451a03', align: 'center', bold: true },
        { id: 'gfc2', type: 'text', x: 50, y: 52, rotation: 0, zIndex: 2, text: 'OUR SPECIAL DAY', fontFamily: 'font-josefin', fontSize: 22, color: '#78350f', align: 'center', bold: true },
        { id: 'gfc3', type: 'text', x: 50, y: 76, rotation: 0, zIndex: 3, text: 'Loving you is as natural as breathing and as warm as a gentle summer afternoon. Thank you for being my world.', fontFamily: 'font-sans', fontSize: 15, color: '#271003', align: 'center' }
      ]
    }
  },
  {
    id: 'midnight_velvet_rose',
    title: 'Midnight Velvet & Rose Gold',
    occasion: 'anniversary',
    tag: 'Dark Luxury',
    keywords: ['dark mode', 'velvet', 'rose gold', 'luxury', 'glamour', 'romantic', 'night', 'stars'],
    description: 'Deep plum & starry midnight canvas illuminated by glittering rose gold calligraphy',
    design: {
      occasion: 'anniversary',
      backgroundColor: '#1e1b4b',
      backgroundImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'portrait',
      musicTrack: 'anniversary',
      elements: [
        { id: 'gfm1', type: 'text', x: 50, y: 20, rotation: 0, zIndex: 1, text: 'My Soulmate & Best Friend', fontFamily: 'font-vibes', fontSize: 44, color: '#fca5a5', align: 'center', textGlowColor: '#f43f5e', textGlowRadius: 12 },
        { id: 'gfm2', type: 'text', x: 50, y: 50, rotation: 0, zIndex: 2, text: 'TO EVERLASTING LOVE', fontFamily: 'font-cinzel', fontSize: 24, color: '#fef08a', align: 'center', bold: true, textGradient: 'linear-gradient(135deg, #fef08a, #facc15, #f43f5e)' },
        { id: 'gfm3', type: 'text', x: 50, y: 78, rotation: 0, zIndex: 3, text: 'In a galaxy of billions, my heart will always choose you. Today, tomorrow, and for all eternity.', fontFamily: 'font-sans', fontSize: 15, color: '#f1f5f9', align: 'center' },
        { id: 'gfm4', type: 'sticker', x: 50, y: 35, rotation: 0, zIndex: 4, src: '🌹' }
      ]
    }
  },
  // 1. FLORAL WATERCOLOR BIRTHDAY (BACKGROUND ART)
  {
    id: 'bday_floral_art',
    title: 'Floral Watercolor Bloom',
    occasion: 'birthday',
    tag: 'Floral Background Art',
    keywords: ['floral', 'flower', 'rose', 'watercolor', 'pink', 'art', 'background art', 'mom', 'women', 'chic'],
    description: 'Elegantly framed watercolor florals with gold accents for heartfelt birthday wishes',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fffdfa',
      backgroundImage: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'portrait',
      musicTrack: 'birthday',
      elements: [
        { id: 'fa1', type: 'text', x: 50, y: 28, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY', fontFamily: 'font-serif', fontSize: 34, color: '#3b0764', align: 'center', bold: true },
        { id: 'fa2', type: 'text', x: 50, y: 68, rotation: 0, zIndex: 2, text: 'May your special day bloom with happiness, sweet memories, and endless love.', fontFamily: 'font-sans', fontSize: 16, color: '#581c87', align: 'center' }
      ]
    }
  },

  // 2. BOTANICAL GOLD WEDDING (BACKGROUND ART)
  {
    id: 'wed_gold_art',
    title: 'Botanical Gold Luxury',
    occasion: 'wedding',
    tag: 'Wedding & Gold Art',
    keywords: ['wedding', 'marriage', 'botanical', 'eucalyptus', 'gold', 'background art', 'luxury', 'bride'],
    description: 'White botanical blooms and delicate gold leaf framing for wedding blessings',
    design: {
      occasion: 'wedding',
      backgroundColor: '#ffffff',
      backgroundImage: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'portrait',
      musicTrack: 'wedding',
      elements: [
        { id: 'wg1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'TWO HEARTS, ONE JOURNEY', fontFamily: 'font-cinzel', fontSize: 28, color: '#1e293b', align: 'center', bold: true },
        { id: 'wg2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Wishing you a lifetime of joy, unconditional love, and unforgettable laughter as you begin forever together.', fontFamily: 'font-sans', fontSize: 15, color: '#334155', align: 'center' }
      ]
    }
  },

  // 3. SUNSET COAST ANNIVERSARY (BACKGROUND ART)
  {
    id: 'anniv_sunset_art',
    title: 'Golden Sunset Serenade',
    occasion: 'anniversary',
    tag: 'Sunset & Romance',
    keywords: ['sunset', 'ocean', 'romantic', 'anniversary', 'beach', 'couple', 'love', 'golden hour', 'background art'],
    description: 'Romantic golden hour beach ocean backdrop with flowing script',
    design: {
      occasion: 'anniversary',
      backgroundColor: '#0f172a',
      backgroundImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'portrait',
      musicTrack: 'anniversary',
      elements: [
        { id: 'sa1', type: 'text', x: 50, y: 28, rotation: 0, zIndex: 1, text: 'Happy Anniversary', fontFamily: 'font-vibes', fontSize: 42, color: '#ffffff', align: 'center' },
        { id: 'sa2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Every sunset with you is a promise of a beautiful tomorrow. Celebrating our love today and always.', fontFamily: 'font-sans', fontSize: 15, color: '#f8fafc', align: 'center' }
      ]
    }
  },

  // 4. COZY FESTIVE LIGHTS HOLIDAY (BACKGROUND ART)
  {
    id: 'xmas_winter_art',
    title: 'Cozy Holiday Lights',
    occasion: 'christmas',
    tag: 'Festive Lights Art',
    keywords: ['winter', 'christmas', 'holidays', 'twinkle lights', 'pine', 'festive', 'cozy', 'xmas', 'background art'],
    description: 'Warm glowing holiday lights and evergreen boughs for seasonal cheer',
    design: {
      occasion: 'christmas',
      backgroundColor: '#1c1917',
      backgroundImage: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'portrait',
      musicTrack: 'christmas',
      elements: [
        { id: 'xw1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'WARM HOLIDAY WISHES', fontFamily: 'font-cinzel', fontSize: 32, color: '#fef08a', align: 'center', bold: true },
        { id: 'xw2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'May the peace, warmth, and magic of the holiday season fill your home with laughter and love.', fontFamily: 'font-sans', fontSize: 15, color: '#fef2f2', align: 'center' }
      ]
    }
  },

  // 5. EUCALYPTUS GRATITUDE (BACKGROUND ART)
  {
    id: 'ty_botanical_art',
    title: 'Eucalyptus Leaf Gratitude',
    occasion: 'thankyou',
    tag: 'Aesthetic Greenery',
    keywords: ['thank you', 'eucalyptus', 'botanical', 'sage green', 'nature', 'gratitude', 'mentor', 'background art'],
    description: 'Serene eucalyptus foliage framing classic green typography',
    design: {
      occasion: 'thankyou',
      backgroundColor: '#f0fdf4',
      backgroundImage: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'portrait',
      musicTrack: 'thankyou',
      elements: [
        { id: 'tb1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'THANK YOU SO MUCH', fontFamily: 'font-serif', fontSize: 32, color: '#14532d', align: 'center', bold: true },
        { id: 'tb2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'With sincere appreciation for your kindness, encouragement, and thoughtful guidance.', fontFamily: 'font-sans', fontSize: 15, color: '#166534', align: 'center' }
      ]
    }
  },

  // 6. GOLDEN SPARKLE CELEBRATION (BACKGROUND ART)
  {
    id: 'congrat_sparkle_art',
    title: 'Golden Sparkle Milestone',
    occasion: 'congratulations',
    tag: 'Party & Celebration',
    keywords: ['party', 'celebration', 'confetti', 'sparkles', 'gold', 'success', 'win', 'graduation', 'background art'],
    description: 'Festive party bokeh and sparkling gold confetti background',
    design: {
      occasion: 'congratulations',
      backgroundColor: '#172554',
      backgroundImage: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'congratulations',
      elements: [
        { id: 'cs1', type: 'text', x: 50, y: 28, rotation: 0, zIndex: 1, text: 'CONGRATULATIONS!', fontFamily: 'font-pacifico', fontSize: 34, color: '#ffffff', align: 'center' },
        { id: 'cs2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Here’s to your big achievement! So proud of your hard work and well-deserved success.', fontFamily: 'font-sans', fontSize: 15, color: '#fef9c3', align: 'center' }
      ]
    }
  },

  // DOG / PET LOVER TEMPLATE
  {
    id: 'bday_dog_photo',
    title: 'Pawsome Birthday Dog',
    occasion: 'birthday',
    tag: 'Dog & Pet Lover Birthday',
    keywords: ['pawsome birthday wishes', 'pawsome', 'dog', 'puppy', 'pet', 'dog birthday', 'photo card', 'paws', 'cute', 'animal photo', 'pet lover', 'canine'],
    description: 'Adorable Golden Retriever puppy portrait framed with sweet birthday wishes',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fffbe1',
      backgroundGradient: 'linear-gradient(135deg, #fef9c3, #fef08a)',
      backgroundImage: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'dp1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAVE A PAWSOME BIRTHDAY!', fontFamily: 'font-pacifico', fontSize: 32, color: '#ffffff', align: 'center', textShadowColor: '#854d0e', textShadowBlur: 8 },
        { id: 'dp3', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Wishing you tail-wagging fun, tasty treats, and endless belly rubs!', fontFamily: 'font-sans', fontSize: 15, color: '#fef08a', align: 'center', bold: true },
        { id: 'dp4', type: 'sticker', x: 15, y: 20, rotation: -12, zIndex: 3, src: '🐶' },
        { id: 'dp5', type: 'sticker', x: 85, y: 20, rotation: 12, zIndex: 4, src: '🐾' }
      ]
    }
  },

  // CAT PHOTO CARD TEMPLATE
  {
    id: 'bday_cat_photo',
    title: 'Purrfect Kitten Portrait',
    occasion: 'birthday',
    tag: 'Pet Portrait Photo Card',
    keywords: ['cat', 'kitty', 'cat birthday', 'photo card', 'purrfect', 'cute', 'meow', 'pet photo'],
    description: 'Adorably framed kitten photo card with cozy birthday blessings',
    design: {
      occasion: 'birthday',
      backgroundColor: '#f5f3ff',
      backgroundGradient: 'linear-gradient(135deg, #f5f3ff, #ddd6fe)',
      backgroundImage: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'cp1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAVE A PURRFECT BIRTHDAY', fontFamily: 'font-serif', fontSize: 32, color: '#ffffff', align: 'center', bold: true, textShadowColor: '#4c1d95', textShadowBlur: 8 },
        { id: 'cp3', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'May your special day be cozy, sweet, and filled with magic purrs!', fontFamily: 'font-sans', fontSize: 15, color: '#f3e8ff', align: 'center' }
      ]
    }
  },

  // DOG THEMED PAWSOME BIRTHDAY
  {
    id: 'bday_dog',
    title: 'Pawsome Birthday Wishes',
    occasion: 'birthday',
    tag: 'Dog & Pet Lovers',
    keywords: ['pawsome birthday wishes', 'pawsome', 'dog', 'dog theme', 'dog birthday', 'puppy', 'pet', 'paws', 'animal', 'cute', 'funny', 'corgi'],
    description: 'Playful Corgi puppy portrait for dog lovers and pet parents',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fffbe1',
      backgroundGradient: 'linear-gradient(135deg, #fef9c3, #fde047)',
      backgroundImage: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'dg1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'PAWSOME BIRTHDAY WISHES!', fontFamily: 'font-pacifico', fontSize: 32, color: '#ffffff', align: 'center', textShadowColor: '#713f12', textShadowBlur: 10 },
        { id: 'dg3', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Wishing you a tail-wagging, treat-filled day packed with endless puppy joy!', fontFamily: 'font-sans', fontSize: 15, color: '#fef9c3', align: 'center', bold: true },
        { id: 'dg4', type: 'sticker', x: 88, y: 20, rotation: 8, zIndex: 3, src: '🎈' }
      ]
    }
  },

  // CAT THEMED BIRTHDAY
  {
    id: 'bday_cat',
    title: 'Purrfect Birthday Wishes',
    occasion: 'birthday',
    tag: 'Cat Lovers',
    keywords: ['cat', 'cat theme', 'kitty', 'pet', 'purrfect', 'meow', 'cute', 'funny'],
    description: 'Adorable cat portrait photo card with sweet birthday blessings',
    design: {
      occasion: 'birthday',
      backgroundColor: '#f5f3ff',
      backgroundGradient: 'linear-gradient(135deg, #f5f3ff, #ddd6fe)',
      backgroundImage: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'ct1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAVE A PURRFECT BIRTHDAY', fontFamily: 'font-serif', fontSize: 30, color: '#ffffff', align: 'center', bold: true },
        { id: 'ct3', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Hope your day is filled with cozy naps, sweet treats, and feline magic. Happy Birthday!', fontFamily: 'font-sans', fontSize: 15, color: '#f3e8ff', align: 'center' }
      ]
    }
  },

  // MOM & SON HUG TEMPLATE
  {
    id: 'bday_mom_son',
    title: 'Warm Hugs for Mom (Mom & Son)',
    occasion: 'mothersday',
    tag: 'Child Hugging Mom',
    keywords: ['child hugging mom', 'mom and son', 'mother son', 'child hugging mother', 'hug', 'mom', 'mother', 'son', 'family', 'appreciation', 'mothers day', 'mama'],
    description: 'Heartfelt embrace between mother and son with warm glowing sunset framing',
    design: {
      occasion: 'mothersday',
      backgroundColor: '#fff5f5',
      backgroundImage: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'ms1', type: 'text', x: 50, y: 24, rotation: 0, zIndex: 1, text: 'TO THE BEST MOM IN THE WORLD', fontFamily: 'font-serif', fontSize: 30, color: '#ffffff', align: 'center', bold: true, textShadowColor: '#881337', textShadowBlur: 10 },
        { id: 'ms2', type: 'text', x: 50, y: 74, rotation: 0, zIndex: 2, text: 'Thank you for every warm hug, every gentle word, and endless unconditional love. Forever grateful to be your son!', fontFamily: 'font-sans', fontSize: 15, color: '#fef2f2', align: 'center', bold: true }
      ]
    }
  },

  // MOM & DAUGHTER HUG TEMPLATE
  {
    id: 'bday_mom_daughter',
    title: 'Sweet Mother & Daughter Hug',
    occasion: 'mothersday',
    tag: 'Child Hugging Mom',
    keywords: ['child hugging mom', 'mom and daughter', 'mother daughter', 'child hugging mother', 'hug', 'mom', 'mother', 'daughter', 'family', 'sweet', 'love', 'mothers day'],
    description: 'Loving embrace between mother and daughter with soft pink blossom tones',
    design: {
      occasion: 'mothersday',
      backgroundColor: '#fdf2f8',
      backgroundImage: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'md1', type: 'text', x: 50, y: 24, rotation: 0, zIndex: 1, text: 'SWEETEST HUGS FOR MOM', fontFamily: 'font-vibes', fontSize: 40, color: '#ffffff', align: 'center', textShadowColor: '#9f1239', textShadowBlur: 10 },
        { id: 'md2', type: 'text', x: 50, y: 74, rotation: 0, zIndex: 2, text: 'You are my role model, my best friend, and my guiding star. Sending you the tightest hugs and warmest love!', fontFamily: 'font-sans', fontSize: 15, color: '#fff1f2', align: 'center', bold: true }
      ]
    }
  },

  // BIRTHDAY MOM
  {
    id: 'bday_mom',
    title: 'Warmest Hugs for Mom',
    occasion: 'birthday',
    tag: 'Mom',
    keywords: ['mom', 'mother', 'mama', 'floral', 'heartfelt', 'appreciation', 'women', 'child hugging mom'],
    description: 'Gentle floral photography framing heartfelt appreciation for Mom',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fff5f5',
      backgroundImage: 'https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'bm1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY, MOM', fontFamily: 'font-serif', fontSize: 32, color: '#ffffff', align: 'center', bold: true, textShadowColor: '#4c0519', textShadowBlur: 8 },
        { id: 'bm2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Thank you for your infinite warmth, endless grace, and unwavering support. Wishing you a day as beautiful as your heart.', fontFamily: 'font-sans', fontSize: 15, color: '#fef2f2', align: 'center' }
      ]
    }
  },

  // BIRTHDAY DAD (CHEERS TO DAD)
  {
    id: 'bday_dad',
    title: 'Cheers to Dad',
    occasion: 'birthday',
    tag: 'Dad',
    keywords: ['cheers to dad', 'cheers', 'dad', 'father', 'papa', 'daddy', 'gentleman', 'hero', 'best dad', 'birthday dad', 'fatherhood'],
    description: 'Refined warm amber photography & golden cheers toast for Dad',
    design: {
      occasion: 'birthday',
      backgroundColor: '#f8fafc',
      backgroundImage: 'https://images.unsplash.com/photo-1485546246426-74dc88dec4d9?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'bd1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'CHEERS TO DAD!', fontFamily: 'font-cinzel', fontSize: 34, color: '#ffffff', align: 'center', bold: true, textShadowColor: '#78350f', textShadowBlur: 10 },
        { id: 'bd2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'To the man who taught me strength, patience, and how to enjoy the journey. Happy Birthday & cheers to a great year ahead!', fontFamily: 'font-sans', fontSize: 15, color: '#fef08a', align: 'center', bold: true },
        { id: 'bd3', type: 'sticker', x: 15, y: 20, rotation: -8, zIndex: 3, src: '🥂' }
      ]
    }
  },

  // BIRTHDAY GRANDMA
  {
    id: 'bday_grandma',
    title: 'Love & Comfort for Grandma',
    occasion: 'birthday',
    tag: 'Grandma',
    keywords: ['grandma', 'grandmother', 'granny', 'nanna', 'family', 'sweet', 'vintage'],
    description: 'Soft tea-rose bouquet background with gentle calligraphy',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fdf2f8',
      backgroundImage: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'portrait',
      musicTrack: 'birthday',
      elements: [
        { id: 'bgm1', type: 'text', x: 50, y: 24, rotation: 0, zIndex: 1, text: 'Happy Birthday Grandma', fontFamily: 'font-vibes', fontSize: 38, color: '#831843', align: 'center' },
        { id: 'bgm2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Your wisdom and loving smiles make our world complete. Sending you tight hugs and sweet birthday blessings.', fontFamily: 'font-sans', fontSize: 15, color: '#500724', align: 'center' }
      ]
    }
  },

  // BIRTHDAY GRANDPA
  {
    id: 'bday_grandpa',
    title: 'Salute to Grandpa',
    occasion: 'birthday',
    tag: 'Grandpa',
    keywords: ['grandpa', 'grandfather', 'gramps', 'family', 'wisdom', 'golden'],
    description: 'Warm sunlit nature backdrop for Grandpa',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fffaf0',
      backgroundImage: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'bgp1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY, GRANDPA', fontFamily: 'font-cinzel', fontSize: 28, color: '#27272a', align: 'center', bold: true },
        { id: 'bgp2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Thank you for every story, every wise advice, and every golden moment. Wishing you health, joy, and peace!', fontFamily: 'font-sans', fontSize: 15, color: '#18181b', align: 'center' }
      ]
    }
  },

  // BIRTHDAY GIRLFRIEND
  {
    id: 'bday_girlfriend',
    title: 'To My Everything',
    occasion: 'birthday',
    tag: 'Girlfriend',
    keywords: ['girlfriend', 'love', 'romantic', 'partner', 'babe', 'sweetheart', 'blush'],
    description: 'Romantic pink rose petal photography for your girlfriend or partner',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fff1f2',
      backgroundImage: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'square',
      musicTrack: 'birthday',
      elements: [
        { id: 'bgf1', type: 'text', x: 50, y: 24, rotation: 0, zIndex: 1, text: 'Happy Birthday, My Love', fontFamily: 'font-vibes', fontSize: 38, color: '#be123c', align: 'center' },
        { id: 'bgf2', type: 'text', x: 50, y: 74, rotation: 0, zIndex: 2, text: 'You bring endless light and happiness into my life every single day. Here’s to celebrating you today and always!', fontFamily: 'font-sans', fontSize: 14, color: '#881337', align: 'center' }
      ]
    }
  },

  // BIRTHDAY BOYFRIEND
  {
    id: 'bday_boyfriend',
    title: 'To My Favorite Human',
    occasion: 'birthday',
    tag: 'Boyfriend',
    keywords: ['boyfriend', 'partner', 'love', 'handsome', 'babe', 'guy', 'modern'],
    description: 'Starry cosmic night sky backdrop for your boyfriend or partner',
    design: {
      occasion: 'birthday',
      backgroundColor: '#0f172a',
      backgroundImage: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'bbf1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY, HANDSOME!', fontFamily: 'font-josefin', fontSize: 28, color: '#ffffff', align: 'center', bold: true },
        { id: 'bbf2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'To my partner in crime and my favorite human. Hope your day is filled with everything you love!', fontFamily: 'font-sans', fontSize: 15, color: '#f1f5f9', align: 'center' }
      ]
    }
  },

  // BIRTHDAY BEST FRIEND
  {
    id: 'bday_friend',
    title: 'To My Best Friend',
    occasion: 'birthday',
    tag: 'Best Friend',
    keywords: ['friend', 'best friend', 'bestie', 'buddy', 'bff', 'party', 'funny', 'retro'],
    description: 'Vibrant party balloons & confetti photo backdrop for best friends',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fef08a',
      backgroundImage: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'bff1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY BESTIE!', fontFamily: 'font-pacifico', fontSize: 32, color: '#312e81', align: 'center' },
        { id: 'bff2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Another year older, none the wiser! So grateful for all our late-night talks, endless laughs, and crazy memories.', fontFamily: 'font-sans', fontSize: 15, color: '#1e1b4b', align: 'center' }
      ]
    }
  },

  // ANNIVERSARY COUPLE
  {
    id: 'anniv_couple',
    title: 'Golden Love Anniversary',
    occasion: 'anniversary',
    tag: 'Parents & Couples',
    keywords: ['anniversary', 'marriage', 'couple', 'parents', 'love', 'golden', 'romantic'],
    description: 'Warm gold bouquet & romance photography for anniversaries',
    design: {
      occasion: 'anniversary',
      backgroundColor: '#fffaf0',
      backgroundImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'anniversary',
      elements: [
        { id: 'an1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'Happy Anniversary', fontFamily: 'font-serif', fontSize: 34, color: '#1e293b', align: 'center', bold: true },
        { id: 'an2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'May the love you share continue to grow stronger with every passing year. Celebrating your beautiful journey together!', fontFamily: 'font-sans', fontSize: 15, color: '#334155', align: 'center' }
      ]
    }
  },

  // THANK YOU TEACHER
  {
    id: 'ty_teacher',
    title: 'Heartfelt Gratitude',
    occasion: 'thankyou',
    tag: 'Teacher & Mentor',
    keywords: ['thank you', 'teacher', 'mentor', 'gratitude', 'boss', 'colleague', 'appreciation'],
    description: 'Serene sunlit sunflower photo backdrop for educators and mentors',
    design: {
      occasion: 'thankyou',
      backgroundColor: '#f0fdf4',
      backgroundImage: 'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'thankyou',
      elements: [
        { id: 'ty1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'THANK YOU SO MUCH', fontFamily: 'font-serif', fontSize: 32, color: '#14532d', align: 'center', bold: true },
        { id: 'ty2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Your kindness, guidance, and patience mean the world. Thank you for making such a positive difference!', fontFamily: 'font-sans', fontSize: 15, color: '#166534', align: 'center' }
      ]
    }
  },

  // CHRISTMAS
  {
    id: 'xmas_family',
    title: 'Warm Holiday Wishes',
    occasion: 'christmas',
    tag: 'Holidays & Christmas',
    keywords: ['christmas', 'xmas', 'holidays', 'family', 'winter', 'festive', 'tree'],
    description: 'Cozy holiday twinkle lights backdrop',
    design: {
      occasion: 'christmas',
      backgroundColor: '#fef2f2',
      backgroundImage: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'christmas',
      elements: [
        { id: 'xm1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'MERRY CHRISTMAS', fontFamily: 'font-cinzel', fontSize: 32, color: '#fef08a', align: 'center', bold: true },
        { id: 'xm2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Wishing you and your family a season filled with warm memories, cozy laughter, and peaceful joy!', fontFamily: 'font-sans', fontSize: 15, color: '#fef2f2', align: 'center' }
      ]
    }
  },

  // WEDDING
  {
    id: 'wed_newlyweds',
    title: 'To The Happy Couple',
    occasion: 'wedding',
    tag: 'Wedding & Marriage',
    keywords: ['wedding', 'marriage', 'bride', 'groom', 'newlyweds', 'love', 'rings'],
    description: 'Romantic wedding rings & bouquet photo backdrop',
    design: {
      occasion: 'wedding',
      backgroundColor: '#fdf2f8',
      backgroundImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'wedding',
      elements: [
        { id: 'wd1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'CONGRATULATIONS', fontFamily: 'font-serif', fontSize: 30, color: '#1e293b', align: 'center', bold: true },
        { id: 'wd2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Wishing you both a lifetime filled with unconditional love, boundless laughter, and unforgettable adventures together!', fontFamily: 'font-sans', fontSize: 15, color: '#334155', align: 'center' }
      ]
    }
  },

  // GET WELL
  {
    id: 'gw_cheer',
    title: 'Warm Hugs & Speedy Recovery',
    occasion: 'getwell',
    tag: 'Get Well Soon',
    keywords: ['get well', 'recovery', 'health', 'flowers', 'comfort', 'hug', 'care'],
    description: 'Bright sunlit sunflower photography for comforting get well wishes',
    design: {
      occasion: 'getwell',
      backgroundColor: '#f0fdf4',
      backgroundImage: 'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'getwell',
      elements: [
        { id: 'gw1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'GET WELL SOON', fontFamily: 'font-serif', fontSize: 32, color: '#14532d', align: 'center', bold: true },
        { id: 'gw2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Sending you sunshine, warm thoughts, and restful wishes. Take good care of yourself and feel better soon!', fontFamily: 'font-sans', fontSize: 15, color: '#166534', align: 'center' }
      ]
    }
  },

  // BIRTHDAY BOY / KID
  {
    id: 'bday_boy',
    title: 'Awesome Birthday Boy',
    occasion: 'birthday',
    tag: 'Boy & Son Birthday',
    keywords: ['boy', 'son', 'kid', 'young man', 'little guy', 'superhero', 'birthday boy', 'birthday', 'child', 'nephew', 'grandson'],
    description: 'Vibrant party balloons and festive celebration backdrop for a special boy',
    design: {
      occasion: 'birthday',
      backgroundColor: '#eff6ff',
      backgroundImage: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'bb1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY BOY!', fontFamily: 'font-pacifico', fontSize: 32, color: '#1e3a8a', align: 'center' },
        { id: 'bb2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Hope your special day is packed with superhero fun, delicious cake, and awesome games!', fontFamily: 'font-sans', fontSize: 15, color: '#172554', align: 'center' }
      ]
    }
  },

  // BIRTHDAY GIRL / PRINCESS
  {
    id: 'bday_girl',
    title: 'Shining Birthday Girl',
    occasion: 'birthday',
    tag: 'Girl & Daughter Birthday',
    keywords: ['girl', 'daughter', 'kid', 'young lady', 'princess', 'birthday girl', 'birthday', 'child', 'niece', 'granddaughter'],
    description: 'Sweet pastel sparkles and floral frame for a darling girl',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fdf2f8',
      backgroundImage: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'bg1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY PRINCESS!', fontFamily: 'font-vibes', fontSize: 38, color: '#831843', align: 'center' },
        { id: 'bg2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Wishing you a magical day filled with sweet surprises, laughter, and magical dreams coming true!', fontFamily: 'font-sans', fontSize: 15, color: '#500724', align: 'center' }
      ]
    }
  },

  // SON
  {
    id: 'bday_son',
    title: 'To Our Beloved Son',
    occasion: 'birthday',
    tag: 'Son & Young Man',
    keywords: ['son', 'boy', 'our boy', 'dear son', 'my son', 'family', 'birthday', 'young man'],
    description: 'Inspiring mountain peak adventure photography for a wonderful son',
    design: {
      occasion: 'birthday',
      backgroundColor: '#f0f9ff',
      backgroundImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'bs1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY, SON', fontFamily: 'font-cinzel', fontSize: 30, color: '#ffffff', align: 'center', bold: true },
        { id: 'bs2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'We are so immensely proud of the thoughtful, strong, and kind person you are. Keep reaching for the stars!', fontFamily: 'font-sans', fontSize: 15, color: '#f0f9ff', align: 'center' }
      ]
    }
  },

  // DAUGHTER
  {
    id: 'bday_daughter',
    title: 'To Our Sweet Daughter',
    occasion: 'birthday',
    tag: 'Daughter & Young Lady',
    keywords: ['daughter', 'girl', 'our girl', 'sweet daughter', 'my daughter', 'family', 'birthday', 'blessing'],
    description: 'Golden meadow sunflower backdrop for a precious daughter',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fefce8',
      backgroundImage: 'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'bdg1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY, DAUGHTER', fontFamily: 'font-serif', fontSize: 30, color: '#14532d', align: 'center', bold: true },
        { id: 'bdg2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'You bring endless warmth, grace, and light into our lives. May your year ahead be as bright and beautiful as you!', fontFamily: 'font-sans', fontSize: 15, color: '#166534', align: 'center' }
      ]
    }
  },

  // BRIDE
  {
    id: 'wed_bride',
    title: 'To the Radiant Bride',
    occasion: 'wedding',
    tag: 'Bride & Bridal Shower',
    keywords: ['bride', 'bride to be', 'bridal', 'wedding', 'marriage', 'she said yes', 'white gown', 'bridal shower', 'bride-to-be'],
    description: 'Elegant white bouquet and soft light photography for the bride',
    design: {
      occasion: 'wedding',
      backgroundColor: '#ffffff',
      backgroundImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'wedding',
      elements: [
        { id: 'wbr1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'TO THE BEAUTIFUL BRIDE', fontFamily: 'font-cinzel', fontSize: 28, color: '#1e293b', align: 'center', bold: true },
        { id: 'wbr2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Wishing you a magical wedding day filled with joyful tears, endless laughter, and a love that lasts forever!', fontFamily: 'font-sans', fontSize: 15, color: '#334155', align: 'center' }
      ]
    }
  },

  // GROOM
  {
    id: 'wed_groom',
    title: 'Cheers to the Handsome Groom',
    occasion: 'wedding',
    tag: 'Groom & Marriage',
    keywords: ['groom', 'groom to be', 'wedding', 'marriage', 'gentleman', 'suit', 'handsome', 'bachelor', 'husband'],
    description: 'Sophisticated tuxedo and champagne celebration aesthetic for the groom',
    design: {
      occasion: 'wedding',
      backgroundColor: '#0f172a',
      backgroundImage: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'wedding',
      elements: [
        { id: 'wgr1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'CHEERS TO THE GROOM', fontFamily: 'font-cinzel', fontSize: 30, color: '#ffffff', align: 'center', bold: true },
        { id: 'wgr2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Congratulations on finding your forever partner! Wishing you strength, happiness, and infinite blessings as a husband.', fontFamily: 'font-sans', fontSize: 15, color: '#fef08a', align: 'center' }
      ]
    }
  },

  // GRADUATE / GRADUATION (SHINE ON, GRADUATE)
  {
    id: 'grad_success',
    title: 'Shine On, Graduate!',
    occasion: 'congratulations',
    tag: 'Graduation & Diploma',
    keywords: ['shine on, graduate', 'shine on', 'graduate', 'graduation', 'grad', 'degree', 'diploma', 'school', 'college', 'university', 'class of', 'congratulations', 'success', 'future'],
    description: 'Celebratory graduation caps thrown into a golden sunset sky with diploma blessing',
    design: {
      occasion: 'congratulations',
      backgroundColor: '#1e1b4b',
      backgroundImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'congratulations',
      elements: [
        { id: 'gr1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'SHINE ON, GRADUATE!', fontFamily: 'font-serif', fontSize: 34, color: '#ffffff', align: 'center', bold: true, textShadowColor: '#312e81', textShadowBlur: 10 },
        { id: 'gr2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Your dedication, brilliance, and hard work have paid off! Wishing you endless success on your incredible next chapter.', fontFamily: 'font-sans', fontSize: 15, color: '#fef08a', align: 'center', bold: true },
        { id: 'gr3', type: 'sticker', x: 15, y: 20, rotation: -10, zIndex: 3, src: '🎓' },
        { id: 'gr4', type: 'sticker', x: 85, y: 20, rotation: 10, zIndex: 4, src: '⭐' }
      ]
    }
  },

  // STUDIO GHIBLI ANIME ART TEMPLATE
  {
    id: 'art_ghibli_sunset',
    title: 'Studio Ghibli Sunset Meadow',
    occasion: 'birthday',
    tag: 'Anime & Ghibli Art',
    keywords: ['ghibli', 'studio ghibli', 'anime', 'anime art', 'whimsical', 'sunset', 'meadow', 'clouds', 'dreamy', 'watercolor art'],
    description: 'Whimsical anime sunset meadow background with dreamy pastel clouds',
    design: {
      occasion: 'birthday',
      backgroundColor: '#0f172a',
      backgroundImage: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'gh1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'WISHING YOU A MAGICAL DAY', fontFamily: 'font-pacifico', fontSize: 32, color: '#ffffff', align: 'center', textShadowColor: '#431407', textShadowBlur: 10 },
        { id: 'gh2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'May your life be filled with whimsical adventures, quiet peace, and golden dreams!', fontFamily: 'font-sans', fontSize: 15, color: '#fef08a', align: 'center', bold: true }
      ]
    }
  },

  // 3D ANIMATED CLIPART PARTY TEMPLATE
  {
    id: 'art_3d_party',
    title: '3D Animated Party Cake',
    occasion: 'birthday',
    tag: '3D Clipart & Animation',
    keywords: ['3d', '3d clipart', '3d animated', '3d render', 'pixar style', 'party', 'birthday cake', 'candles', 'clipart'],
    description: 'Vibrant 3D animated birthday cake and sparkles in Pixar animation style',
    design: {
      occasion: 'birthday',
      backgroundColor: '#3b82f6',
      backgroundImage: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'td1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'TIME TO CELEBRATE!', fontFamily: 'font-josefin', fontSize: 34, color: '#ffffff', align: 'center', bold: true, textShadowColor: '#1e3a8a', textShadowBlur: 10 },
        { id: 'td2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Blow out the candles, make a big wish, and enjoy the sweetest birthday ever!', fontFamily: 'font-sans', fontSize: 15, color: '#fef08a', align: 'center', bold: true }
      ]
    }
  },

  // PENCIL SKETCH ART TEMPLATE
  {
    id: 'art_pencil_rose',
    title: 'Hand Drawn Pencil Rose Sketch',
    occasion: 'thankyou',
    tag: 'Pencil Art & Sketches',
    keywords: ['pencil art', 'pencil sketch', 'pencil', 'sketch', 'hand drawn', 'rose', 'floral art', 'monochrome', 'drawing'],
    description: 'Monochrome hand-drawn pencil rose sketch framing minimalist elegance',
    design: {
      occasion: 'thankyou',
      backgroundColor: '#f8fafc',
      backgroundImage: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'thankyou',
      elements: [
        { id: 'ps1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'WITH SINCERE GRATITUDE', fontFamily: 'font-serif', fontSize: 32, color: '#0f172a', align: 'center', bold: true },
        { id: 'ps2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Like a timeless drawing, your kindness leaves a lasting impression that will never fade.', fontFamily: 'font-sans', fontSize: 15, color: '#334155', align: 'center' }
      ]
    }
  },

  // SISTER
  {
    id: 'bday_sister',
    title: 'To My Amazing Sister',
    occasion: 'birthday',
    tag: 'Sister & Family',
    keywords: ['sister', 'sis', 'best sister', 'sibling', 'family', 'birthday', 'sisterhood'],
    description: 'Pastel spring blossom backdrop celebrating sisterly bonds',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fdf2f8',
      backgroundImage: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'sis1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY, SIS!', fontFamily: 'font-vibes', fontSize: 38, color: '#be123c', align: 'center' },
        { id: 'sis2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'To my built-in best friend, secret keeper, and sister. Thank you for making life sweeter and brighter every single day!', fontFamily: 'font-sans', fontSize: 15, color: '#881337', align: 'center' }
      ]
    }
  },

  // BROTHER
  {
    id: 'bday_brother',
    title: 'Cheers to My Brother',
    occasion: 'birthday',
    tag: 'Brother & Sibling',
    keywords: ['brother', 'bro', 'best brother', 'sibling', 'family', 'birthday', 'buddy'],
    description: 'Vibrant urban festival lights backdrop for an awesome brother',
    design: {
      occasion: 'birthday',
      backgroundColor: '#18181b',
      backgroundImage: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'birthday',
      elements: [
        { id: 'bro1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY BIRTHDAY, BRO!', fontFamily: 'font-josefin', fontSize: 30, color: '#ffffff', align: 'center', bold: true },
        { id: 'bro2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Wishing the best brother ever a year packed with epic adventures, great laughs, and unforgettable wins!', fontFamily: 'font-sans', fontSize: 15, color: '#fef08a', align: 'center' }
      ]
    }
  },

  // BABY / NEWBORN
  {
    id: 'baby_welcome',
    title: 'Welcome, Little One',
    occasion: 'congratulations',
    tag: 'Newborn & Baby Shower',
    keywords: ['baby', 'newborn', 'infant', 'welcome baby', 'little one', 'baby shower', 'blessing', 'parents'],
    description: 'Dreamy soft cloud pastel backdrop welcoming a new baby into the world',
    design: {
      occasion: 'congratulations',
      backgroundColor: '#f0f9ff',
      backgroundImage: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'congratulations',
      elements: [
        { id: 'bbg1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'WELCOME LITTLE ONE!', fontFamily: 'font-serif', fontSize: 30, color: '#0369a1', align: 'center', bold: true },
        { id: 'bbg2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Congratulations on your precious new arrival! May your home be filled with sweet cuddles, soft laughter, and boundless joy.', fontFamily: 'font-sans', fontSize: 15, color: '#0c4a6e', align: 'center' }
      ]
    }
  },

  // BOSS / CO-WORKER
  {
    id: 'ty_coworker',
    title: 'To an Inspiring Colleague & Boss',
    occasion: 'thankyou',
    tag: 'Co-worker & Boss',
    keywords: ['boss', 'coworker', 'co-worker', 'colleague', 'manager', 'team', 'work', 'office', 'thank you', 'appreciation'],
    description: 'Sleek architectural marble and golden light aesthetic for work colleagues and bosses',
    design: {
      occasion: 'thankyou',
      backgroundColor: '#fafafa',
      backgroundImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'thankyou',
      elements: [
        { id: 'cw1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'WITH SINCERE APPRECIATION', fontFamily: 'font-cinzel', fontSize: 26, color: '#18181b', align: 'center', bold: true },
        { id: 'cw2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Thank you for your outstanding leadership, teamwork, and support. It is a true privilege working alongside you!', fontFamily: 'font-sans', fontSize: 15, color: '#27272a', align: 'center' }
      ]
    }
  },

  // RETIREMENT / MILESTONE
  {
    id: 'retire_milestone',
    title: 'Happy Retirement Milestone',
    occasion: 'congratulations',
    tag: 'Retirement & Golden Years',
    keywords: ['retirement', 'retiree', 'milestone', 'golden years', 'career', 'congratulations', 'peace', 'freedom'],
    description: 'Serene sunset ocean view commemorating a lifetime of dedication and golden years',
    design: {
      occasion: 'congratulations',
      backgroundColor: '#0f172a',
      backgroundImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'congratulations',
      elements: [
        { id: 'rt1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'HAPPY RETIREMENT!', fontFamily: 'font-serif', fontSize: 32, color: '#ffffff', align: 'center', bold: true },
        { id: 'rt2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'Congratulations on a stellar career! Wishing you endless relaxing days, joyous hobbies, and well-deserved adventures.', fontFamily: 'font-sans', fontSize: 15, color: '#fef08a', align: 'center' }
      ]
    }
  },
  {
    id: 'mothers-day-blooms',
    title: "Happy Mother's Day",
    occasion: 'mothersday',
    tag: "Mother's Day",
    description: "Floral watercolor design with loving wishes for Mom.",
    keywords: ['mothers day', 'mom', 'mother', 'flower', 'free e wish', 'free e card generator'],
    design: {
      occasion: 'mothersday',
      backgroundColor: '#fff5f5',
      backgroundImage: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'acoustic',
      elements: [
        { id: 'md1', type: 'text', x: 50, y: 30, rotation: 0, zIndex: 1, text: "Happy Mother's Day!", fontFamily: 'font-vibes', fontSize: 42, color: '#881337', align: 'center', bold: true },
        { id: 'md2', type: 'text', x: 50, y: 68, rotation: 0, zIndex: 2, text: "Thank you for your endless love, patience, and warmth. You mean the world to me!", fontFamily: 'font-serif', fontSize: 16, color: '#4c0519', align: 'center' },
        { id: 'md3', type: 'sticker', x: 50, y: 15, rotation: 0, zIndex: 3, src: '🌸' }
      ]
    }
  },

  // NATURAL LOOKING TEMPLATE 1: SUNFLOWERS & NATURE JOY (GET WELL / THINKING OF YOU / FRIENDSHIP)
  {
    id: 'nat_sunflower_field',
    title: 'Sunlit Meadow & Golden Sunflowers',
    occasion: 'getwell',
    tag: 'Nature & Sunshine',
    keywords: ['sunflower', 'field', 'nature', 'meadow', 'sunshine', 'golden hour', 'natural', 'warm', 'get well', 'thinking of you', 'friendship', 'cheer', 'bright'],
    description: 'Natural sunlit sunflower meadow photography framed with gentle encouraging wishes',
    design: {
      occasion: 'getwell',
      backgroundColor: '#fefce8',
      backgroundImage: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'acoustic',
      elements: [
        { id: 'nsf1', type: 'text', x: 50, y: 28, rotation: 0, zIndex: 1, text: 'SENDING YOU SUNSHINE', fontFamily: 'font-serif', fontSize: 32, color: '#78350f', align: 'center', bold: true },
        { id: 'nsf2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'May your day be as bright, warm, and uplifting as a meadow in full bloom.', fontFamily: 'font-sans', fontSize: 15, color: '#451a03', align: 'center' }
      ]
    }
  },

  // NATURAL LOOKING TEMPLATE 2: CHERRY BLOSSOMS & SPRINGTIME (BIRTHDAY / MOTHERS DAY)
  {
    id: 'nat_cherry_blossom',
    title: 'Springtime Cherry Blossom',
    occasion: 'birthday',
    tag: 'Spring Floral Nature',
    keywords: ['cherry blossom', 'sakura', 'spring', 'flowers', 'pink', 'soft', 'nature', 'floral', 'natural', 'peaceful', 'japan', 'calm'],
    description: 'Soft pink sakura blossom branches basking in natural morning light',
    design: {
      occasion: 'birthday',
      backgroundColor: '#fff1f2',
      backgroundImage: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'peaceful',
      elements: [
        { id: 'ncb1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'Wishing You Joy & Renewal', fontFamily: 'font-vibes', fontSize: 38, color: '#881337', align: 'center' },
        { id: 'ncb2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'May this new season of your life bring gentle blooms, laughter, and serene happiness.', fontFamily: 'font-sans', fontSize: 15, color: '#4c0519', align: 'center' }
      ]
    }
  },

  // NATURAL LOOKING TEMPLATE 3: MOUNTAIN ALPS & ADVENTURE (CONGRATULATIONS / MILESTONE)
  {
    id: 'nat_mountain_adventure',
    title: 'Serene Alpine Horizon',
    occasion: 'congratulations',
    tag: 'Mountain & Adventure',
    keywords: ['mountain', 'alpine', 'peak', 'hiking', 'adventure', 'nature', 'landscape', 'horizon', 'sky', 'freedom', 'achievement', 'success', 'outdoors'],
    description: 'Majestic sunlit mountain peaks above misty valleys for heroic milestones',
    design: {
      occasion: 'congratulations',
      backgroundColor: '#f0f9ff',
      backgroundImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'congratulations',
      elements: [
        { id: 'nma1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'NO MOUNTAIN TOO HIGH', fontFamily: 'font-cinzel', fontSize: 30, color: '#ffffff', align: 'center', bold: true },
        { id: 'nma2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'So proud of your incredible dedication and perseverance. Keep climbing higher and inspiring us all!', fontFamily: 'font-sans', fontSize: 15, color: '#f0f9ff', align: 'center' }
      ]
    }
  },

  // NATURAL LOOKING TEMPLATE 4: COZY COFFEE & BOOK (THANK YOU / FRIENDS / APPRECIATION)
  {
    id: 'nat_cozy_coffee',
    title: 'Cozy Coffee & Gratitude',
    occasion: 'thankyou',
    tag: 'Cozy Life & Coffee',
    keywords: ['coffee', 'latte', 'cozy', 'warmth', 'autumn', 'rustic', 'book', 'wood', 'natural', 'home', 'friends', 'thanks', 'gratitude'],
    description: 'Warm steaming coffee mug on rustic wooden table with soft morning lighting',
    design: {
      occasion: 'thankyou',
      backgroundColor: '#fef3c7',
      backgroundImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'thankyou',
      elements: [
        { id: 'ncc1', type: 'text', x: 50, y: 26, rotation: 0, zIndex: 1, text: 'WARM THANKS TO YOU', fontFamily: 'font-serif', fontSize: 32, color: '#451a03', align: 'center', bold: true },
        { id: 'ncc2', type: 'text', x: 50, y: 70, rotation: 0, zIndex: 2, text: 'For your comforting presence, warm heart, and quiet support. Truly grateful for you!', fontFamily: 'font-sans', fontSize: 15, color: '#78350f', align: 'center' }
      ]
    }
  },

  // NATURAL LOOKING TEMPLATE 5: OCEAN WAVE & TROPICAL SUNSET (ANNIVERSARY / BIRTHDAY / ROMANCE)
  {
    id: 'nat_ocean_sunset',
    title: 'Ocean Sunset Horizon',
    occasion: 'anniversary',
    tag: 'Coastal & Ocean Nature',
    keywords: ['ocean', 'sea', 'beach', 'sunset', 'waves', 'water', 'coastal', 'nature', 'peaceful', 'calm', 'romantic', 'golden hour'],
    description: 'Breathtaking golden ocean horizon with gentle incoming surf waves',
    design: {
      occasion: 'anniversary',
      backgroundColor: '#0f172a',
      backgroundImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'anniversary',
      elements: [
        { id: 'nos1', type: 'text', x: 50, y: 28, rotation: 0, zIndex: 1, text: 'Forever & Always', fontFamily: 'font-vibes', fontSize: 44, color: '#ffffff', align: 'center' },
        { id: 'nos2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Like the constant ocean tide, my love for you grows deeper with every passing day.', fontFamily: 'font-sans', fontSize: 15, color: '#f8fafc', align: 'center' }
      ]
    }
  },

  // NATURAL LOOKING TEMPLATE 6: PINE FOREST & MIST (GET WELL / PEACE / THINKING OF YOU)
  {
    id: 'nat_pine_forest',
    title: 'Misty Pine Forest Serenity',
    occasion: 'getwell',
    tag: 'Forest & Woodland',
    keywords: ['forest', 'pine trees', 'mist', 'woods', 'evergreen', 'nature', 'green', 'peaceful', 'quiet', 'calm', 'rest', 'healing', 'wilderness'],
    description: 'Tranquil misty evergreen forest path filled with fresh mountain air',
    design: {
      occasion: 'getwell',
      backgroundColor: '#f0fdf4',
      backgroundImage: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
      aspectRatio: 'landscape',
      musicTrack: 'peaceful',
      elements: [
        { id: 'npf1', type: 'text', x: 50, y: 28, rotation: 0, zIndex: 1, text: 'PEACE & RESTFUL HEALING', fontFamily: 'font-serif', fontSize: 30, color: '#064e3b', align: 'center', bold: true },
        { id: 'npf2', type: 'text', x: 50, y: 72, rotation: 0, zIndex: 2, text: 'Take all the quiet time you need to rest, recharge, and heal. Thinking of you fondly.', fontFamily: 'font-sans', fontSize: 15, color: '#047857', align: 'center' }
      ]
    }
  }
];

export const TEMPLATES_PRESETS: Record<string, CardDesign[]> = {
  birthday: QUICK_BUILD_TEMPLATES.filter(t => t.occasion === 'birthday').map(t => ({ ...t.design, aspectRatio: 'portrait' as const })),
  mothersday: QUICK_BUILD_TEMPLATES.filter(t => t.occasion === 'mothersday').map(t => ({ ...t.design, aspectRatio: 'portrait' as const })),
  anniversary: QUICK_BUILD_TEMPLATES.filter(t => t.occasion === 'anniversary').map(t => ({ ...t.design, aspectRatio: 'portrait' as const })),
  thankyou: QUICK_BUILD_TEMPLATES.filter(t => t.occasion === 'thankyou').map(t => ({ ...t.design, aspectRatio: 'portrait' as const })),
  christmas: QUICK_BUILD_TEMPLATES.filter(t => t.occasion === 'christmas').map(t => ({ ...t.design, aspectRatio: 'portrait' as const })),
  wedding: QUICK_BUILD_TEMPLATES.filter(t => t.occasion === 'wedding').map(t => ({ ...t.design, aspectRatio: 'portrait' as const })),
  getwell: QUICK_BUILD_TEMPLATES.filter(t => t.occasion === 'getwell').map(t => ({ ...t.design, aspectRatio: 'portrait' as const })),
  congratulations: QUICK_BUILD_TEMPLATES.filter(t => t.occasion === 'congratulations').map(t => ({ ...t.design, aspectRatio: 'portrait' as const }))
};
