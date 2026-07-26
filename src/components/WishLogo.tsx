import React from 'react';
import { useSiteConfig } from '../context/SiteConfigContext';

interface WishLogoProps {
  size?: number;
  className?: string;
}

export const WishLogo: React.FC<WishLogoProps> = ({
  size = 40,
  className = '',
}) => {
  const { siteConfig } = useSiteConfig();
  const customLogo = siteConfig?.branding?.logoSvg;

  // Calculate responsive height based on 4:3 aspect ratio (120x90)
  const height = Math.round((size * 3) / 4);

  // If admin has set a custom SVG string or image URL/Data URL
  if (customLogo && customLogo.trim().length > 0) {
    if (customLogo.trim().startsWith('<svg')) {
      return (
        <div
          style={{ width: size, height }}
          className={`inline-block shrink-0 transition-transform duration-300 hover:scale-105 flex items-center justify-center ${className}`}
          dangerouslySetInnerHTML={{ __html: customLogo }}
        />
      );
    } else {
      return (
        <img
          src={customLogo}
          alt="Site Logo"
          style={{ width: size, height, objectFit: 'contain' }}
          className={`inline-block shrink-0 transition-transform duration-300 hover:scale-105 ${className}`}
        />
      );
    }
  }

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 120 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block shrink-0 transition-transform duration-300 hover:scale-105 ${className}`}
    >
      <defs>
        {/* Outer Metallic Gold Gradient for Seal Rim */}
        <linearGradient id="goldRimGrad" x1="36" y1="20" x2="84" y2="65" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff1a8" />
          <stop offset="25%" stopColor="#eab308" />
          <stop offset="50%" stopColor="#ca8a04" />
          <stop offset="75%" stopColor="#a16207" />
          <stop offset="100%" stopColor="#713f12" />
        </linearGradient>

        {/* Inner Metallic Gold Gradient for Heart Face */}
        <linearGradient id="goldFaceGrad" x1="42" y1="26" x2="78" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="35%" stopColor="#facc15" />
          <stop offset="70%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#854d0e" />
        </linearGradient>

        {/* Top Highlight Gradient */}
        <linearGradient id="goldHighlight" x1="60" y1="22" x2="60" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </linearGradient>

        {/* Dark Obsidian Envelope Texture Gradient */}
        <linearGradient id="envelopeGrad" x1="0" y1="0" x2="120" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#222328" />
          <stop offset="50%" stopColor="#151619" />
          <stop offset="100%" stopColor="#0a0a0c" />
        </linearGradient>

        {/* Flap Shadow Gradient */}
        <linearGradient id="topFlapShadow" x1="60" y1="0" x2="60" y2="45" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2c2d33" />
          <stop offset="90%" stopColor="#121316" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.5" />
        </linearGradient>

        {/* Seal Drop Shadow Filter */}
        <filter id="sealShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#000000" floodOpacity="0.65" />
          <feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#000000" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* Main Outer Envelope Body */}
      <rect
        x="2"
        y="2"
        width="116"
        height="86"
        rx="5"
        fill="url(#envelopeGrad)"
        stroke="#27272a"
        strokeWidth="1.2"
      />

      {/* Left Envelope Flap */}
      <path
        d="M 2 2 L 60 45 L 2 88 Z"
        fill="#121316"
        stroke="#090a0c"
        strokeWidth="0.8"
      />

      {/* Right Envelope Flap */}
      <path
        d="M 118 2 L 60 45 L 118 88 Z"
        fill="#141518"
        stroke="#090a0c"
        strokeWidth="0.8"
      />

      {/* Bottom Envelope Flap */}
      <path
        d="M 2 88 L 60 45 L 118 88 Z"
        fill="#18191d"
        stroke="#23242a"
        strokeWidth="0.8"
      />

      {/* Top Envelope Flap */}
      <path
        d="M 2 2 L 60 45 L 118 2 Z"
        fill="url(#topFlapShadow)"
        stroke="#33343c"
        strokeWidth="1"
      />

      {/* Outer Envelope Edge Bevel Frame Line */}
      <rect
        x="2"
        y="2"
        width="116"
        height="86"
        rx="5"
        fill="none"
        stroke="#3f3f46"
        strokeWidth="0.75"
        opacity="0.6"
      />

      {/* CENTRAL EMBOSSED GOLDEN HEART WAX SEAL */}
      <g filter="url(#sealShadow)">
        {/* Outer Golden Heart Rim Base */}
        <path
          d="M 60 62 
             C 41 48, 34 39, 34 33 
             C 34 27, 39.5 23, 47.5 23 
             C 53 23, 57 26.5, 60 30 
             C 63 26.5, 67 23, 72.5 23 
             C 80.5 23, 86 27, 86 33 
             C 86 39, 79 48, 60 62 Z"
          fill="url(#goldRimGrad)"
          stroke="#451a03"
          strokeWidth="0.8"
        />

        {/* Inner Beveled Groove Rim */}
        <path
          d="M 60 58.5 
             C 43 46, 37 38, 37 33 
             C 37 28.5, 41.5 25, 48 25 
             C 53 25, 56.8 28, 60 31.2 
             C 63.2 28, 67 25, 72 25 
             C 78.5 25, 83 28.5, 83 33 
             C 83 38, 77 46, 60 58.5 Z"
          fill="#78350f"
          opacity="0.8"
        />

        {/* Raised Inner Heart Surface */}
        <path
          d="M 60 56 
             C 44.5 44.5, 39.5 37.2, 39.5 33 
             C 39.5 29.2, 43 26.2, 48.5 26.2 
             C 53 26.2, 56.5 28.8, 60 31.8 
             C 63.5 28.8, 67 26.2, 71.5 26.2 
             C 77 26.2, 80.5 29.2, 80.5 33 
             C 80.5 37.2, 75.5 44.5, 60 56 Z"
          fill="url(#goldFaceGrad)"
        />

        {/* Top Metallic Specular Highlight */}
        <path
          d="M 60 32 
             C 56.5 29, 53 26.8, 48.5 26.8 
             C 44 26.8, 41 29.2, 41 32 
             C 41 33.5, 42 35.5, 44 38 
             C 42 35, 42.5 31, 46 28.5 
             C 49 26.5, 54 28, 60 32 
             C 66 28, 71 26.5, 74 28.5 
             C 77.5 31, 78 35, 76 38 
             C 78 35.5, 79 33.5, 79 32 
             C 79 29.2, 76 26.8, 71.5 26.8 
             C 67 26.8, 63.5 29, 60 32 Z"
          fill="url(#goldHighlight)"
        />
      </g>
    </svg>
  );
};

export default WishLogo;



