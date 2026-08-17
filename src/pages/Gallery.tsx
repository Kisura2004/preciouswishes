import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, ArrowRight, Music, Tag, PlusCircle, ShieldCheck, RefreshCw, Heart, Gift } from 'lucide-react';
import { db, collection, getDocs, onSnapshot } from '../lib/firebase';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import CardOpeningSimulation from '../components/CardOpeningSimulation';
import { CardDesign } from '../types';

export interface GalleryItem {
  id: string;
  title: string;
  occasion: string;
  description: string;
  tag: string;
  design: CardDesign;
  createdAt?: string;
}

export default function Gallery() {
  const navigate = useNavigate();
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() => {
    try {
      const cached = localStorage.getItem('preciouswishes_gallery_cache');
      return cached ? JSON.parse(cached) : [];
    } catch (_) {
      return [];
    }
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedPreviewCard, setSelectedPreviewCard] = useState<CardDesign | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  useDocumentMetadata({
    title: "Curated E-Card Gallery | PreciousWishes",
    description: "Explore our collection of handcrafted digital e-cards. Experience physical envelope opening physics, customized typography, and peaceful soundscapes.",
    keywords: "ecard gallery, digital greeting cards, e-card showcase, birthday card gallery, digital wish gallery"
  });

  useEffect(() => {
    // Realtime Firestore Listener for Gallery Cards
    const unsub = onSnapshot(collection(db, 'gallery_cards'), (snapshot) => {
      const items: GalleryItem[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data && data.id) {
          items.push({
            id: data.id,
            title: data.title || 'Untitled Card',
            occasion: data.occasion || 'anniversary',
            description: data.description || '',
            tag: data.tag || 'Showcase Card',
            design: {
              ...data.design,
              aspectRatio: 'portrait' as const
            },
            createdAt: data.createdAt
          });
        }
      });
      
      // Sort newest first
      items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

      setGalleryItems(items);
      localStorage.setItem('preciouswishes_gallery_cache', JSON.stringify(items));
      setLoading(false);
    }, (err) => {
      console.warn('Gallery Firestore realtime error:', err);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const categories = [
    { id: 'all', label: 'All Showcases' },
    { id: 'anniversary', label: 'Anniversary & Romance' },
    { id: 'birthday', label: 'Birthdays' },
    { id: 'thankyou', label: 'Thank You' },
    { id: 'wedding', label: 'Weddings' },
    { id: 'christmas', label: 'Holidays' }
  ];

  const filteredItems = activeFilter === 'all'
    ? galleryItems
    : galleryItems.filter(item => item.occasion === activeFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 font-sans select-none animate-fadeIn">
      
      {/* HEADER HERO */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3.5 py-1 text-[10px] font-mono font-bold uppercase tracking-widest text-stone-600 border border-stone-200">
          <Heart size={12} className="text-amber-500" />
          <span>Curated E-Card Collection</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extralight tracking-tight text-stone-900 leading-tight">
          E-Card <span className="font-serif italic font-light text-stone-950">Gallery</span>
        </h1>
        <p className="text-sm font-light text-stone-500 leading-relaxed">
          Explore our collection of handcrafted digital e-cards. Every card features physical envelope opening physics, rich typography, and gentle musical soundscapes.
        </p>
      </div>

      {/* CATEGORY FILTERS */}
      {galleryItems.length > 0 && (
        <div className="flex flex-wrap justify-center items-center gap-2 border-b border-stone-200/60 pb-6">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveFilter(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition duration-150 cursor-pointer ${
                activeFilter === cat.id
                  ? 'bg-stone-950 text-white shadow-xs'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      )}

      {/* GALLERY GRID OR EMPTY STATE */}
      {loading ? (
        <div className="text-center py-20 space-y-4">
          <RefreshCw size={24} className="animate-spin mx-auto text-amber-500" />
          <p className="text-xs text-stone-400 font-mono">Loading gallery showcase...</p>
        </div>
      ) : galleryItems.length === 0 ? (
        /* CLEAN EMPTY STATE */
        <div className="max-w-md mx-auto bg-white border border-stone-200/80 rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-xs my-8">
          <div className="h-16 w-16 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-600">
            <Gift size={28} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-serif font-bold text-stone-950">No Gallery Cards Added Yet</h3>
            <p className="text-xs text-stone-500 font-light leading-relaxed">
              Explore our template collection or create your own custom greeting card.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/create"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-stone-950 hover:bg-stone-900 text-white px-6 py-3 text-xs font-bold transition cursor-pointer shadow-xs"
            >
              <PlusCircle size={14} className="text-amber-400" />
              <span>Create Your Own Card</span>
            </Link>
            <Link
              to="/templates"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 px-6 py-3 text-xs font-bold transition cursor-pointer"
            >
              <Eye size={14} />
              <span>Browse Templates</span>
            </Link>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 text-xs text-stone-400 font-light">
          No showcase cards found in category "{categories.find(c => c.id === activeFilter)?.label}".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map(item => (
            <div
              key={item.id}
              className="group bg-white border border-stone-200/80 rounded-3xl p-6 flex flex-col justify-between hover:border-amber-400/80 hover:shadow-[0_12px_32px_rgba(0,0,0,0.04)] transition-all duration-300 relative overflow-hidden"
            >
              <div className="space-y-4">
                {/* Header meta */}
                <div className="flex justify-between items-center text-[10px] font-mono text-stone-400">
                  <span className="inline-flex items-center gap-1 bg-stone-100 border border-stone-200 px-2.5 py-0.5 rounded-full text-stone-700 font-bold uppercase">
                    <Tag size={9} />
                    <span>{item.tag}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-stone-500 capitalize">
                    <Music size={10} className="text-amber-500" />
                    <span>{item.design?.musicTrack || 'Acoustic'} Soundscape</span>
                  </span>
                </div>

                {/* Title & description */}
                <div>
                  <h3 className="text-lg font-serif font-bold text-stone-950 group-hover:text-amber-700 transition">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-stone-500 font-light mt-1 leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>

                {/* Visual Card Frame */}
                <div
                  onClick={() => setSelectedPreviewCard(item.design)}
                  className="w-full aspect-[5/7] max-h-72 rounded-2xl border border-stone-200 p-4 flex flex-col justify-center items-center text-center cursor-pointer relative overflow-hidden shadow-inner group-hover:scale-[1.01] transition-transform duration-300"
                  style={{
                    background: item.design?.backgroundImage
                      ? `url('${item.design.backgroundImage}') center/cover`
                      : (item.design?.backgroundGradient || item.design?.backgroundColor || '#fffdfa')
                  }}
                >
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition duration-300" />
                  <div className="relative z-10 space-y-1 p-3 rounded-xl bg-white/90 backdrop-blur-xs border border-stone-200/80 shadow-md max-w-[85%]">
                    <p className="text-xs font-serif font-bold text-stone-900 line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-stone-500 font-sans italic">
                      Click to test envelope preview
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-6 border-t border-stone-100 mt-6 flex items-center gap-2">
                <button
                  onClick={() => setSelectedPreviewCard(item.design)}
                  className="flex-1 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 py-2.5 px-3 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Eye size={13} />
                  <span>Open Preview</span>
                </button>

                <button
                  onClick={() => {
                    sessionStorage.setItem('preciouswishes_custom_design', JSON.stringify(item.design));
                    navigate('/create');
                  }}
                  className="flex-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 py-2.5 px-3 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <span>Customize</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULLSCREEN INTERACTIVE PREVIEW MODAL */}
      {selectedPreviewCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl bg-[#fffdfa] border border-stone-200 rounded-3xl p-6 sm:p-8 space-y-6 relative max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center border-b border-stone-200/60 pb-4">
              <div>
                <h3 className="text-base font-bold font-serif text-stone-950">Interactive Showcase Preview</h3>
                <p className="text-xs text-stone-500 font-light">Experience 3D envelope opening & audio soundscape</p>
              </div>
              <button
                onClick={() => setSelectedPreviewCard(null)}
                className="rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 p-2 text-xs font-bold transition cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex justify-center items-center py-4">
              <CardOpeningSimulation design={selectedPreviewCard} readOnly={true} />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
              <button
                onClick={() => setSelectedPreviewCard(null)}
                className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-50 transition cursor-pointer"
              >
                Close Window
              </button>
              <button
                onClick={() => {
                  sessionStorage.setItem('preciouswishes_custom_design', JSON.stringify(selectedPreviewCard));
                  setSelectedPreviewCard(null);
                  navigate('/create');
                }}
                className="rounded-xl bg-amber-400 hover:bg-amber-300 px-5 py-2 text-xs font-bold text-stone-950 transition cursor-pointer flex items-center gap-1.5"
              >
                <span>Customize This Card</span>
                <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

