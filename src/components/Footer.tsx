import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Heart, ShieldCheck } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { CatHeartLogo } from './CatHeartLogo';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { siteConfig } = useSiteConfig();
  const siteName = siteConfig?.branding?.siteName || 'PreciousWishes';

  const linksGroup1 = [
    { label: 'About Us', path: '/#about' },
    { label: 'Contact Support', path: '/#contact' },
    { label: 'Share Feedback', path: '/#feedback' },
    { label: 'Frequently Asked Questions', path: '/#faq' },
    { label: 'Curated E-Card Gallery', path: '/gallery' },
  ];

  const linksGroup2 = [
    { label: 'Privacy Policy', path: '/privacy-policy' },
    { label: 'Terms of Service', path: '/terms-of-service' },
    { label: 'Greeting Card Blog', path: '/blog' },
    { label: 'All Occasions', path: '/templates' },
    { label: 'Admin Dashboard', path: '/admin' },
  ];

  return (
    <footer className="border-t border-stone-200 bg-stone-50 py-12 sm:py-16 text-stone-600 font-sans">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          
          {/* Brand Col */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <CatHeartLogo size={32} />
              <span className="text-base font-serif font-bold text-stone-900 block leading-tight">
                {siteName}
              </span>
            </Link>
            <p className="text-xs text-stone-500 font-light leading-relaxed max-w-xs">
              Digital greeting cards, custom ambient melodies, and beautiful folding experiences to send heartfelt thoughts instantly.
            </p>
            <div className="flex items-center gap-1.5 text-[10px] text-emerald-800 bg-emerald-50/80 border border-emerald-200/60 rounded-lg px-2.5 py-1.5 max-w-xs">
              <ShieldCheck size={13} className="shrink-0 text-emerald-600" />
              <span>Safe Browsing Verified: Zero software downloads or credential collection.</span>
            </div>
          </div>

          {/* Quick Links Column 1 */}
          <div className="space-y-3">
            <h4 className="text-[10px] uppercase font-bold tracking-widest text-stone-950 font-mono">Company</h4>
            <ul className="space-y-2.5">
              {linksGroup1.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-xs text-stone-500 hover:text-stone-950 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links Column 2 */}
          <div className="space-y-3">
            <h4 className="text-[10px] uppercase font-bold tracking-widest text-stone-950 font-mono">Resources</h4>
            <ul className="space-y-2.5">
              {linksGroup2.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-xs text-stone-500 hover:text-stone-950 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Socials & Commitment */}
          <div className="space-y-4">
            <h4 className="text-[10px] uppercase font-bold tracking-widest text-stone-950 font-mono">Follow Us</h4>
            <div className="flex gap-3 text-stone-500 text-xs">
              {['Twitter', 'Instagram', 'Pinterest', 'Facebook'].map((soc) => (
                <span
                  key={soc}
                  className="hover:text-stone-950 cursor-pointer border-b border-stone-200 hover:border-stone-950 transition pb-0.5 text-[11px]"
                >
                  {soc}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-stone-200 px-3.5 py-1 text-[10px] font-mono font-medium text-stone-700">
                <span>Made with</span>
                <Heart size={10} className="text-rose-500 fill-rose-500 animate-pulse" />
                <span>for genuine human bonds</span>
              </span>
            </div>
          </div>

        </div>

        {/* Bottom copyright line */}
        <div className="mt-12 pt-8 border-t border-stone-200/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-stone-400 font-light">
          <p>© {currentYear} preciouswishes.com. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy-policy" className="hover:text-stone-700">Privacy Policy</Link>
            <Link to="/terms-of-service" className="hover:text-stone-700">Terms of Service</Link>
            <a href="/googlec2e2e0415fd16888.html" className="hover:text-stone-700" target="_blank">Google Site Verification</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
