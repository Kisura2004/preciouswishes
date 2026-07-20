import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Shield, Music, Compass, Sparkles } from 'lucide-react';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export default function About() {
  useDocumentMetadata({
    title: "Our Story & Design Philosophy",
    description: "Learn about PreciousWishes.com, our design standards, commitment to ad-free eCards, skeuomorphic folding envelopes, and procedural sound synthesizers."
  });

  const values = [
    {
      icon: <Shield size={16} className="text-stone-700" />,
      title: "Privacy First",
      desc: "We never store cookies, tracker databases, or force you to sign up. Your designs are packaged safely in the share links, ensuring your sentiments remain strictly between you and your recipient."
    },
    {
      icon: <Heart size={16} className="text-rose-600" />,
      title: "No Aggressive Advertisements",
      desc: "Flashing banners, auto-playing video trackers, and popups ruin fragile emotional messages. That is why PreciousWishes remains 100% ad-free, visual-first, and high-contrast."
    },
    {
      icon: <Music size={16} className="text-amber-600" />,
      title: "Procedural Soundscapes",
      desc: "Our Web Audio synthesis engine dynamically outputs warm chimes and piano chords to settle the mind and ensure your card is read with deep, unhurried attention."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 font-sans select-none animate-fadeIn">
      
      {/* HEADER HERO */}
      <section className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-extralight tracking-tight text-stone-900 leading-tight">
          About <span className="font-serif italic font-light text-stone-950">PreciousWishes</span>
        </h1>
        <p className="text-base font-light text-stone-500 leading-relaxed">
          Reimagining digital greetings through beautiful physical-style physics, bespoke typography, and peaceful musical landscapes.
        </p>
      </section>

      {/* CORE PHILOSOPHY ARTICLE */}
      <section className="prose prose-stone max-w-none space-y-6 text-stone-800 leading-relaxed text-xs">
        <p className="text-sm font-light text-stone-550 leading-relaxed">
          The physical greeting card is an ancient and precious piece of human interaction. It holds texture, is sealed in an envelope, and represents deliberate, offline effort. Unfortunately, early web electronic cards turned this beautiful art into spam-ridden pages full of trackers, advertisements, and low-resolution graphics.
        </p>
        <p className="text-sm font-light text-stone-550 leading-relaxed">
          PreciousWishes was born out of a simple desire to restore craftsmanship to online greetings. By combining high-fidelity 3D skeuomorphic envelope opening physics with gentle background synthesizer melodies, we create an intimate digital space that matches the emotion and weight of physical delivery.
        </p>
      </section>

      {/* VALUES LIST */}
      <section className="space-y-6 border-y border-stone-200/50 py-12">
        <h3 className="text-sm font-bold text-stone-950 uppercase tracking-wider font-mono text-center sm:text-left">
          Our Foundation Pillars
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((val, idx) => (
            <div key={idx} className="space-y-3.5 bg-stone-50/50 p-6 border border-stone-150 rounded-2xl">
              <div className="h-10 w-10 rounded-xl bg-white border border-stone-200/60 flex items-center justify-center">
                {val.icon}
              </div>
              <h4 className="text-xs font-bold text-stone-950">{val.title}</h4>
              <p className="text-[11px] text-stone-500 leading-relaxed font-light">{val.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="text-center space-y-4">
        <h3 className="text-base font-bold text-stone-950 font-serif">Want to explore our beautiful designs?</h3>
        <p className="text-xs text-stone-500 font-light max-w-sm mx-auto leading-relaxed">
          Launch our card workspace and deliver a wonderful interactive folding package inside a custom virtual envelope.
        </p>
        <div className="pt-2">
          <Link
            to="/create"
            className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 text-white hover:bg-stone-900 px-8 py-3.5 text-xs font-bold transition shadow-xs cursor-pointer active:scale-97"
          >
            <Sparkles size={11} className="text-amber-300" />
            <span>Launch Card Studio</span>
          </Link>
        </div>
      </section>

    </div>
  );
}
