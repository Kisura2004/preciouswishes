import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export default function NotFound() {
  useDocumentMetadata({
    title: "Page Not Found",
    description: "The page you are looking for does not exist on PreciousWishes.com."
  });

  return (
    <div className="max-w-md mx-auto py-24 px-4 text-center space-y-6 font-sans select-none animate-fadeIn">
      
      <div className="mx-auto h-16 w-16 rounded-3xl bg-stone-100 flex items-center justify-center border border-stone-200/50">
        <Mail size={24} className="text-stone-400 animate-pulse" />
      </div>

      <div className="space-y-2">
        <span className="text-[10px] font-mono font-bold tracking-widest text-stone-400 block uppercase">Error 404</span>
        <h1 className="text-3xl font-extralight text-stone-950 font-serif leading-tight">
          Page Not Found
        </h1>
        <p className="text-xs text-stone-550 leading-relaxed font-light">
          We couldn't locate the requested destination. The page may have been relocated or is temporarily offline.
        </p>
      </div>

      <div className="pt-2">
        <Link 
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 hover:bg-stone-900 text-white px-6 py-3 text-xs font-bold transition active:scale-97 shadow-xs"
        >
          <span>Return Home</span>
          <ArrowRight size={12} className="text-stone-300" />
        </Link>
      </div>

    </div>
  );
}
