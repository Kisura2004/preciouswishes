import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Mail, ShieldCheck } from 'lucide-react';
import { CatHeartLogo } from './CatHeartLogo';
import { useSiteConfig } from '../context/SiteConfigContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { siteConfig } = useSiteConfig();
  const siteName = siteConfig?.branding?.siteName || 'PreciousWishes';

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Create Card', path: '/create' },
    { label: 'Templates', path: '/templates' },
    { label: 'Gallery', path: '/gallery' },
    { label: 'Blog', path: '/blog' },
    { label: 'About', path: '/#about' },
    { label: 'Feedback', path: '/#feedback' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200/80 bg-stone-50/90 backdrop-blur-md select-none">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* LOGO & DYNAMIC SITE NAME */}
        <Link to="/" className="flex items-center gap-3 group">
          <CatHeartLogo size={42} />
          <span className="text-2xl font-serif tracking-tight text-stone-900 leading-none font-semibold">
            {siteName.includes('Wishes') ? (
              <>
                {siteName.replace('Wishes', '')}
                <span className="font-light italic text-amber-600">Wishes</span>
              </>
            ) : (
              siteName
            )}
          </span>
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-1 bg-stone-200/50 p-1 rounded-full border border-stone-200/60">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-all duration-150 cursor-pointer ${
                isActive(item.path)
                  ? 'bg-stone-900 text-stone-50 shadow-xs font-semibold'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* CTA BUTTONS */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-300/80 bg-stone-100/80 px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-200 hover:text-stone-900 transition-all cursor-pointer"
            title="Admin Dashboard"
          >
            <ShieldCheck size={13} className="text-amber-600" />
            <span>Admin</span>
          </Link>

          <Link
            to="/create"
            className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2 text-xs font-semibold text-stone-50 hover:bg-stone-800 transition-all duration-150 cursor-pointer shadow-xs active:scale-95 border border-stone-800"
          >
            <Mail size={13} className="text-amber-400" />
            <span>Design a Card</span>
          </Link>
        </div>

        {/* MOBILE TRIGGER */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-xl border border-stone-200 bg-white p-2 text-stone-700 hover:text-stone-900 hover:border-stone-300 transition md:hidden cursor-pointer active:scale-95"
          aria-label="Toggle Navigation Menu"
        >
          {isOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* MOBILE DRAWER */}
      {isOpen && (
        <div className="md:hidden border-t border-stone-200 bg-stone-50 px-4 py-4 space-y-2 animate-fadeIn shadow-lg">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={`block rounded-xl px-4 py-2.5 text-xs font-medium tracking-wide transition ${
                isActive(item.path)
                  ? 'bg-stone-900 text-white font-bold'
                  : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-stone-200">
            <Link
              to="/create"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 py-3 text-xs font-bold text-white shadow-md hover:bg-stone-800 transition active:scale-98"
            >
              <Mail size={14} className="text-amber-400" />
              <span>Design a Card Now</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
