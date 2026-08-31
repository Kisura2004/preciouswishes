import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CatHeartLogo } from './components/CatHeartLogo';
import { SiteConfigProvider } from './context/SiteConfigContext';

// Custom routing components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Create from './pages/Create';
import Templates from './pages/Templates';
import TemplateCategory from './pages/TemplateCategory';
import Pricing from './pages/Pricing';
import About from './pages/About';
import Contact from './pages/Contact';
import FAQ from './pages/FAQ';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Gallery from './pages/Gallery';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

// Core types & utilities
import { CardDesign } from './types';
import { deserializeCard } from './utils';
import CardWorkspace from './components/CardWorkspace';
import CardOpeningSimulation from './components/CardOpeningSimulation';
import { db, doc, getDoc } from './lib/firebase';

export default function App() {
  // Synchronous initial check to see if landing on a shared card URL
  const [isLoadingCard, setIsLoadingCard] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const searchParams = new URLSearchParams(window.location.search);
    let shareId = searchParams.get('c');
    let cardParam = searchParams.get('card');

    if (!shareId) {
      const pathname = window.location.pathname;
      const pathParts = pathname.split('/').filter(Boolean);
      if ((pathParts[0] === 'c' || pathParts[0] === 'v') && pathParts[1]) {
        shareId = pathParts[1];
      }
    }

    if (!shareId && !cardParam && window.location.hash) {
      const hashContent = window.location.hash.substring(1);
      const hashParams = new URLSearchParams(hashContent);
      shareId = hashParams.get('c');
      cardParam = hashParams.get('card');
    }

    return Boolean(shareId || cardParam);
  });

  // Receiver Mode Detection (When landing on generated URL link)
  const [isReceiverMode, setIsReceiverMode] = useState<boolean>(false);
  const [canvasOption, setCanvasOption] = useState<'flat' | '3D'>('3D');
  const [customAlert, setCustomAlert] = useState<{ message: string; title?: string } | null>(null);
  
  const [design, setDesign] = useState<CardDesign>({
    occasion: 'birthday',
    backgroundColor: '#ffffff',
    elements: []
  });

  // Check on load if 'card' or 'c' query parameter or hash exists (e.g. for e-card recipient view)
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    let shareId = searchParams.get('c');
    let cardParam = searchParams.get('card');
    let viewParam = searchParams.get('view');

    // Check if path is /c/xyz or /v/xyz
    if (!shareId) {
      const pathname = window.location.pathname;
      const pathParts = pathname.split('/').filter(Boolean);
      if ((pathParts[0] === 'c' || pathParts[0] === 'v') && pathParts[1]) {
        shareId = pathParts[1];
      }
    }

    // Fallback to parsing hash fragment (prevents URI_TOO_LONG for large payloads)
    if (!shareId && !cardParam && window.location.hash) {
      const hashContent = window.location.hash.substring(1);
      const hashParams = new URLSearchParams(hashContent);
      shareId = hashParams.get('c');
      cardParam = hashParams.get('card');
      viewParam = hashParams.get('view');
    }

    if (shareId) {
      // 1. Try fetching from Firebase Firestore directly first
      getDoc(doc(db, 'shared_cards', shareId))
        .then((docSnap) => {
          if (docSnap.exists() && docSnap.data().design) {
            setDesign(docSnap.data().design);
            setIsReceiverMode(true);
            if (viewParam === 'flat' || viewParam === '3D') {
              setCanvasOption(viewParam as 'flat' | '3D');
            }
            return;
          }
          // 2. Fallback to express server endpoint
          return fetch(`/api/share/${shareId}`)
            .then((res) => {
              if (!res.ok) throw new Error("Shared card not found");
              return res.json();
            })
            .then((data) => {
              if (data && data.design) {
                setDesign(data.design);
                setIsReceiverMode(true);
                if (viewParam === 'flat' || viewParam === '3D') {
                  setCanvasOption(viewParam as 'flat' | '3D');
                }
              } else {
                throw new Error("Invalid card payload");
              }
            });
        })
        .catch((err) => {
          console.error("Failed to load shared card from server/firestore, attempting hash fallback:", err);
          
          // Attempt hash fallback if link contains embedded card payload fragment
          const currentHash = window.location.hash ? new URLSearchParams(window.location.hash.substring(1)).get('card') : null;
          const currentQuery = searchParams.get('card');
          const fallbackParam = currentHash || currentQuery || cardParam;

          if (fallbackParam) {
            const decoded = deserializeCard(fallbackParam);
            if (decoded) {
              setDesign(decoded);
              setIsReceiverMode(true);
              if (viewParam === 'flat' || viewParam === '3D') {
                setCanvasOption(viewParam as 'flat' | '3D');
              }
              return;
            }
          }

          setIsReceiverMode(true);
          setCustomAlert({
            title: "Greeting Card Not Found",
            message: "We were unable to retrieve your customized card. The link might be expired or incomplete."
          });
        })
        .finally(() => {
          setIsLoadingCard(false);
        });
    } else if (cardParam) {
      const decoded = deserializeCard(cardParam);
      if (decoded) {
        setDesign(decoded);
        setIsReceiverMode(true);

        if (viewParam === 'flat' || viewParam === '3D') {
          setCanvasOption(viewParam as 'flat' | '3D');
        }
      } else {
        setIsReceiverMode(true);
        setCustomAlert({
          title: "Invalid Card Link",
          message: "The card link appears to be corrupted or incomplete."
        });
      }
      setIsLoadingCard(false);
    } else {
      setIsLoadingCard(false);
    }
  }, []);

  // Display opening/loading animation while fetching shared card data
  if (isLoadingCard) {
    return (
      <div className="min-h-screen bg-[#fffdfa] flex flex-col items-center justify-center p-6 text-center select-none relative overflow-hidden">
        {/* Subtle ambient radial glow background */}
        <div className="absolute inset-0 bg-gradient-to-b from-amber-50/70 via-rose-50/30 to-stone-50/90 pointer-events-none" />
        
        <div className="relative z-10 max-w-sm mx-auto flex flex-col items-center gap-6 animate-fadeIn">
          {/* Pulsing seal icon */}
          <div className="relative">
            <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-amber-300 via-rose-300 to-amber-400 opacity-50 blur-md animate-pulse" />
            <div className="relative bg-white border border-stone-200/80 p-5 rounded-3xl shadow-xl flex items-center justify-center">
              <CatHeartLogo size={52} />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-serif font-bold text-stone-900 tracking-tight">
              Unfolding Your E-Card...
            </h2>
            <p className="text-xs text-stone-500 font-light max-w-xs mx-auto leading-relaxed">
              Retrieving your custom greeting message, music, and envelope animation...
            </p>
          </div>

          {/* Shimmer loading progress line */}
          <div className="w-48 h-1.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200/80 shadow-inner">
            <div className="h-full bg-gradient-to-r from-amber-400 via-rose-400 to-amber-500 rounded-full animate-pulse w-full" />
          </div>
        </div>
      </div>
    );
  }

  // Recipient Receiver Mode Layout
  if (isReceiverMode) {
    return (
      <div id="preciouswishes_receiver_app" className="min-h-screen text-[#4b2a33] flex flex-col font-sans selection:bg-amber-100 bg-[#fffdfa] overflow-x-hidden relative">
        
        {/* Minimalist Top Bar for Recipient with direct redirect to original website */}
        <header className="absolute top-0 left-0 right-0 bg-white/90 backdrop-blur-md border-b border-stone-100 py-2.5 px-4 flex items-center justify-center z-40 transition-all select-none shadow-2xs">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              window.location.href = window.location.origin + window.location.pathname.split('?')[0];
            }}
            className="flex items-center gap-2 group hover:opacity-85 transition cursor-pointer p-1 rounded-xl"
            title="Go to PreciousWishes Homepage"
          >
            <CatHeartLogo size={30} />
            <span className="text-sm font-semibold tracking-tight text-stone-950 font-serif group-hover:text-amber-600 transition-colors">
              PreciousWishes
            </span>
          </a>
        </header>

        <main className="flex-1 w-full max-w-4xl mx-auto p-4 pt-20 sm:p-6 sm:pt-24 md:p-8 md:pt-28 flex flex-col items-center justify-center animate-fadeIn">
          {canvasOption === 'flat' ? (
            <div className="w-full max-w-xl flex flex-col items-center justify-center">
              <CardWorkspace design={design} readOnly={true} />
            </div>
          ) : (
            <CardOpeningSimulation design={design} onUpdateDesign={setDesign} readOnly={true} />
          )}

          {/* Direct CTA back to main app */}
          <div className="mt-8 text-center">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                window.location.href = window.location.origin + window.location.pathname.split('?')[0];
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold shadow-xs border border-stone-200 hover:border-amber-400 transition cursor-pointer"
            >
              <CatHeartLogo size={18} />
              <span>Create your own card on PreciousWishes &rarr;</span>
            </a>
          </div>
        </main>

        {/* CUSTOM ALERT WARNING MODAL FOR RECEIVING VIEW */}
        {customAlert && (
          <div className="fixed inset-0 z-55 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl animate-fadeIn">
              <h3 className="text-base font-bold text-stone-900 mb-2 font-serif">{customAlert.title || 'Information'}</h3>
              <p className="text-xs text-stone-600 leading-relaxed mb-5">
                {customAlert.message}
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => setCustomAlert(null)}
                  className="rounded-xl bg-stone-950 hover:bg-stone-900 px-5 py-2 text-xs font-bold text-white transition cursor-pointer"
                >
                  Dismiss Notice
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Standard Multi-Page Site Navigation Layout
  return (
    <SiteConfigProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#faf9f6] flex flex-col font-sans text-stone-850">
          
          {/* RESPONSIVE HEADER NAVIGATION */}
          <Navbar />

          {/* ACTIVE SUBPAGE COMPONENT CONTENT */}
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/create" element={<Create />} />
              <Route path="/c/:shareId" element={<Create />} />
              <Route path="/v/:shareId" element={<Create />} />
              <Route path="/templates" element={<Templates />} />
              <Route path="/templates/:category" element={<TemplateCategory />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/pricing" element={<Templates />} />
              <Route path="/about" element={<Home />} />
              <Route path="/contact" element={<Home />} />
              <Route path="/faq" element={<Home />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>

          {/* ORGANIZED SITE FOOTER */}
          <Footer />

        </div>
      </BrowserRouter>
    </SiteConfigProvider>
  );
}
