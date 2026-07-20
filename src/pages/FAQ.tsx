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

  useDocumentMetadata({
    title: "Frequently Asked Questions & Support Help Center",
    description: "Read answers to common queries about digital greeting cards, 3D folding envelopes, custom musical tracks, and sharing link mechanics."
  });

  const faqs: FAQItem[] = [
    {
      cat: "General",
      q: "What is PreciousWishes.com?",
      a: "PreciousWishes is a modern digital greeting card creator. We specialize in physical-style skeuomorphic 3D folding cover physics and musical envelopes, delivering highly emotional, ad-free greetings instantly around the world."
    },
    {
      cat: "General",
      q: "How do I send my card to my friend?",
      a: "Once you have customized your cover, backdrop, and elements, click 'Make 3D & Share' or 'Copy Share Link'. This packages your card state into a secure link and copies it to your clipboard. You can paste and send this URL by email, SMS, WhatsApp, or Slack!"
    },
    {
      cat: "Customization",
      q: "Can I upload my own songs or audio?",
      a: "Yes! In the 3D preview, you can click on the audio controllers and choose 'Upload Custom Audio MP3'. Make sure the file is under 1.5MB for optimized instant sharing."
    },
    {
      cat: "Customization",
      q: "How do I delete or scale text blocks and stamps?",
      a: "Simply tap on any text block or stamp emoji on the flat canvas workspace. You will see visual modification anchors. Drag the bottom-right handle to scale/rotate, or click the Trash/Delete button to remove it instantly."
    },
    {
      cat: "Delivery",
      q: "Does the recipient need to pay or download an app?",
      a: "No! The recipient simply clicks your shared URL. The card opening presentation renders instantly inside their native phone or computer web browser with full musical soundscapes. No downloads or logins are ever required."
    },
    {
      cat: "Privacy",
      q: "How long do the shared links stay active?",
      a: "Because our system utilizes highly advanced base64 state packaging directly within the URL hash parameters, your links never expire! They will load perfectly years from now, completely independent of browser cache files."
    }
  ];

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
