import React, { useState } from 'react';
import { HelpCircle, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

interface FAQItem {
  q: string;
  a: string;
  cat: string;
}

export default function FAQ() {
  const [search, setSearch] = useState('');
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const faqs: FAQItem[] = [
    {
      cat: "General",
      q: "What is PreciousWishes.com?",
      a: "PreciousWishes is a modern digital greeting card platform and free e-wish generator. We combine physical-style 3D folding card physics with customizable ambient soundscapes, allowing anyone to design and deliver heartfelt cards instantly without ads or app downloads."
    },
    {
      cat: "General",
      q: "Is PreciousWishes completely free to use?",
      a: "Yes! Creating, customizing, 3D animating, and sharing digital greeting cards on PreciousWishes is 100% free with unlimited share link generation. There are no hidden subscription fees, paywalls, or forced account registrations."
    },
    {
      cat: "General",
      q: "What occasions are supported on PreciousWishes?",
      a: "We support National Girlfriend's Day (August 1st Special), Birthdays, Weddings, Anniversaries, Christmas & Holidays, Graduations, Get Well Soon, Thank You notes, Congratulations, and Custom personal milestones."
    },
    {
      cat: "Customization",
      q: "Can I customize the typography, stickers, and background images?",
      a: "Yes. Our interactive editor allows you to choose from curated Google Fonts (handwriting, serif, display, and sans-serif), customize font sizes, colors, text glow effects, add emoji stickers, and pick high-resolution background wallpapers or solid colors."
    },
    {
      cat: "Customization",
      q: "Can I upload my own background songs or audio MP3s?",
      a: "Yes! You can choose from our built-in ambient musical soundscapes or upload your own custom MP3 audio track (under 1.5MB) to give your e-card a truly personal soundtrack."
    },
    {
      cat: "Customization",
      q: "How do I edit or delete elements on the card canvas?",
      a: "Simply tap on any text block or sticker handle on the workspace. You can drag to reposition, scale using corner anchors, adjust font properties in the styling toolbar, or tap the delete handle to remove it."
    },
    {
      cat: "Delivery & Sharing",
      q: "How do I send my finished card to a recipient?",
      a: "Once you complete your card, click 'Make 3D & Share' or 'Copy Share Link'. This encodes your unique card design state into an ultra-short link. You can paste and send this URL via WhatsApp, SMS, iMessage, Email, or social media."
    },
    {
      cat: "Delivery & Sharing",
      q: "Does the recipient need to install an app or create an account?",
      a: "No! The recipient simply taps the shared URL link. The card opening presentation renders instantly inside their native mobile or desktop browser with 3D envelope opening animation and sound."
    },
    {
      cat: "Delivery & Sharing",
      q: "Does PreciousWishes support 3D envelope opening animation?",
      a: "Yes! Every shared card features a realistic 3D envelope opening experience complete with customizable wax seals, sliding letterhead paper, and unboxing physics."
    },
    {
      cat: "Privacy & Security",
      q: "How long do shared links remain active?",
      a: "Shared links are encoded with persistent state parameters, meaning your shareable links never expire! They will load reliably today, next month, or years into the future."
    },
    {
      cat: "Privacy & Security",
      q: "Do you store personal card messages on a server database?",
      a: "We prioritize privacy. Card designs and sentiments are stored directly in the shareable link payload using lightweight state encoding or local browser storage. We do not collect or sell personal card messages."
    },
    {
      cat: "Privacy & Security",
      q: "Is PreciousWishes compliant with GDPR and Google Safe Browsing?",
      a: "Yes. PreciousWishes strictly complies with Google Safe Browsing, GDPR, and AdSense quality standards. We do not prompt executable downloads, run invasive trackers, or host deceptive scripts."
    },
    {
      cat: "AdSense & Policy",
      q: "Why does PreciousWishes maintain ad-supported quality standards?",
      a: "To keep our digital e-card creator 100% free for everyone globally, we support our server infrastructure through unobtrusive Google AdSense partner advertisements that respect user privacy and layout elegance."
    },
    {
      cat: "AdSense & Policy",
      q: "Can I use PreciousWishes for corporate or event invitations?",
      a: "Yes! PreciousWishes is free for personal, non-profit, corporate, and event use. You can design event announcements, thank you cards, and party invitations effortlessly."
    }
  ];

  // Schema.org FAQPage & BreadcrumbList structured data for rich snippets in Google Search
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map(faq => ({
        "@type": "Question",
        "name": faq.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.a
        }
      }))
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://preciouswishes.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Support FAQ",
          "item": "https://preciouswishes.com/faq"
        }
      ]
    }
  ];

  useDocumentMetadata({
    title: "Frequently Asked Questions & Support Help Center",
    description: "Read answers to common queries about digital greeting cards, 3D folding envelopes, custom musical tracks, and sharing link mechanics.",
    keywords: "ecard faq, digital card help, ecard questions, how to send ecard, free ecard support, preciouswishes help",
    canonicalUrl: "https://preciouswishes.com/faq",
    structuredData
  });

  const filteredFaqs = faqs.filter(f => 
    f.q.toLowerCase().includes(search.toLowerCase()) || 
    f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 font-sans select-none animate-fadeIn">
      
      {/* HEADER */}
      <div className="text-center space-y-3">
        <HelpCircle className="mx-auto text-stone-300" size={32} />
        <h1 className="text-4xl sm:text-5xl font-extralight tracking-tight text-stone-900 leading-tight">
          Support <span className="font-serif italic font-light text-stone-950">Help Center</span>
        </h1>
        <p className="text-sm font-light text-stone-500 max-w-lg mx-auto leading-relaxed">
          Search our comprehensive list of guides, troubleshooting, and design practices.
        </p>
      </div>

      {/* SEARCH BAR */}
      <div className="relative max-w-md mx-auto">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={14} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions (e.g. music, upload, cost)..."
          className="w-full rounded-2xl border border-stone-200/80 bg-white pl-11 pr-4 py-3 text-xs outline-none focus:border-stone-900 focus:shadow-xs transition"
        />
      </div>

      {/* ACCORDION ITEMS */}
      <div className="space-y-4">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq, idx) => {
            const isOpen = activeIdx === idx;
            return (
              <div 
                key={idx} 
                className="border border-stone-150 rounded-2xl bg-white hover:border-stone-250 transition-all overflow-hidden"
              >
                <button
                  onClick={() => setActiveIdx(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left font-sans gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono font-bold text-stone-450 uppercase tracking-widest">{faq.cat}</span>
                    <h3 className="text-xs sm:text-sm font-bold text-stone-950">{faq.q}</h3>
                  </div>
                  <div className="text-stone-400 shrink-0">
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 border-t border-stone-50 animate-fadeIn">
                    <p className="text-xs text-stone-605 leading-relaxed font-light">{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 text-stone-400 italic text-xs">
            No matching frequently asked questions found. Please try general terms like "music".
          </div>
        )}
      </div>

    </div>
  );
}
