import React, { useState } from 'react';
import { Mail, Send, CheckCircle, HelpCircle } from 'lucide-react';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export default function Contact() {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: 'General Inquiry',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  useDocumentMetadata({
    title: "Contact Support & Creative Queries",
    description: "Get in touch with the PreciousWishes team. Send custom card feedback, report issues, or inquire about enterprise greeting solutions."
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.email || !formState.message) {
      return;
    }
    // Simulate API Submission
    setIsSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 font-sans select-none animate-fadeIn">
      
      {/* HEADER */}
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-extralight tracking-tight text-stone-900 leading-tight">
          Get in <span className="font-serif italic font-light text-stone-950">Touch</span>
        </h1>
        <p className="text-sm font-light text-stone-500 leading-relaxed">
          Have feedback on our 3D physics, want to suggest custom stickers, or require custom bulk greetings for your team? Send us a message directly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-4">
        
        {/* SUBMISSION FORM */}
        <div className="bg-white border border-stone-200/60 rounded-3xl p-6 sm:p-8 shadow-xs">
          {isSubmitted ? (
            <div className="h-full flex flex-col justify-center items-center text-center space-y-4 py-12 animate-fadeIn">
              <div className="h-12 w-12 rounded-full bg-emerald-50 border border-emerald-150 flex items-center justify-center text-emerald-600 shadow-inner">
                <CheckCircle size={20} className="animate-bounce" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-stone-950">Message Sent Safely!</h3>
                <p className="text-xs text-stone-500 font-light leading-relaxed max-w-xs">
                  Thank you for reaching out, {formState.name}. Our creative support editors will review your inquiry and reply via email within 24 hours.
                </p>
              </div>
              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setFormState({ name: '', email: '', subject: 'General Inquiry', message: '' });
                }}
                className="text-xs font-bold text-stone-900 border-b border-stone-950 hover:border-stone-400 transition pb-0.5"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400 block">Full Name</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Elena Roberts"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/20 px-4 py-3 text-xs outline-none focus:border-stone-900 focus:bg-white transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400 block">Email Address</label>
                <input
                  type="email"
                  required
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  placeholder="elena@example.com"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/20 px-4 py-3 text-xs outline-none focus:border-stone-900 focus:bg-white transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400 block">Topic Subject</label>
                <select
                  value={formState.subject}
                  onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/20 px-4 py-3 text-xs outline-none focus:border-stone-900 focus:bg-white transition"
                >
                  <option>General Inquiry</option>
                  <option>Sticker/Stamp Proposal</option>
                  <option>Technical Error / Audio Report</option>
                  <option>Enterprise & Bulk Licensing</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400 block">Your Message</label>
                <textarea
                  required
                  rows={4}
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="How can our creative team help you?"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/20 px-4 py-3 text-xs outline-none focus:border-stone-900 focus:bg-white transition resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-950 text-white hover:bg-stone-900 py-3 text-xs font-bold transition active:scale-97 cursor-pointer shadow-xs"
              >
                <Send size={12} />
                <span>Submit Message</span>
              </button>
            </form>
          )}
        </div>

        {/* SIDE BAR DETAILS */}
        <div className="flex flex-col justify-between py-2 space-y-8">
          <div className="space-y-5">
            <h3 className="text-sm font-bold text-stone-950 uppercase tracking-wider font-mono">
              📬 Contact Details
            </h3>
            
            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                <div className="h-10 w-10 rounded-xl bg-stone-50 border border-stone-150 flex items-center justify-center shrink-0">
                  <Mail size={15} className="text-stone-700" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-stone-950">Direct Email</h4>
                  <p className="text-xs text-stone-500 font-light mt-0.5">preciouswishes.contactus@gmail.com</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="h-10 w-10 rounded-xl bg-stone-50 border border-stone-150 flex items-center justify-center shrink-0">
                  <HelpCircle size={15} className="text-stone-700" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-stone-950">Mailing Address</h4>
                  <p className="text-xs text-stone-500 font-light mt-0.5 leading-relaxed">
                    PreciousWishes Media Inc.<br />
                    548 Market Street, Suite 89201<br />
                    San Francisco, CA 94104
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-stone-50 border border-stone-150 rounded-2xl space-y-2">
            <h4 className="text-xs font-bold text-stone-950">Did you check the FAQ?</h4>
            <p className="text-[11px] text-stone-500 leading-relaxed font-light">
              Many common queries regarding customized MP3 audio uploads, image sizing, and digital ecard presentation physics are already resolved inside our help section.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
