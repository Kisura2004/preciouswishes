import React from 'react';
import WishLogo from './WishLogo';

interface CatHeartLogoProps {
  size?: number;
  className?: string;
  heartColor?: string;
  lineColor?: string;
}

export const CatHeartLogo: React.FC<CatHeartLogoProps> = ({
  size = 40,
  className = '',
}) => {
  return <WishLogo size={size} className={className} />;
};

export default CatHeartLogo;

