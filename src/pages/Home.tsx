import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowRight, 
  Search,
  X,
  Filter,
  ChevronDown,
  ChevronUp,
  Shield,
  Heart,
  Music,
  HelpCircle,
  Send,
  CheckCircle,
  Mail,
  Gift
} from 'lucide-react';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { CatHeartLogo } from '../components/CatHeartLogo';
import { OCCASIONS_LIST, QUICK_BUILD_TEMPLATES, QuickTemplate } from '../constants';
import CardWorkspace from '../components/CardWorkspace';
import StarryBackground3D from '../components/three/StarryBackground3D';
import ScrollFade from '../components/common/ScrollFade';
import Interactive3DTiltCard from '../components/common/Interactive3DTiltCard';

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedOccasionFilter, setSelectedOccasionFilter] = useState<string>('all');
  const [previewTemplate, setPreviewTemplate] = useState<QuickTemplate | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(6);

  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: 'General Inquiry', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // FAQ Accordion State
  const [faqSearch, setFaqSearch] = useState('');
  const [faqActiveIdx, setFaqActiveIdx] = useState<number | null>(null);

  // Auto Scroll to Hash (#about, #contact, #faq) on load or location hash change
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const elem = document.getElementById(targetId);
      if (elem) {
        setTimeout(() => {
          elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }, [location.hash]);

  // Optimized Search & Filter matching
  const filteredTemplates = QUICK_BUILD_TEMPLATES.filter((tpl) => {
    const matchesOccasion = selectedOccasionFilter === 'all' || tpl.occasion === selectedOccasionFilter;
    
    if (!searchQuery.trim()) {
      return matchesOccasion;
    }

    const rawQuery = searchQuery.toLowerCase().trim();
    const stopwords = ['a', 'an', 'the', 'for', 'to', 'my', 'our', 'is', 'and'];
    const tokens = rawQuery.split(/\s+/).filter(w => !stopwords.includes(w));
    const effectiveTokens = tokens.length > 0 ? tokens : [rawQuery];

    const searchableText = `${tpl.title} ${tpl.tag} ${tpl.description} ${tpl.occasion} ${(tpl.keywords || []).join(' ')}`.toLowerCase();

    const matchesSearch = effectiveTokens.every(token => searchableText.includes(token));
    return matchesOccasion && matchesSearch;
  });

  const displayedTemplates = filteredTemplates.slice(0, visibleCount);

  // SEO Structured Schema
  const homeSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "PreciousWishes - Free E-Card Generator & Free Wish Sender",
    "description": "Create and send free e-cards, free e-wishes, birthday wishes, and Mother's Day e-cards online with gentle ambient soundtrack music.",
    "url": window.location.origin,
    "potentialAction": {
      "@type": "CreateAction",
      "name": "Create a Free E-Card",
      "target": `${window.location.origin}/create`
    }
  };

  useDocumentMetadata({
    title: "Free E-Card Generator & Wish Sender | Free E-Cards, Birthday Wishes & Mother's Day",
    description: "The top free e-card generator and free wish sender. Send birthday wishes, Mother's Day cards, anniversaries, and holidays with custom music and instant short link sharing.",
    keywords: "free E card generator, free wish sender, free e card, free e wish, birthday wishes, mothers day, free e-cards, ecard maker, birthday wishes e-card, free online e-card maker, send free e-card",
    structuredData: homeSchema
  });

  return (
    <div className="space-y-16 py-12 font-sans select-none overflow-x-hidden bg-paper-texture">
      
      {/* HERO SECTION WITH 3D STARRY NIGHT BACKGROUND */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fadeIn my-4">
        
        <div className="relative rounded-3xl overflow-hidden border border-amber-500/20 shadow-2xl p-8 sm:p-12 space-y-8 bg-stone-950">
          {/* Three.js 3D Cosmic Background Layer */}
          <StarryBackground3D className="rounded-3xl" intensity="full" />

          {/* Foreground Interactive Content Layer */}
          <div className="relative z-10 space-y-6 max-w-4xl mx-auto">
            {/* MINIMALIST LOGO DISPLAY */}
            <div className="flex flex-col items-center justify-center">
              <div className="relative group p-2">
                <div className="absolute -inset-1 bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-200 rounded-full blur-xl opacity-40 group-hover:opacity-70 transition duration-500"></div>
                <CatHeartLogo size={96} className="relative transform hover:scale-105 transition duration-300" />
              </div>
            </div>

            <div className="space-y-4 max-w-3xl mx-auto pt-1">
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif text-white leading-[1.15] tracking-tight font-medium drop-shadow-md">
                Create and send meaningful digital greeting cards with effortless elegance.
              </h1>
              <p className="text-sm sm:text-base text-stone-300 font-light max-w-xl mx-auto leading-relaxed">
                Choose a template or craft your own personalized card with gentle ambient music against a live 3D cosmic background.
              </p>
            </div>
            
            {/* Clear 2-Option Card Builder Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
              <Link
                to="/templates"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 px-8 py-4 text-xs font-extrabold uppercase tracking-wider transition active:scale-97 cursor-pointer shadow-lg hover:shadow-amber-400/20"
              >
                <span>Quick Build</span>
              </Link>
              <Link
                to="/create?mode=customize"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md px-8 py-4 text-xs font-extrabold uppercase tracking-wider transition active:scale-97 cursor-pointer border border-white/20 shadow-md"
              >
                <span>Customize Studio</span>
              </Link>
            </div>
          </div>
        </div>

      </section>

      {/* QUICK BUILD & SEARCH TEMPLATES SECTION */}
      <section id="quick-build" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-2">
        
        <div className="border border-stone-200/80 bg-white/90 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-100 pb-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif text-stone-900">
                Select a Card Template
              </h2>
              <p className="text-xs text-stone-500 font-light mt-1">
                Search by keyword (e.g. dog theme birthday, best friend, grandma) or filter by occasion.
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
            
            {/* Search Input Box */}
            <div className="relative max-w-2xl w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                <Search size={16} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates (e.g. dog theme birthday, best friend, grandma, romantic)..."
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
                All Occasions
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

          </div>

          {/* Templates Grid with Interactive 3D Card Physics & Scroll Fade */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
            {displayedTemplates.map((template, index) => (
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

                      {/* Mini Card Color Preview Thumbnail */}
                      <div 
                        onClick={() => setPreviewTemplate(template)}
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
                      <button
                        type="button"
                        onClick={() => {
                          navigate(`/create?template=${template.id}`);
                        }}
                        className="flex-1 rounded-xl bg-stone-900 hover:bg-stone-800 text-white py-2.5 px-3 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <span>Use Template</span>
                        <ArrowRight size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewTemplate(template)}
                        className="rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 py-2.5 px-3 text-xs font-bold text-stone-700 transition cursor-pointer"
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                </Interactive3DTiltCard>
              </ScrollFade>
            ))}
          </div>

          {/* See More Templates Button */}
          {filteredTemplates.length > visibleCount && (
            <div className="flex justify-center pt-6">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="px-6 py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-sm active:scale-98"
              >
                <span>See More Templates ({filteredTemplates.length - visibleCount} remaining)</span>
                <ChevronDown size={14} />
              </button>
            </div>
          )}

          {filteredTemplates.length === 0 && (
            <div className="text-center py-12 space-y-3 bg-stone-50 rounded-2xl border border-stone-200/60">
              <p className="text-xs font-medium text-stone-500">
                No templates match "{searchQuery}". Try searching for terms like "dog", "birthday", "friend", or "mom".
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedOccasionFilter('all');
                }}
                className="text-xs font-bold text-stone-800 underline cursor-pointer"
              >
                Clear search & filters
              </button>
            </div>
          )}

        </div>

      </section>

      {/* OCCASIONS GRID */}
      <section className="bg-white border-y border-stone-200/60 py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-1">
            <h2 className="text-2xl sm:text-3xl font-serif text-stone-900">
              Cards for Every Occasion
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {OCCASIONS_LIST.filter(o => o.id !== 'custom').map((occ, index) => (
              <motion.button
                key={occ.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.35, delay: (index % 5) * 0.08 }}
                onClick={() => navigate(`/create?occasion=${occ.id}`)}
                className="border border-stone-200 rounded-2xl bg-stone-50/50 hover:bg-white p-4 text-left transition-all hover:border-amber-400 hover:shadow-xs group cursor-pointer"
              >
                <h3 className="text-xs font-bold text-stone-900 font-serif">
                  {occ.label}
                </h3>
                <p className="text-[10px] text-stone-400 font-light mt-0.5 truncate">
                  {occ.description}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* DELIVERING SENTIMENT: SIMPLE, CALM */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-serif text-stone-900">
            Thoughtful digital delivery made simple
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4, delay: 0 }}
            className="p-6 border border-stone-200 rounded-2xl bg-white space-y-3"
          >
            <div className="h-8 w-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-800 text-sm font-bold">
              1
            </div>
            <h3 className="text-sm font-bold text-stone-900 font-serif">Pick or Customize</h3>
            <p className="text-xs text-stone-500 font-light leading-relaxed">
              Choose a pre-written template or write your own message in our studio.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4, delay: 0.12 }}
            className="p-6 border border-stone-200 rounded-2xl bg-white space-y-3"
          >
            <div className="h-8 w-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-800 text-sm font-bold">
              2
            </div>
            <h3 className="text-sm font-bold text-stone-900 font-serif">Add Music & Stamps</h3>
            <p className="text-xs text-stone-500 font-light leading-relaxed">
              Enhance your card with charming stamps and background music.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4, delay: 0.24 }}
            className="p-6 border border-stone-200 rounded-2xl bg-white space-y-3"
          >
            <div className="h-8 w-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-800 text-sm font-bold">
              3
            </div>
            <h3 className="text-sm font-bold text-stone-900 font-serif">Instant Link Sharing</h3>
            <p className="text-xs text-stone-500 font-light leading-relaxed">
              Generate a lightweight share link. Your recipient opens an elegant card on any device.
            </p>
          </motion.div>
        </div>
      </section>

      {/* SEO KEYWORD FEATURE SECTION FOR SEARCH ENGINE INDEXING */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="border border-stone-200/60 bg-stone-50/80 rounded-3xl p-8 space-y-6">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-800 bg-amber-100/80 px-3 py-1 rounded-full border border-amber-200">
              #1 Free E-Card Generator & Wish Sender
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-stone-900">
              Send Free E-Cards & Birthday Wishes Instantly
            </h2>
            <p className="text-xs text-stone-600 font-light leading-relaxed">
              PreciousWishes is the ultimate free e-card generator designed to make sending digital greetings, birthday wishes, and Mother's Day cards simple, fast, and completely free.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-5 bg-white rounded-2xl border border-stone-200 space-y-2">
              <h3 className="text-sm font-bold text-stone-900 font-serif">🎂 Birthday Wishes E-Cards</h3>
              <p className="text-xs text-stone-500 font-light leading-relaxed">
                Create touching birthday wishes for friends, family, and loved ones. Choose from dozens of free e-card designs with customizable music and personalized text.
              </p>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-stone-200 space-y-2">
              <h3 className="text-sm font-bold text-stone-900 font-serif">🌸 Mother's Day E-Cards</h3>
              <p className="text-xs text-stone-500 font-light leading-relaxed">
                Send beautiful Mother's Day cards and heartfelt e-wishes. Express gratitude with elegant floral designs, custom wax seals, and ambient background melodies.
              </p>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-stone-200 space-y-2">
              <h3 className="text-sm font-bold text-stone-900 font-serif">💌 Free Wish Sender & Short Links</h3>
              <p className="text-xs text-stone-500 font-light leading-relaxed">
                Every card generates a clean, ultra-short link under 50 characters for seamless sharing across WhatsApp, iMessage, SMS, and email with zero ad clutter.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HISTORICAL & CREATIVE GUIDES SECTION */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white border border-stone-200 rounded-3xl p-8 sm:p-10 space-y-8 shadow-xs">
          <div className="space-y-3 border-b border-stone-100 pb-6">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500 bg-stone-100 px-3 py-1 rounded-full border border-stone-200">
              A Brief History & Guide
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif text-stone-950">
              The Evolution of Greeting Cards: From Woodblock Prints to Interactive Digital Keepsakes
            </h2>
            <p className="text-xs text-stone-500 font-light leading-relaxed max-w-3xl">
              Greeting cards have connected loved ones across vast distances for centuries. Discover how card design evolved and how to craft heartfelt messages that leave lasting emotional impressions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-stone-600 leading-relaxed font-light">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-stone-900 font-serif">1. The Origin of Physical Greeting Cards</h3>
              <p>
                The custom of sending written greetings dates back to ancient Egypt and China, where papyrus scrolls and woodblock prints conveyed New Year goodwill. By the Victorian era in the 1840s, Sir Henry Cole commissioned the first commercial Christmas card in London, launching a beloved global industry centered on physical paper texture, custom calligraphy, and wax seals.
              </p>
              <h3 className="text-sm font-bold text-stone-900 font-serif">2. The Rise & Modernization of E-Cards</h3>
              <p>
                As the early web emerged in the mid-1990s, digital e-cards became instant alternatives to traditional postal mail. However, early websites were often bogged down by heavy advertisements, pop-up windows, and low-fidelity images. PreciousWishes restores modern craftsmanship to online e-cards with high-contrast typography, interactive 3D envelope physics, and relaxing acoustic soundscapes—completely ad-free.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-stone-900 font-serif">3. How to Write a Truly Heartfelt Wish</h3>
              <ul className="space-y-2 list-disc list-inside text-stone-600">
                <li><strong className="text-stone-850 font-medium">Be Specific:</strong> Reference a shared memory, inside joke, or particular quality you admire about the recipient.</li>
                <li><strong className="text-stone-850 font-medium">Keep the Tone Natural:</strong> Write in your authentic voice—warm, sincere, or humorous—rather than copying generic cliché phrases.</li>
                <li><strong className="text-stone-850 font-medium">Combine Visuals & Music:</strong> Pair your text with soft ambient piano or acoustic guitar music to give your message quiet, unhurried space.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT US SECTION */}
      <section id="about" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8 scroll-mt-24">
        <div className="bg-white border border-stone-200 rounded-3xl p-8 sm:p-10 space-y-10 shadow-xs">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500 bg-stone-100 px-3 py-1 rounded-full border border-stone-200">
              About Us
            </span>
            <h2 className="text-3xl sm:text-4xl font-extralight tracking-tight text-stone-900">
              About <span className="font-serif italic text-stone-950 font-light">PreciousWishes</span>
            </h2>
            <p className="text-xs text-stone-500 font-light leading-relaxed">
              Reimagining digital greetings through beautiful physical-style physics, bespoke typography, and peaceful musical landscapes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-stone-100">
            <div className="space-y-3 bg-stone-50/60 p-6 border border-stone-150 rounded-2xl">
              <div className="h-10 w-10 rounded-xl bg-white border border-stone-200/60 flex items-center justify-center">
                <Shield size={16} className="text-stone-700" />
              </div>
              <h4 className="text-xs font-bold text-stone-950">Privacy First</h4>
              <p className="text-[11px] text-stone-500 leading-relaxed font-light">
                We never store cookies, tracker databases, or force sign-ups. Your designs are packaged safely in share links, ensuring sentiments remain strictly between you and your recipient.
              </p>
            </div>

            <div className="space-y-3 bg-stone-50/60 p-6 border border-stone-150 rounded-2xl">
              <div className="h-10 w-10 rounded-xl bg-white border border-stone-200/60 flex items-center justify-center">
                <Heart size={16} className="text-rose-600" />
              </div>
              <h4 className="text-xs font-bold text-stone-950">No Aggressive Ads</h4>
              <p className="text-[11px] text-stone-500 leading-relaxed font-light">
                Flashing banners and popups ruin fragile emotional messages. PreciousWishes remains 100% ad-free, visual-first, and high-contrast.
              </p>
            </div>

            <div className="space-y-3 bg-stone-50/60 p-6 border border-stone-150 rounded-2xl">
              <div className="h-10 w-10 rounded-xl bg-white border border-stone-200/60 flex items-center justify-center">
                <Music size={16} className="text-amber-600" />
              </div>
              <h4 className="text-xs font-bold text-stone-950">Procedural Soundscapes</h4>
              <p className="text-[11px] text-stone-500 leading-relaxed font-light">
                Our audio synthesis engine dynamically outputs warm chimes and piano chords to settle the mind and ensure your card is read with deep, unhurried attention.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT & FEEDBACK SECTION */}
      <section id="contact" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8 scroll-mt-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Direct Email Contact Card */}
          <div className="bg-white border border-stone-200 rounded-3xl p-8 sm:p-10 space-y-6 shadow-xs flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500 bg-stone-100 px-3 py-1 rounded-full border border-stone-200">
                Contact Us
              </span>
              <h2 className="text-3xl font-extralight tracking-tight text-stone-900">
                Direct <span className="font-serif italic font-light text-stone-950">Contact</span>
              </h2>
              <p className="text-xs text-stone-500 font-light leading-relaxed">
                For support, business inquiries, or general questions, feel free to email our team directly.
              </p>

              <div className="pt-2">
                <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
                  <div className="flex items-center gap-2 text-stone-500 text-xs">
                    <Mail size={16} className="text-amber-600" />
                    <span className="font-mono text-[11px] uppercase tracking-wider font-bold">Official Support Email</span>
                  </div>
                  <a
                    href="mailto:preciouswishes.contactus@gmail.com"
                    className="text-base sm:text-lg font-mono font-bold text-stone-950 hover:text-amber-700 transition break-all block"
                  >
                    preciouswishes.contactus@gmail.com
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center gap-3">
              <a
                href="mailto:preciouswishes.contactus@gmail.com"
                className="flex-1 rounded-xl bg-stone-950 hover:bg-stone-900 text-white py-3 px-4 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Mail size={14} />
                <span>Send Email</span>
              </a>
              <button
                onClick={() => {
                  navigator.clipboard.writeText('preciouswishes.contactus@gmail.com');
                  alert('Copied support email to clipboard!');
                }}
                className="rounded-xl border border-stone-200 bg-stone-100 hover:bg-stone-200 text-stone-800 py-3 px-4 text-xs font-bold transition cursor-pointer"
              >
                Copy Email
              </button>
            </div>
          </div>

          {/* Feedback Form Card */}
          <div id="feedback" className="bg-white border border-stone-200 rounded-3xl p-8 sm:p-10 space-y-6 shadow-xs flex flex-col justify-between scroll-mt-24">
            <div className="space-y-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                Share Your Feedback
              </span>
              <h2 className="text-3xl font-extralight tracking-tight text-stone-900">
                User <span className="font-serif italic font-light text-stone-950">Feedbacks</span>
              </h2>
              <p className="text-xs text-stone-500 font-light leading-relaxed">
                We value your thoughts and ideas! Help us improve PreciousWishes by submitting your feedback through our official Google Form.
              </p>

              {/* Embedded Google Form or Callout */}
              <div className="rounded-2xl border border-stone-200/80 bg-stone-50/50 p-4 space-y-3">
                <div className="flex items-center gap-2 text-stone-700 text-xs font-bold font-serif">
                  <Heart size={14} className="text-amber-500" />
                  <span>Official PreciousWishes Feedback Form</span>
                </div>
                <p className="text-[11px] text-stone-500 font-light leading-relaxed">
                  Tell us what features, sticker packs, or templates you want to see next.
                </p>
              </div>
            </div>

            <div className="pt-4">
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSeieb9DFtOs7euJQZPvr8MdDcI8qtwF5xDoajl84es03BZxJw/viewform?usp=publish-editor"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 py-3.5 px-4 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Gift size={14} />
                <span>Open Feedback Form</span>
                <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS SECTION */}
      <section id="faq" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8 scroll-mt-24">
        <div className="bg-white border border-stone-200 rounded-3xl p-8 sm:p-10 space-y-8 shadow-xs">
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500 bg-stone-100 px-3 py-1 rounded-full border border-stone-200">
              Help Center
            </span>
            <h2 className="text-3xl sm:text-4xl font-extralight tracking-tight text-stone-900">
              Frequently Asked <span className="font-serif italic font-light text-stone-950">Questions</span>
            </h2>
            <p className="text-xs text-stone-500 font-light leading-relaxed">
              Find answers to common questions about e-cards, 3D physics, music soundscapes, and sharing link parameters.
            </p>
          </div>

          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={14} />
            <input
              type="text"
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              placeholder="Search questions (e.g. free, music, links)..."
              className="w-full rounded-2xl border border-stone-200 bg-stone-50/30 pl-11 pr-4 py-2.5 text-xs outline-none focus:border-stone-900 focus:bg-white transition"
            />
          </div>

          <div className="space-y-3 max-w-3xl mx-auto">
            {[
              { cat: "General", q: "What is PreciousWishes?", a: "PreciousWishes is a modern digital greeting card platform and free e-wish generator. We combine physical-style 3D folding card physics with customizable ambient soundscapes, allowing anyone to design and deliver heartfelt cards instantly without ads or app downloads." },
              { cat: "General", q: "Is PreciousWishes completely free?", a: "Yes! Creating, customizing, 3D animating, and sharing digital greeting cards on PreciousWishes is 100% free with unlimited share link generation. There are no hidden subscription fees or forced account registrations." },
              { cat: "Customization", q: "Can I customize fonts, stickers, and background images?", a: "Yes. Our interactive editor allows you to choose from curated Google Fonts, customize font sizes, colors, text glow effects, add emoji stickers, and pick high-resolution background wallpapers or solid colors." },
              { cat: "Customization", q: "Can I upload custom music audio?", a: "Yes! You can choose from built-in ambient soundscapes or upload your own custom MP3 audio track (under 1.5MB) to give your card a personal soundtrack." },
              { cat: "Delivery", q: "How do I send my finished card to a recipient?", a: "Click 'Make 3D & Share' or 'Copy Share Link'. This encodes your unique design into an ultra-short link under 50 characters that you can send via WhatsApp, SMS, iMessage, Email, or social media." },
              { cat: "Delivery", q: "Does the recipient need to install an app?", a: "No! The recipient taps the shared URL link, and the 3D envelope opening animation and sound play instantly inside their native browser." },
              { cat: "Privacy", q: "How long do shared links remain active?", a: "Shared links are encoded with persistent state parameters, meaning your shareable links never expire! They load reliably today, next month, or years into the future." }
            ]
            .filter(f => !faqSearch || f.q.toLowerCase().includes(faqSearch.toLowerCase()) || f.a.toLowerCase().includes(faqSearch.toLowerCase()))
            .map((faq, idx) => {
              const isOpen = faqActiveIdx === idx;
              return (
                <div key={idx} className="border border-stone-200/80 rounded-2xl bg-white hover:border-stone-300 transition overflow-hidden">
                  <button
                    onClick={() => setFaqActiveIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-3.5 flex items-center justify-between text-left font-sans gap-4 cursor-pointer"
                  >
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-widest">{faq.cat}</span>
                      <h4 className="text-xs font-bold text-stone-900">{faq.q}</h4>
                    </div>
                    <div className="text-stone-400 shrink-0">
                      {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 border-t border-stone-100 bg-stone-50/30">
                      <p className="text-xs text-stone-600 font-light leading-relaxed">{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* QUICK PREVIEW MODAL */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-stone-200 p-6 shadow-2xl space-y-5">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <h3 className="text-base font-bold font-serif text-stone-900">{previewTemplate.title}</h3>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="text-stone-400 hover:text-stone-900 text-sm font-bold p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="w-full flex justify-center">
              <CardWorkspace design={previewTemplate.design} readOnly={true} />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const tId = previewTemplate.id;
                  setPreviewTemplate(null);
                  navigate(`/create?template=${tId}`);
                }}
                className="px-6 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold cursor-pointer shadow-xs"
              >
                Use This Template
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
