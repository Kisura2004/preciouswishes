import React, { useRef, useState } from 'react';

interface Interactive3DTiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTiltDeg?: number;
  enableGlare?: boolean;
  onClick?: () => void;
}

export default function Interactive3DTiltCard({
  children,
  className = '',
  maxTiltDeg = 14,
  enableGlare = true,
  onClick
}: Interactive3DTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Calculate normalized coordinates (-1 to 1)
    const normX = (mouseX / width) * 2 - 1;
    const normY = (mouseY / height) * 2 - 1;

    // Calculate rotation angles
    const rotateX = -normY * maxTiltDeg;
    const rotateY = normX * maxTiltDeg;

    setTilt({ x: rotateX, y: rotateY });

    if (enableGlare) {
      setGlare({
        x: (mouseX / width) * 100,
        y: (mouseY / height) * 100,
        opacity: 0.35
      });
    }
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
    setGlare(prev => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative group perspective-1000 transition-transform duration-200 ease-out cursor-pointer select-none ${className}`}
      style={{
        perspective: '1000px'
      }}
    >
      <div
        className="w-full h-full rounded-2xl transition-transform duration-200 ease-out transform-gpu preserve-3d shadow-md group-hover:shadow-2xl"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(${isHovered ? 1.02 : 1}, ${isHovered ? 1.02 : 1}, 1)`,
          transformStyle: 'preserve-3d'
        }}
      >
        {children}

        {/* 3D Specular Light Glare Layer */}
        {enableGlare && (
          <div
            className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300 z-30"
            style={{
              background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 75%)`,
              opacity: glare.opacity
            }}
          />
        )}
      </div>
    </div>
  );
}
