import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Gift, Search, ArrowRight, Filter, X, Sparkles } from 'lucide-react';
import { OCCASIONS_LIST, QUICK_BUILD_TEMPLATES } from '../constants';
import EmojiImage from '../components/EmojiImage';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import ScrollFade from '../components/common/ScrollFade';
import Interactive3DTiltCard from '../components/common/Interactive3DTiltCard';

export default function Templates() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOccasionFilter, setSelectedOccasionFilter] = useState('all');

  useDocumentMetadata({
    title: "Free E-Card Generator & Wish Templates | Birthday Wishes & Mother's Day",
    description: "Explore free e-card templates for birthday wishes, Mother's Day, anniversaries, and holidays on PreciousWishes. The ultimate free wish sender & e-card generator.",
    keywords: "free E card generator, free wish sender, free e card, free e wish, birthday wishes, mothers day, free e-cards, free birthday wishes e-card"
  });

  const filteredTemplates = QUICK_BUILD_TEMPLATES.filter((tpl) => {
    const isGirlfriendOccasion = selectedOccasionFilter === 'girlfriend';
    const matchesOccasion = isGirlfriendOccasion
      ? (tpl.keywords || []).includes('girlfriend') || (tpl.tag || '').includes('Girlfriend')
      : (selectedOccasionFilter === 'all' || tpl.occasion === selectedOccasionFilter);

    if (!searchQuery.trim()) return matchesOccasion;

    const rawQuery = searchQuery.toLowerCase().trim();
    const searchableText = `${tpl.title} ${tpl.tag} ${tpl.description} ${tpl.occasion} ${(tpl.keywords || []).join(' ')}`.toLowerCase();
    return matchesOccasion && searchableText.includes(rawQuery);
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 font-sans select-none animate-fadeIn">
      
      {/* HEADER PAGE SECTION */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-extralight tracking-tight text-stone-900 leading-tight">
          Greeting Card <span className="font-serif italic text-stone-950 font-light">Templates</span>
        </h1>
        <p className="text-sm font-light text-stone-500 leading-relaxed">
          Select any template below to launch the editor canvas instantly. Every design comes pre-loaded with beautiful typography, backgrounds, and comforting musical soundtracks.
        </p>
      </div>

      {/* DAILY SPECIAL SPOTLIGHT: NATIONAL GIRLFRIEND'S DAY */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 p-1 shadow-lg group">
        <div className="bg-stone-950/90 backdrop-blur-md rounded-[22px] p-6 sm:p-8 text-white space-y-5 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-300 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={12} className="text-rose-300 animate-spin" style={{ animationDuration: '4s' }} />
                  <span>Today's Special • August 1st</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-[10px] font-medium">
                  Canva Aesthetic Collection
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-light tracking-tight text-rose-50">
                National <span className="italic font-normal text-rose-200">Girlfriend's Day</span> Specials
              </h2>
              <p className="text-xs sm:text-sm text-stone-300 font-light max-w-2xl leading-relaxed">
                Celebrate your favorite person with Canva-inspired aesthetic layouts — featuring Studio Ghibli anime sunset watercolor art, editorial luxury typography, Y2K retro pop, and cozy cottagecore aesthetics.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedOccasionFilter('girlfriend');
                setSearchQuery('');
              }}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-xs font-bold transition shadow-md hover:shadow-lg flex items-center gap-2 shrink-0 cursor-pointer active:scale-95 border border-rose-300/30"
            >
              <span>💖 Explore Girlfriend's Day Cards</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* QUICK TAG SHORTCUTS FOR GIRLFRIEND'S DAY */}
          <div className="flex items-center gap-2 flex-wrap pt-1 text-xs">
            <span className="text-stone-400 font-medium text-[11px]">Canva Styles:</span>
            {[
              { tag: 'ghibli', label: '🌾 Studio Ghibli Anime' },
              { tag: 'canva', label: '✨ Canva Minimalist Luxury' },
              { tag: 'y2k', label: '💖 Y2K Retro Pop' },
              { tag: 'cottagecore', label: '🌿 Cottagecore Wildflowers' },
              { tag: 'dark mode', label: '🌙 Midnight Velvet' },
              { tag: 'kawaii', label: '🧸 Kawaii Pastel' }
            ].map(({ tag, label }) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSelectedOccasionFilter('all');
                  setSearchQuery(tag);
                }}
                className={`px-3 py-1.5 rounded-xl border transition cursor-pointer text-[11px] font-medium ${
                  searchQuery.toLowerCase() === tag
                    ? 'bg-rose-500 text-white border-rose-400 font-bold'
                    : 'bg-white/10 hover:bg-white/20 border-white/15 text-stone-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-rose-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* QUICK BUILD TEMPLATES SECTION */}
      <div className="border border-stone-200/80 bg-white/90 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-100 pb-5">
          <div>
            <h2 className="text-2xl font-serif text-stone-900">
              Featured Card Templates
            </h2>
            <p className="text-xs text-stone-500 font-light mt-1">
              Click "Use Template" on any card to open and edit it in the interactive canvas.
            </p>
          </div>

          <Link
            to="/create?mode=customize"
            className="text-xs font-bold text-stone-700 hover:text-stone-950 inline-flex items-center gap-1 transition shrink-0"
          >
            <span>Or start with a blank card</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* SEARCH BAR & FILTERS */}
        <div className="space-y-4">
          <div className="relative max-w-2xl w-full">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
              <Search size={16} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keywords (e.g. girlfriend, ghibli, sunflower, canva, cherry blossom, wedding)..."
              className="w-full pl-10 pr-10 py-3 bg-stone-50 border border-stone-200 rounded-2xl text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-400 focus:bg-white transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-800"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Occasion filter tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-bold text-stone-400 pr-2 shrink-0 flex items-center gap-1">
              <Filter size={12} />
              <span>Occasion:</span>
            </span>
            <button
              type="button"
              onClick={() => setSelectedOccasionFilter('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                selectedOccasionFilter === 'all'
                  ? 'bg-stone-900 text-white font-bold shadow-xs'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
              }`}
            >
              All Templates
            </button>
            
            {/* Girlfriend's Day Special Filter Pill */}
            <button
              type="button"
              onClick={() => setSelectedOccasionFilter('girlfriend')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                selectedOccasionFilter === 'girlfriend'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700'
              }`}
            >
              <span>💖 Girlfriend's Day</span>
            </button>

            {OCCASIONS_LIST.filter(o => o.id !== 'custom').map((occ) => (
              <button
                key={occ.id}
                type="button"
                onClick={() => setSelectedOccasionFilter(occ.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                  selectedOccasionFilter === occ.id
                    ? 'bg-stone-900 text-white font-bold shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
                }`}
              >
                <span>{occ.label}</span>
              </button>
            ))}
          </div>

          {/* Quick search tag shortcuts */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono mr-1">Trending Tags:</span>
            {[
              { tag: 'girlfriend', label: '💖 Girlfriend\'s Day' },
              { tag: 'ghibli', label: '🌾 Studio Ghibli' },
              { tag: 'canva', label: '✨ Canva Editorial' },
              { tag: 'sunflower', label: '🌻 Sunflowers' },
              { tag: 'cherry blossom', label: '🌸 Sakura' },
              { tag: 'dog', label: '🐶 Dogs' },
              { tag: 'coffee', label: '☕ Cozy Coffee' },
              { tag: 'mountain', label: '🏔️ Mountains' },
              { tag: 'ocean', label: '🌊 Ocean Sunset' }
            ].map(({ tag, label }) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSearchQuery(tag)}
                className={`text-[11px] px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                  searchQuery.toLowerCase() === tag
                    ? 'bg-rose-100 border-rose-400 text-rose-950 font-bold'
                    : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* TEMPLATES GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
          {filteredTemplates.map((template, index) => (
            <ScrollFade key={template.id} delayMs={(index % 3) * 80}>
              <Interactive3DTiltCard className="h-full">
                <div className="border border-stone-200 rounded-2xl bg-white p-5 flex flex-col justify-between hover:border-amber-400 transition duration-200 group relative h-full">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-stone-100 border border-stone-200 text-[10px] font-bold text-stone-700 uppercase tracking-wider">
                        {template.tag}
                      </span>
                      <span className="text-xs text-stone-400 capitalize">
                        {template.occasion}
                      </span>
                    </div>

                    {/* Preview box */}
                    <div 
                      onClick={() => navigate(`/create?template=${template.id}`)}
                      className="h-32 rounded-xl border border-stone-200 p-4 flex flex-col justify-center items-center text-center cursor-pointer relative overflow-hidden transition-transform group-hover:scale-[1.01] shadow-inner"
                      style={{
                        background: template.design.backgroundImage 
                          ? `url('${template.design.backgroundImage}') center/cover` 
                          : (template.design.backgroundGradient || template.design.backgroundColor)
                      }}
                    >
                      <h4 className="text-xs font-serif font-bold text-stone-900 line-clamp-1 px-2.5 py-1 rounded-lg bg-white/85 backdrop-blur-xs border border-stone-200/60 shadow-2xs">
                        {template.title}
                      </h4>
                    </div>

                    <p className="text-xs text-stone-500 font-light leading-snug">
                      {template.description}
                    </p>
                  </div>

                  <div className="pt-4 flex items-center gap-2">
                    <Link
                      to={`/create?template=${template.id}`}
                      className="flex-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 py-2.5 px-3 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <span>Use Template</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </Interactive3DTiltCard>
            </ScrollFade>
          ))}
        </div>
      </div>

      {/* OCCASION CATEGORIES */}
      <div className="space-y-6 pt-4">
        <h2 className="text-2xl font-serif text-stone-900 text-center">
          Browse By Category
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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

