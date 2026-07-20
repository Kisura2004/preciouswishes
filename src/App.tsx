import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Heart, Layout, Mail } from 'lucide-react';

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
import NotFound from './pages/NotFound';

// Core types & utilities
import { CardDesign, CardOccasion } from './types';
import { deserializeCard } from './utils';
import CardWorkspace from './components/CardWorkspace';
import CardOpeningSimulation from './components/CardOpeningSimulation';

export default function App() {
  // Receiver Mode Detection (When landing on generated URL link)
  const [isReceiverMode, setIsReceiverMode] = useState<boolean>(false);
  const [canvasOption, setCanvasOption] = useState<'flat' | '3D'>('3D');
  const [customAlert, setCustomAlert] = useState<{ message: string; title?: string } | null>(null);
  
  const [design, setDesign] = useState<CardDesign>({
    occasion: 'birthday',
    backgroundColor: '#ffffff',
    elements: []
  });

  // Check on load if 'card' query parameter or hash exists (e.g. for e-card recipient view)
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    let cardParam = searchParams.get('card');
    let viewParam = searchParams.get('view');

    // Fallback to parsing hash fragment (prevents URI_TOO_LONG for large payloads)
    if (!cardParam && window.location.hash) {
      const hashContent = window.location.hash.substring(1);
      const hashParams = new URLSearchParams(hashContent);
      cardParam = hashParams.get('card');
      viewParam = hashParams.get('view');
    }

    if (cardParam) {
      const decoded = deserializeCard(cardParam);
      if (decoded) {
        setDesign(decoded);
        setIsReceiverMode(true);

        if (viewParam === 'flat' || viewParam === '3D') {
          setCanvasOption(viewParam as 'flat' | '3D');
        }
      }
    }
  }, []);

  // Recipient Receiver Mode Layout
  if (isReceiverMode) {
    return (
      <div id="preciouswishes_receiver_app" className="min-h-screen text-[#4b2a33] flex flex-col font-sans selection:bg-amber-100 bg-[#fffdfa] overflow-x-hidden relative">
        
        {/* Minimalist Top Bar for Recipient */}
        <header className="absolute top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-stone-100 py-3 px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 z-40 transition-all select-none">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-stone-900 text-amber-200">
              <Heart size={13} fill="currentColor" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-stone-950 font-serif">
              PreciousWishes
            </span>
            <span className="text-[10px] bg-stone-100 text-stone-600 px-2.5 py-0.5 rounded-full font-medium border border-stone-200/30">
              Received
            </span>
          </div>

          {/* Mode Switch for Recipient */}
          <div className="flex bg-stone-100 p-1 rounded-full border border-stone-200/40">
            <button
              onClick={() => setCanvasOption('flat')}
              className={`rounded-full px-4 py-1 text-[11px] font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                canvasOption === 'flat'
                  ? 'bg-stone-900 text-white shadow-xs font-bold'
                  : 'text-stone-500 hover:text-stone-950'
              }`}
            >
              <Layout size={11} />
              <span>Flat Card View</span>
            </button>
            <button
              onClick={() => setCanvasOption('3D')}
              className={`rounded-full px-4 py-1 text-[11px] font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-1.5 ${
                canvasOption === '3D'
                  ? 'bg-stone-900 text-white shadow-xs font-bold'
                  : 'text-stone-500 hover:text-stone-950'
              }`}
            >
              <Mail size={11} />
              <span>3D Envelope View</span>
            </button>
          </div>

          <button
            onClick={() => {
              // Clean URL and redirect recipient to start designing their own card
              window.history.replaceState(null, '', window.location.pathname);
              setIsReceiverMode(false);
              setCanvasOption('flat');
              window.location.href = '/create';
            }}
            className="rounded-full bg-stone-950 hover:bg-stone-900 text-white text-[11px] font-bold px-4 py-1.5 transition-all shadow-xs active:scale-98 cursor-pointer flex items-center gap-1 border border-stone-850/10"
          >
            <span>Create your own card</span>
            <span className="text-amber-300 font-sans">✦</span>
          </button>
        </header>

        <main className="flex-1 w-full max-w-4xl mx-auto p-4 pt-24 sm:p-6 sm:pt-24 md:p-8 md:pt-28 flex flex-col items-center justify-center animate-fadeIn text-center">
          {canvasOption === 'flat' ? (
            <div className="w-full max-w-xl space-y-6">
              <CardWorkspace design={design} readOnly={true} />
              
              <div className="text-center pt-4 select-none">
                <p className="text-stone-400 text-[10px] tracking-wide uppercase font-mono font-bold">
                  Designed by a loved one
                </p>
                <p className="text-xs text-stone-500 font-light mt-1">
                  Enjoy this elegant visual layout. Tap "3D Envelope View" above to experience it with custom musical soundscapes.
                </p>
              </div>
            </div>
          ) : (
            <CardOpeningSimulation design={design} onUpdateDesign={setDesign} readOnly={true} />
          )}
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
    <BrowserRouter>
      <div className="min-h-screen bg-[#faf9f6] flex flex-col font-sans text-stone-850">
        
        {/* RESPONSIVE HEADER NAVIGATION */}
        <Navbar />

        {/* ACTIVE SUBPAGE COMPONENT CONTENT */}
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create" element={<Create />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/templates/:category" element={<TemplateCategory />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>

        {/* ORGANIZED SITE FOOTER */}
        <Footer />

      </div>
    </BrowserRouter>
  );
}
