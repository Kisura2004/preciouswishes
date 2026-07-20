import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Sparkles, AlertCircle, HelpCircle } from 'lucide-react';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export default function Pricing() {
  useDocumentMetadata({
    title: "Simple, Transparent Pricing Plans",
    description: "Design and share digital cards 100% free with PreciousWishes. Unlock high-resolution PNG image downloads, procedural soundtracks, and personalized envelope customizers."
  });

  const tiers = [
    {
      name: "Standard Free",
      price: "$0",
      period: "forever",
      desc: "Perfect for sending heartfelt, immediate greetings with zero barriers.",
      features: [
        "Create unlimited flat greeting cards",
        "Add custom text blocks and stickers",
        "Access default background chimes",
        "Generate & copy stable share links",
        "100% ad-free, secure experience"
      ],
      cta: "Start Free Designing",
      primary: false
    },
    {
      name: "Premium Creator",
      price: "$3.99",
      period: "single card",
      desc: "For those seeking the ultimate sensory surprise with complete branding.",
      features: [
        "Everything in the Standard Free tier",
        "Upload custom audio MP3 tracks (1.5MB)",
        "3D folding physics preview mode",
        "HD PNG printable format downloads (3x scale)",
        "Place unlimited custom local photo layers",
        "Priority, ad-free rendering speed"
      ],
      cta: "Design Premium Card",
      primary: true
    },
    {
      name: "Enterprise Bundle",
      price: "$29",
      period: "month",
      desc: "For businesses, teams, and high-volume planners sending gratitude.",
      features: [
        "Create up to 500 premium cards/month",
        "Incorporate custom corporate logos",
        "Download vectors & editable raw templates",
        "Bulk email delivery pipelines",
        "Dedicated account design specialist",
        "Full analytics tracking reports"
      ],
      cta: "Contact Enterprise Support",
      primary: false
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 font-sans select-none animate-fadeIn">
      
      {/* HEADER SECTION */}
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-extralight tracking-tight text-stone-900 leading-tight">
          Simple, Transparent <span className="font-serif italic font-light text-stone-950">Pricing</span>
        </h1>
        <p className="text-sm font-light text-stone-500 leading-relaxed">
          Creating and sharing beautiful, ad-free flat cards remains 100% free. Upgrade only when you need high-resolution print downloads or specialized music.
        </p>
      </div>

      {/* PLANS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
        {tiers.map((tier, idx) => (
          <div
            key={idx}
            className={`rounded-3xl border p-8 flex flex-col justify-between items-stretch h-[500px] relative transition-all duration-200 ${
              tier.primary
                ? 'border-stone-900 bg-[#fffdfa] shadow-md ring-1 ring-stone-900'
                : 'border-stone-200 bg-white hover:border-stone-300'
            }`}
          >
            {tier.primary && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-stone-900 text-white px-4 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest">
                🌟 Most Popular
              </span>
            )}

            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-stone-950 uppercase tracking-wider font-mono">{tier.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extralight tracking-tight text-stone-950">{tier.price}</span>
                  {tier.period && <span className="text-xs text-stone-400 font-light">/ {tier.period}</span>}
                </div>
                <p className="text-xs text-stone-500 font-light leading-relaxed">{tier.desc}</p>
              </div>

              <div className="h-px bg-stone-100" />

              <ul className="space-y-3">
                {tier.features.map((feat, fIdx) => (
                  <li key={fIdx} className="flex gap-2.5 items-start text-xs text-stone-700 font-light">
                    <Check size={13} className="text-stone-900 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6">
              <Link
                to={tier.name.includes("Enterprise") ? "/contact" : "/create"}
                className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-3 text-xs font-bold transition duration-150 cursor-pointer ${
                  tier.primary
                    ? 'bg-stone-900 text-white hover:bg-stone-850 shadow-sm active:scale-98'
                    : 'bg-stone-50 border border-stone-250 hover:bg-stone-100 text-stone-800'
                }`}
              >
                {tier.primary && <Sparkles size={11} className="text-amber-300" />}
                <span>{tier.cta}</span>
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* DISCLOSURE FOOTER */}
      <div className="bg-stone-50 border border-stone-200/40 rounded-3xl p-6 flex gap-3 max-w-3xl mx-auto items-start">
        <AlertCircle size={15} className="text-stone-500 shrink-0 mt-0.5" />
        <p className="text-[11px] text-stone-500 leading-relaxed font-light">
          Note: Payment gateways are currently operating in sandbox/demonstration environment. All premium features, custom music uploads, and HD printable snapshots can be unlocked and experienced fully for test/evaluation purposes with zero actual transaction fees!
        </p>
      </div>

    </div>
  );
}
