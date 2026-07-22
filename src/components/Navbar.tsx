import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, Menu, X, Mail, Heart } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Create Card', path: '/create' },
    { label: 'Templates', path: '/templates' },
    { label: 'Blog', path: '/blog' },
    { label: 'Pricing', path: '/pricing' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200 bg-white/85 backdrop-blur-md select-none font-sans">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-stone-950 text-white shadow-md transition-transform group-hover:scale-105 duration-200">
            <Heart size={18} className="text-yellow-400 fill-yellow-400" />
          </div>
          <div>
            <span className="text-base font-extralight tracking-tight text-stone-900 block leading-tight font-serif py-1">
              Precious<span className="font-semibold text-stone-950">Wishes</span>
            </span>
          </div>
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-all duration-150 cursor-pointer ${
                isActive(item.path)
                  ? 'bg-stone-950 text-white shadow-xs font-semibold'
                  : 'text-stone-500 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* CTA BUTTON */}
        <div className="hidden md:flex items-center">
          <Link
            to="/create"
            className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 px-5 py-2 text-xs font-semibold text-white hover:bg-stone-900 transition-all duration-150 cursor-pointer shadow-xs active:scale-95"
          >
            <Mail size={13} className="text-amber-300" />
            <span>Design a Card</span>
          </Link>
        </div>

        {/* MOBILE TRIGGER */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-xl border border-stone-200 bg-white p-2 text-stone-600 hover:text-stone-900 hover:border-stone-300 transition md:hidden cursor-pointer active:scale-95"
          aria-label="Toggle Navigation Menu"
        >
          {isOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* MOBILE DRAWER */}
      {isOpen && (
        <div className="md:hidden border-t border-stone-100 bg-white px-4 py-4 space-y-2 animate-fadeIn shadow-lg">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={`block rounded-xl px-4 py-2.5 text-xs font-medium tracking-wide transition ${
                isActive(item.path)
                  ? 'bg-stone-900 text-white font-bold'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-950'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-stone-100">
            <Link
              to="/create"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-950 py-3 text-xs font-bold text-white shadow-md hover:bg-stone-900 transition active:scale-98"
            >
              <Mail size={14} className="text-amber-300" />
              <span>Design a Card Now</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
