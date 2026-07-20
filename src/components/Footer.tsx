import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Heart } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const linksGroup1 = [
    { label: 'About Us', path: '/about' },
    { label: 'Contact Support', path: '/contact' },
    { label: 'Frequently Asked Questions', path: '/faq' },
    { label: 'Pricing Plans', path: '/pricing' },
  ];

  const linksGroup2 = [
    { label: 'Privacy Policy', path: '/privacy-policy' },
    { label: 'Terms of Service', path: '/terms-of-service' },
    { label: 'Greeting Card Blog', path: '/blog' },
    { label: 'All Occasions', path: '/templates' },
  ];

  return (
    <footer className="border-t border-stone-200 bg-stone-50 py-12 sm:py-16 text-stone-600 font-sans">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          
          {/* Brand Col */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-950 text-white shadow-sm">
                <Mail size={14} className="text-stone-150" />
              </div>
              <span className="text-sm font-extralight tracking-tight text-stone-900 block leading-tight font-serif">
                Precious<span className="font-semibold text-stone-950">Wishes</span>
              </span>
            </Link>
            <p className="text-xs text-stone-500 font-light leading-relaxed max-w-xs">
              Handcrafted digital greeting cards, custom synthesized melodies, and beautiful Skouemorphic folding experiences to send heartfelt thoughts instantly.
            </p>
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
