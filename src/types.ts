export interface UserPhoto {
  id: string;
  title: string;
  url: string;
  aspectRatio: number;
  uploadedAt: number;
}

export type CardOccasion =
  | 'birthday'
  | 'mothersday'
  | 'christmas'
  | 'wedding'
  | 'goodluck'
  | 'congratulations'
  | 'getwell'
  | 'anniversary'
  | 'thankyou'
  | 'graduation'
  | 'apology'
  | 'custom';

export interface CardElement {
  id: string;
  type: 'text' | 'image' | 'sticker';
  x: number; // percentage from left (0 to 100) to keep it responsive
  y: number; // percentage from top (0 to 100)
  width?: number; // relative element size or pixels
  height?: number;
  rotation: number; // rotation in degrees
  zIndex: number;
  
  // Text specific properties
  text?: string;
  fontFamily?: string;
  fontSize?: number; // in pixels
  color?: string;
  align?: 'left' | 'center' | 'right';
  bold?: boolean;
  italic?: boolean;

  // Text Effects
  textBorderColor?: string;
  textBorderWidth?: number; // width in pixels
  textShadowColor?: string;
  textShadowBlur?: number; // blur radius in pixels
  textShadowOffsetX?: number;
  textShadowOffsetY?: number;
  textGlowColor?: string;
  textGlowRadius?: number; // glow radius in pixels
  textGradient?: string; // CSS gradient string e.g. 'linear-gradient(45deg, #f43f5e, #fbbf24)'
  
  // Image / Sticker specific properties
  name?: string;
  src?: string; // base64 payload or emoji icon string
  aspectRatio?: string | number;
  borderRadius?: number; // in pixels/percentage for uploaded images
  objectFit?: 'cover' | 'contain';
}

export interface CardDesign {
  occasion: CardOccasion;
  aspectRatio?: 'landscape' | 'portrait' | 'square';
  backgroundColor: string;
  backgroundGradient?: string;
  backgroundPattern?: string; // e.g., 'none', 'dots', 'stripes', 'stars', 'hearts'
  backgroundImage?: string; // custom base64 or pre-defined url
  backgroundImageOpacity?: number; // 0 to 100
  backgroundImageBlur?: number; // blur in px (0 to 20)
  backgroundImageBrightness?: number; // percentage (50 to 150)
  backgroundImageContrast?: number; // percentage (50 to 150)
  backgroundImageFit?: 'cover' | 'contain' | 'tile'; // background fit mode
  borderStyle?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  borderMargin?: number;
  elements: CardElement[];

  // COVER DESIGN PROPERTIES
  coverTitle?: string;
  coverSubtitle?: string;
  coverColor?: string;
  coverGradient?: string;
  coverPattern?: string;
  coverImage?: string; // Base64 or uploaded URL
  coverImageFull?: boolean; // Toggle full size stretch background cover
  coverEmoji?: string; // Custom emoji icon string or 'none'
  coverStampImage?: string; // Custom small uploaded image/sticker for cover stamp

  // soundtrack configuration
  musicTrack?: string; // 'none' | 'birthday' | 'christmas' | 'wedding' | 'anniversary' | 'congratulations' | 'getwell' | 'goodluck' | 'thankyou' | 'graduation' | 'custom'
  musicInstrument?: 'celeste' | 'chime' | 'ambient' | 'arcade';
  customAudioUrl?: string; // Object URL for user-uploaded audio
  customAudioBase64?: string; // Base64 encoded custom audio file for recipient sharing
  customAudioName?: string; // Display name of custom uploaded audio track
}

export interface ScheduledCard {
  id: string;
  recipientEmail: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  scheduledTime: string; // ISO String
  cardDataUrl: string; // base64 card thumbnail or export
  cardDesign: CardDesign;
  status: 'pending' | 'sent';
  createdAt: string;
}
