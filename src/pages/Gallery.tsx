import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, ArrowRight, Music, Tag, PlusCircle, Heart, Search, Sparkles, SlidersHorizontal, X } from 'lucide-react';
import { db, collection, onSnapshot } from '../lib/firebase';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import CardOpeningSimulation from '../components/CardOpeningSimulation';
import { GalleryCardThumbnail } from '../components/GalleryCardThumbnail';
import { CURATED_GALLERY_SHOWCASE, GalleryShowcaseCard } from '../data/galleryShowcase';
import { CardDesign } from '../types';

export default function Gallery() {
  const navigate = useNavigate();
  const [firestoreItems, setFirestoreItems] = useState<GalleryShowcaseCard[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedPreviewCard, setSelectedPreviewCard] = useState<CardDesign | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useDocumentMetadata({
    title: "Curated E-Card Gallery | PreciousWishes",
    description: "Explore handcrafted digital e-cards featuring warm cozy aesthetics, physical envelope opening physics, customized typography, and peaceful soundscapes.",
    keywords: "ecard gallery, digital greeting cards, e-card showcase, birthday card gallery, cozy digital wishes"
  });

  useEffect(() => {
    // Listen for any community or user-saved gallery cards in Firestore
    const unsub = onSnapshot(
      collection(db, 'gallery_cards'),
      (snapshot) => {
        const items: GalleryShowcaseCard[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          if (data && data.id) {
            items.push({
              id: data.id,
              title: data.title || 'Untitled Card',
              occasion: data.occasion || 'anniversary',
              description: data.description || '',
              tag: data.tag || 'Community Card',
              cozyNote: data.cozyNote || 'Custom crafted card',
              design: {
                ...data.design,
                aspectRatio: data.design?.aspectRatio || 'portrait',
              },
              createdAt: data.createdAt,
            });
          }
        });

        // Sort newest first
        items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setFirestoreItems(items);
        setLoading(false);
      },
      (err) => {
        console.warn('Gallery Firestore realtime error (using curated showcase):', err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  // Merge Curated Studio cards with Firestore cards (avoiding duplicates by id)
  const allGalleryItems = useMemo(() => {
    const firestoreIds = new Set(firestoreItems.map((item) => item.id));
    const uniqueCurated = CURATED_GALLERY_SHOWCASE.filter((item) => !firestoreIds.has(item.id));
    return [...firestoreItems, ...uniqueCurated];
  }, [firestoreItems]);

  const categories = [
    { id: 'all', label: 'All Showcases' },
    { id: 'anniversary', label: 'Anniversary & Romance' },
    { id: 'birthday', label: 'Birthdays' },
    { id: 'thankyou', label: 'Thank You & Gratitude' },
    { id: 'wedding', label: 'Weddings & Vows' },
    { id: 'christmas', label: 'Holidays & Winter' },
  ];

  const filteredItems = useMemo(() => {
    return allGalleryItems.filter((item) => {
      const matchesCategory = activeFilter === 'all' || item.occasion === activeFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.cozyNote.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [allGalleryItems, activeFilter, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10 font-sans select-none animate-fadeIn text-stone-900">
      
      {/* HERO SECTION */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200/80 px-4 py-1 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-900 shadow-2xs">
          <Heart size={12} className="text-amber-600 fill-amber-500" />
          <span>Warm & Cozy Studio Showcase</span>
        </div>
        
        <h1 className="text-4xl sm:text-5xl font-extralight tracking-tight text-stone-900 leading-tight">
          E-Card <span className="font-serif italic font-normal text-stone-950">Gallery</span>
        </h1>
        
        <p className="text-sm font-light text-stone-600 leading-relaxed max-w-xl mx-auto">
          Explore our collection of handcrafted digital cards designed in our card studio. Each creation features tactile envelope physics, custom typography, and peaceful synthesized soundscapes.
        </p>

        {/* Quick Action CTA */}
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            to="/create"
            className="inline-flex items-center gap-2 rounded-full bg-stone-950 hover:bg-stone-850 text-white px-5 py-2.5 text-xs font-bold transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 cursor-pointer"
          >
            <PlusCircle size={14} className="text-amber-400" />
            <span>Open Card Studio</span>
          </Link>
          <Link
            to="/templates"
            className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 px-5 py-2.5 text-xs font-bold transition duration-200 shadow-2xs cursor-pointer"
          >
            <span>Browse All Presets</span>
          </Link>
        </div>
      </div>

      {/* SEARCH & CATEGORY FILTER BAR */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-stone-200 shadow-2xs">
          
          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none pb-1 sm:pb-0">
            {categories.map((cat) => {
              const count =
                cat.id === 'all'
                  ? allGalleryItems.length
                  : allGalleryItems.filter((i) => i.occasion === cat.id).length;

              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveFilter(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-150 cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    activeFilter === cat.id
                      ? 'bg-stone-950 text-white shadow-xs'
                      : 'bg-stone-100 hover:bg-stone-200/80 text-stone-700'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    activeFilter === cat.id ? 'bg-stone-800 text-amber-300' : 'bg-stone-200/80 text-stone-600'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64 shrink-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by theme, keyword..."
              className="w-full pl-8 pr-8 py-1.5 bg-stone-50 border border-stone-200 rounded-full text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/50 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-0.5 cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SHOWCASE CARDS GRID */}
      {filteredItems.length === 0 ? (
        <div className="max-w-md mx-auto bg-white border border-stone-200 rounded-3xl p-8 text-center space-y-4 shadow-xs my-8">
          <p className="text-sm font-medium text-stone-700">No cards matched your filter.</p>
          <p className="text-xs text-stone-500 font-light">
            Try resetting your search query or choosing another occasion.
          </p>
          <button
            onClick={() => {
              setActiveFilter('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-full bg-stone-900 text-white text-xs font-bold cursor-pointer hover:bg-stone-800 transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group bg-white border border-stone-200/90 rounded-3xl p-5 flex flex-col justify-between hover:border-amber-400 hover:shadow-lg transition-all duration-300 relative overflow-hidden space-y-4"
            >
              <div className="space-y-3.5">
                {/* Header Tag and Soundscape Badge */}
                <div className="flex justify-between items-center text-[10px] font-mono text-stone-500">
                  <span className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full text-amber-900 font-bold uppercase tracking-tight">
                    <Tag size={9} className="text-amber-600" />
                    <span>{item.tag}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-stone-500 capitalize font-medium">
                    <Music size={10} className="text-amber-600" />
                    <span>{item.design?.musicTrack || 'Acoustic'} Soundscape</span>
                  </span>
                </div>

                {/* Title & Cozy Note */}
                <div>
                  <h3 className="text-lg font-serif font-bold text-stone-950 group-hover:text-amber-700 transition-colors">
                    {item.title}
                  </h3>
                  {item.cozyNote && (
                    <p className="text-xs text-stone-500 font-light mt-1 line-clamp-2 leading-relaxed">
                      {item.cozyNote}
                    </p>
                  )}
                </div>

                {/* Rich Thumbnail with Visible Card Art */}
                <GalleryCardThumbnail
                  design={item.design}
                  title={item.title}
                  onClick={() => setSelectedPreviewCard(item.design)}
                />

                {/* Description snippet */}
                {item.description && (
                  <p className="text-[11px] text-stone-500 font-light line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-stone-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPreviewCard(item.design)}
                  className="flex-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 py-2.5 px-3 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye size={13} className="text-stone-600" />
                  <span>Envelope Preview</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sessionStorage.setItem('preciouswishes_custom_design', JSON.stringify(item.design));
                    navigate('/create');
                  }}
                  className="flex-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 py-2.5 px-3 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs hover:shadow-xs active:scale-95"
                >
                  <span>Customize in Studio</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULLSCREEN INTERACTIVE 3D PREVIEW MODAL */}
      {selectedPreviewCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 p-4 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl bg-[#fffdfa] border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6 relative max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center border-b border-stone-200/60 pb-4">
              <div>
                <h3 className="text-base font-bold font-serif text-stone-950">Interactive Showcase Preview</h3>
                <p className="text-xs text-stone-500 font-light">Experience 3D envelope opening & audio soundscape</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPreviewCard(null)}
                className="rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 p-2 text-xs font-bold transition cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex justify-center items-center py-2">
              <CardOpeningSimulation design={selectedPreviewCard} readOnly={true} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-200/70">
              <div className="text-[11px] text-stone-500 font-light">
                Want to personalize this card with your own words and photos?
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPreviewCard(null)}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50 transition cursor-pointer"
                >
                  Close Window
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sessionStorage.setItem('preciouswishes_custom_design', JSON.stringify(selectedPreviewCard));
                    setSelectedPreviewCard(null);
                    navigate('/create');
                  }}
                  className="rounded-xl bg-amber-400 hover:bg-amber-300 px-5 py-2 text-xs font-bold text-stone-950 transition cursor-pointer flex items-center gap-1.5 shadow-2xs hover:shadow-xs active:scale-95"
                >
                  <span>Customize in Card Studio</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
