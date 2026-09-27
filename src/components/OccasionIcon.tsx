import React from 'react';
import {
  Cake,
  Heart,
  Smile,
  PartyPopper,
  Sparkles,
  Gift,
  GraduationCap,
  HeartHandshake,
  Feather,
  Palette,
  Flower2,
  TreePine,
  ShieldCheck,
  Star,
  Compass
} from 'lucide-react';

interface OccasionIconProps {
  id: string;
  className?: string;
  size?: number;
}

export function OccasionIcon({ id, className = '', size = 18 }: OccasionIconProps) {
  const norm = id.toLowerCase();

  switch (norm) {
    case 'birthday':
      return <Cake size={size} className={className} />;
    case 'mothersday':
      return <Flower2 size={size} className={className} />;
    case 'anniversary':
      return <Heart size={size} className={className} />;
    case 'thankyou':
      return <HeartHandshake size={size} className={className} />;
    case 'christmas':
      return <TreePine size={size} className={className} />;
    case 'wedding':
      return <Gift size={size} className={className} />;
    case 'getwell':
      return <Smile size={size} className={className} />;
    case 'congratulations':
      return <PartyPopper size={size} className={className} />;
    case 'goodluck':
      return <Star size={size} className={className} />;
    case 'graduation':
      return <GraduationCap size={size} className={className} />;
    case 'apology':
      return <Feather size={size} className={className} />;
    case 'custom':
    default:
      return <Palette size={size} className={className} />;
  }
}
