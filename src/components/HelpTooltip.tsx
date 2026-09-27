import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, X, Sparkles } from 'lucide-react';

interface HelpTooltipProps {
  text: string;
  title?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
  size?: number;
  highlight?: boolean;
}

export function HelpTooltip({
  text,
  title = 'What is this?',
  position = 'top',
  className = '',
  size = 14,
  highlight = false
}: HelpTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click (especially on touch screens)
  useEffect(() => {
    function handleClickOutside(e: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  const getPositionClasses = () => {
    switch (position) {
      case 'bottom':
        return 'top-full mt-2 left-1/2 -translate-x-1/2';
      case 'left':
        return 'right-full mr-2 top-1/2 -translate-y-1/2';
      case 'right':
        return 'left-full ml-2 top-1/2 -translate-y-1/2';
      case 'top':
      default:
        return 'bottom-full mb-2 left-1/2 -translate-x-1/2';
    }
  };

  return (
    <div 
      ref={containerRef} 
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className={`inline-flex items-center justify-center rounded-full p-0.5 transition cursor-pointer ${
          highlight 
            ? 'text-amber-600 bg-amber-100 hover:bg-amber-200' 
            : 'text-stone-400 hover:text-stone-700 hover:bg-stone-200/60'
        }`}
        aria-label={`Help: ${title}`}
        title={`${title}: ${text}`}
      >
        <HelpCircle size={size} className="stroke-[2.2]" />
      </button>

      {isOpen && (
        <div
          role="tooltip"
          className={`absolute z-50 w-56 sm:w-64 p-3 bg-stone-900 text-white rounded-xl shadow-xl border border-stone-700/80 text-left pointer-events-auto animate-fadeIn ${getPositionClasses()}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-1 mb-1">
            <span className="text-[11px] font-bold text-amber-300 font-serif tracking-wide flex items-center gap-1.5">
              <Sparkles size={11} className="text-amber-400 shrink-0" />
              <span>{title}</span>
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-stone-400 hover:text-white p-0.5 sm:hidden"
              aria-label="Close tooltip"
            >
              <X size={12} />
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-stone-200 font-normal">
            {text}
          </p>
        </div>
      )}
    </div>
  );
}

export default HelpTooltip;
