import React from 'react';
import { Link } from 'react-router-dom';
import { Gift } from 'lucide-react';
import { OCCASIONS_LIST } from '../constants';
import EmojiImage from '../components/EmojiImage';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import ScrollFade from '../components/common/ScrollFade';
import Interactive3DTiltCard from '../components/common/Interactive3DTiltCard';

export default function Templates() {

  useDocumentMetadata({
    title: "Browse Greeting Card Templates By Occasion",
    description: "Explore dozens of beautiful digital eCard templates on PreciousWishes. Curated themes for birthday wishes, wedding anniversaries, graduation congrats, and support cards."
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 font-sans select-none animate-fadeIn">
      
      {/* HEADER PAGE SECTION */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-[9px] font-mono font-bold uppercase tracking-widest text-stone-500 border border-stone-200/40">
          <Gift size={10} className="text-stone-500" />
          <span>Curated Creative Assets</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extralight tracking-tight text-stone-900 leading-tight">
          Greeting Card <span className="font-serif italic text-stone-950 font-light">Templates</span>
        </h1>
        <p className="text-sm font-light text-stone-500 leading-relaxed">
          Select an occasion below to browse tailored design archetypes. Every template is pre-seeded with beautiful visual elements, background gradients, and comforting tracks.
        </p>
      </div>

      {/* GRID LAYOUT WITH SCROLL FADE AND 3D TILT */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
        {OCCASIONS_LIST.map((occ, index) => {
          const isCustom = occ.id === 'custom';
          return (
            <ScrollFade key={occ.id} delayMs={(index % 3) * 80}>
              <Interactive3DTiltCard maxTiltDeg={12} className="h-full">
                <div className="group border border-stone-150 rounded-3xl bg-white p-6 flex flex-col justify-between items-start transition-all duration-200 hover:border-stone-300 hover:shadow-xl h-full relative overflow-hidden">
                  <div className="space-y-4 w-full">
                    <div className="h-12 w-12 rounded-2xl bg-stone-50 border border-stone-100 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                      <EmojiImage
                        emoji={occ.icon}
                        className="h-6 w-6 pointer-events-none select-none"
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-stone-950 flex items-center gap-2">
                        <span className="capitalize">{occ.label}</span>
                        {isCustom && <span className="text-[9px] font-mono bg-stone-100 border border-stone-200 px-2 py-0.5 rounded-full text-stone-500 font-normal uppercase">Blank</span>}
                      </h3>
                      <p className="text-xs text-stone-500 font-light leading-relaxed">
                        {isCustom 
                          ? "Start with a clean slate. Paint any custom background color, insert dozens of stamps, and write your own beautiful wishes."
                          : `Beautifully aligned designs and typography configurations curated specifically for celebrating ${occ.label} milestones.`
                        }
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 flex gap-2 w-full z-10">
                    <Link
                      to={isCustom ? `/create?occasion=custom` : `/templates/${occ.id}`}
                      className="rounded-xl border border-stone-200 hover:border-stone-300 text-stone-750 px-4 py-2 text-[11px] font-bold transition flex-1 text-center bg-[#fdfdfd]"
                    >
                      View Page
                    </Link>
                    <Link
                      to={`/create?occasion=${occ.id}`}
                      className="rounded-xl bg-stone-900 text-white hover:bg-stone-850 px-4 py-2 text-[11px] font-bold transition flex-1 text-center shadow-xs inline-flex items-center justify-center gap-1"
                    >
                      <span>Design Now</span>
                    </Link>
                  </div>
                </div>
              </Interactive3DTiltCard>
            </ScrollFade>
          );
        })}
      </div>

      {/* INNER FOOTNOTE ADVICE WITH SCROLL FADE */}
      <ScrollFade>
        <div className="bg-stone-50 border border-stone-200/50 rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-left max-w-xl">
            <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide font-mono">Need a bespoke aesthetic?</h4>
            <p className="text-xs text-stone-500 font-light leading-relaxed">
              Every template inside our Studio remains 100% customizable. You can load a birthday layout and change it to graduation, swap colors, adjust ratios, delete elements, or reset to defaults in one tap.
            </p>
          </div>
          <Link
            to="/create"
            className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 text-white hover:bg-stone-900 px-6 py-3.5 text-xs font-bold cursor-pointer transition active:scale-95 shadow-md shrink-0"
          >
            <span>Launch Blank Designer</span>
          </Link>
        </div>
      </ScrollFade>

    </div>
  );
}
