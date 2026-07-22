import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Mail, 
  ArrowRight, 
  Heart, 
  Music, 
  ShieldCheck, 
  Layers, 
  Share2, 
  HelpCircle,
  MessageSquare,
  Compass
} from 'lucide-react';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { OCCASIONS_LIST } from '../constants';
import EmojiImage from '../components/EmojiImage';

export default function Home() {
  const navigate = useNavigate();

  // Structured Data Schema for Search Results
  const homeSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "PreciousWishes - Design Beautiful 3D Greeting Cards Online",
    "description": "Design and send digital greeting cards inside an interactive 3D folding envelope with custom background music. Curated templates for birthdays, weddings, anniversaries, and more.",
    "url": window.location.origin,
    "potentialAction": {
      "@type": "CreateAction",
      "name": "Create a Greeting Card",
      "target": `${window.location.origin}/create`
    }
  };

  useDocumentMetadata({
    title: "Design Beautiful 3D Greeting Cards Online",
    description: "Design and send customized e-cards inside an interactive 3D folding envelope with custom background music. Curated templates for birthdays, holidays, and celebrations.",
    structuredData: homeSchema
  });

  const popularOccasions = OCCASIONS_LIST.filter(occ => occ.id !== 'custom').slice(0, 8);

  const steps = [
    {
      num: "01",
      title: "Select Your Occasion",
      desc: "Choose from birthday, wedding, apology, or blank layouts. Our templates are expertly designed with fine-tuned typography pairings."
    },
    {
      num: "02",
      title: "Customize with Love",
      desc: "Drag text blocks, place charming visual emoji stamps, paint the backdrop with gorgeous gradients, or even upload custom pictures."
    },
    {
      num: "03",
      title: "Select Synthesized Music",
      desc: "Activate organic synthesizer hums matching the mood, or upload your own favorite audio MP3 to make your greeting deeply personal."
    },
    {
      num: "04",
      title: "Deliver in 3D Physical-Style",
      desc: "Generate a perfectly lightweight shareable link. When opened, your recipient experiences opening a folding physical card inside a sliding envelope."
    }
  ];

  const faqs = [
    {
      question: "How do recipients open the cards?",
      answer: "When you share the generated link, the recipient opens a completely immersive, interactive page where they see an envelope slide open, revealing your double-sided folding greeting card accompanied by synthesized music. It works beautifully on both phones and computers!"
    },
    {
      question: "Do I need to pay or create an account to design cards?",
      answer: "No! Creating and sharing flat or basic 3D cards is 100% free and requires no account creation whatsoever. We believe genuine human connection should be completely frictionless."
    },
    {
      question: "Can I add my own background music track?",
      answer: "Absolutely! You can easily upload any MP3 or audio track under 1.5MB in our editor, or select from our gorgeous procedural chimes and classical piano synthesizers."
    },
    {
      question: "Are the cards printable?",
      answer: "Yes! In the editor, you can click 'Download (HD Image)' to capture a perfectly aligned side-by-side folding layout template ready to print on high-quality card stock."
    }
  ];

  const testimonials = [
    {
      name: "Charlyne Roberts",
      relation: "Sent an Anniversary card to her husband",
      quote: "My husband was traveling for business and I sent him a 3D-folding card with our wedding song playing in the background. He was absolutely blown away and said it was the sweetest digital surprise he's ever received."
    },
    {
      name: "Marcus K.",
      relation: "Created a Birthday card for his mom",
      quote: "My mom isn't very tech-savvy, but she opened the 3D link on her iPhone and it worked instantly. She watched the envelope fold and slide open three times just to see the animation! Highly recommend."
    }
  ];

  return (
    <div className="space-y-24 py-12 font-sans select-none overflow-x-hidden">
      
      {/* HERO SECTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 animate-fadeIn">
        
        <h1 className="text-5xl sm:text-7xl lg:text-8xl font-extralight tracking-tight text-stone-900 leading-[1.05] font-sans">
          Design beautifully.<br />
          <span className="font-serif italic font-light text-stone-950">Send thoughtfully.</span>
        </h1>
        
        <p className="text-base sm:text-lg lg:text-xl font-light text-stone-500 max-w-2xl mx-auto leading-relaxed">
          Create breathtaking, interactive digital greeting cards nested in a realistic 3D folding envelope, synchronized with comforting synthesized music. 
        </p>
        
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/create"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-stone-950 hover:bg-stone-900 text-white px-8 py-4 text-xs font-semibold tracking-wide transition active:scale-97 cursor-pointer shadow-md"
          >
            <span>Launch Card Studio</span>
            <ArrowRight size={13} className="text-stone-300" />
          </Link>
          <Link
            to="/templates"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-stone-100 hover:bg-stone-200/85 px-8 py-4 text-xs font-semibold text-stone-700 transition active:scale-97 cursor-pointer border border-stone-200/40"
          >
            <Compass size={13} className="text-stone-500" />
            <span>Browse Categories</span>
          </Link>
        </div>

        {/* Hero image placeholder or ambient presentation card mockup */}
        <div className="relative pt-8 max-w-4xl mx-auto">
          <div className="rounded-3xl border border-stone-200 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.03)] p-4 sm:p-6 overflow-hidden">
            <div className="bg-stone-50 rounded-2xl p-8 border border-stone-100 flex flex-col items-center justify-center min-h-[300px] gap-6 text-center">
              <div className="h-16 w-16 rounded-full bg-black flex items-center justify-center border border-stone-900 shadow-xl transition-transform hover:scale-110">
                <Heart size={26} className="text-yellow-400 fill-yellow-400 animate-pulse" />
              </div>
              <div className="space-y-1 max-w-md">
                <h3 className="text-base font-bold text-stone-950">Experience the 3D Folding Physics</h3>
                <p className="text-xs text-stone-500 font-light leading-relaxed">
                  Every card is sent inside a beautiful virtual parcel envelope. Click, slide, and open inside a realistic, audio-guided canvas designed to honor your recipient.
                </p>
              </div>
              <Link 
                to="/create"
                className="text-xs font-bold text-stone-900 border-b border-stone-950 hover:border-stone-400 transition pb-0.5"
              >
                Try the Editor & 3D Preview →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR OCCASIONS */}
      <section className="bg-white border-y border-stone-200/50 py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-xs uppercase tracking-widest font-bold text-stone-400 font-mono">Popular Occasions</h2>
            <p className="text-2xl sm:text-3xl font-extralight text-stone-950 font-sans">Craft cards for any celebratory moment</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {popularOccasions.map((occ) => (
              <button
                key={occ.id}
                onClick={() => navigate(`/create?occasion=${occ.id}`)}
                className="group relative border border-stone-150 rounded-3xl bg-white p-6 flex flex-col justify-between items-start text-left transition-all duration-200 hover:border-stone-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.02)] cursor-pointer active:scale-98 h-40 select-none overflow-hidden"
              >
                <div className="h-10 w-10 rounded-2xl bg-stone-50 border border-stone-100 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                  <EmojiImage
                    emoji={occ.icon}
                    className="h-5 w-5 pointer-events-none select-none"
                  />
                </div>

                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-stone-900 block font-sans">
                    {occ.label}
                  </span>
                  <span className="text-[10px] text-stone-400 font-light truncate block max-w-[140px]">
                    Customize template
                  </span>
                </div>

                <span className="absolute bottom-6 right-6 text-stone-300 group-hover:text-stone-950 group-hover:translate-x-1 transition-all text-xs font-bold font-mono">
                  →
                </span>
              </button>
            ))}
          </div>

          <div className="text-center pt-4">
            <Link 
              to="/templates"
              className="text-xs font-bold text-stone-750 hover:text-stone-950 inline-flex items-center gap-1 transition"
            >
              <span>Explore all pre-built card category pages</span>
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 border border-stone-150 rounded-3xl bg-white space-y-4">
          <div className="h-10 w-10 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center">
            <Heart size={16} className="text-rose-600" />
          </div>
          <h3 className="text-base font-bold text-stone-900 font-serif">100% Ad-Free Experience</h3>
          <p className="text-xs text-stone-500 font-light leading-relaxed">
            Unlike legacy greeting websites, we never ruin your delicate sentiments with flashing banners or spammy ads. Your card stays clean, pure, and high-contrast.
          </p>
        </div>

        <div className="p-8 border border-stone-150 rounded-3xl bg-white space-y-4">
          <div className="h-10 w-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center">
            <Music size={16} className="text-amber-600" />
          </div>
          <h3 className="text-base font-bold text-stone-900 font-serif">Procedural Audio Engine</h3>
          <p className="text-xs text-stone-500 font-light leading-relaxed">
            Enjoy organic synthesized soundtracks generated on-the-fly using Web Audio. Our tunes provide beautiful ambient comfort while staying lightweight.
          </p>
        </div>

        <div className="p-8 border border-stone-150 rounded-3xl bg-white space-y-4">
          <div className="h-10 w-10 rounded-2xl bg-stone-100 border border-stone-200/50 flex items-center justify-center">
            <ShieldCheck size={16} className="text-stone-700" />
          </div>
          <h3 className="text-base font-bold text-stone-900 font-serif">Zero Trackers, Pure Safety</h3>
          <p className="text-xs text-stone-500 font-light leading-relaxed">
            No signup forms, zero cookies, and no tracking databases. Your card layouts are packed securely in the URL to preserve your recipient's absolute privacy.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-stone-50 border-y border-stone-200/50 py-20 text-stone-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center space-y-2">
            <h2 className="text-xs uppercase tracking-widest font-bold text-stone-400 font-mono">The Flow</h2>
            <p className="text-2xl sm:text-3xl font-extralight text-stone-950 font-sans">Delivering sentiments in four steps</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, idx) => (
              <div key={idx} className="space-y-4 relative">
                <span className="text-4xl font-extralight font-mono text-stone-300 block">{step.num}</span>
                <h3 className="text-sm font-bold text-stone-950">{step.title}</h3>
                <p className="text-xs text-stone-500 font-light leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-xs uppercase tracking-widest font-bold text-stone-400 font-mono">Testimonials</h2>
          <p className="text-2xl sm:text-3xl font-extralight text-stone-950 font-sans">Loved by senders and receivers alike</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonials.map((test, idx) => (
            <div key={idx} className="p-8 border border-stone-150 rounded-3xl bg-white space-y-4 relative">
              <MessageSquare className="text-stone-200 absolute top-6 right-6" size={24} />
              <p className="text-xs text-stone-600 font-light italic leading-relaxed">
                "{test.quote}"
              </p>
              <div>
                <h4 className="text-xs font-bold text-stone-950">{test.name}</h4>
                <p className="text-[10px] text-stone-400 font-light">{test.relation}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-2">
          <HelpCircle className="mx-auto text-stone-300" size={24} />
          <h2 className="text-xs uppercase tracking-widest font-bold text-stone-400 font-mono">FAQ Help Center</h2>
          <p className="text-2xl sm:text-3xl font-extralight text-stone-950 font-sans">Common questions answered</p>
        </div>

        <div className="space-y-6">
          {faqs.map((faq, idx) => (
            <div key={idx} className="border-b border-stone-200 pb-6 space-y-2 text-left">
              <h3 className="text-sm font-bold text-stone-950">{faq.question}</h3>
              <p className="text-xs text-stone-500 font-light leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-stone-950 text-white p-8 sm:p-12 text-center space-y-6 shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 10%, transparent 11%)', backgroundSize: '24px 24px' }} />
          
          <span className="text-[9px] uppercase tracking-widest font-mono text-stone-400 font-bold block">Start Curating Your Wish Card</span>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extralight tracking-tight leading-tight max-w-2xl mx-auto font-serif">
            Ready to paint a beautiful smile on someone’s face today?
          </h2>
          
          <p className="text-xs text-stone-400 font-light max-w-md mx-auto leading-relaxed">
            Create an ad-free customized greeting card in under two minutes. No signups, no payment strings, just beautiful, heartfelt delivery.
          </p>

          <div className="pt-4">
            <Link
              to="/create"
              className="inline-flex items-center gap-2.5 rounded-full bg-white text-stone-950 px-8 py-4.5 text-xs font-bold hover:bg-stone-100 transition shadow-md cursor-pointer active:scale-95"
            >
              <div className="h-5 w-5 rounded-full bg-black flex items-center justify-center border border-stone-950 shadow-sm">
                <Heart size={10} className="text-yellow-400 fill-yellow-400" />
              </div>
              <span>Design Your Card Now</span>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
