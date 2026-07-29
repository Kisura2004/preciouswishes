import React from 'react';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export default function TermsOfService() {
  useDocumentMetadata({
    title: "Terms of Service Agreement",
    description: "Read our standard terms and conditions of use. PreciousWishes.com establishes lightweight, safe rules of conduct for customized card generation."
  });

  const lastUpdated = "July 2026";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 font-sans text-xs text-stone-700 leading-relaxed animate-fadeIn">
      <div className="border-b border-stone-200 pb-6 space-y-2 text-center sm:text-left">
        <h1 className="text-3xl font-extralight tracking-tight text-stone-900 font-sans">
          Terms of <span className="font-serif italic font-light text-stone-950">Service</span>
        </h1>
        <p className="text-[10px] text-stone-400 font-mono">Last Updated: {lastUpdated}</p>
      </div>

      <section className="space-y-4">
        <p className="font-light">
          Welcome to PreciousWishes. These terms and conditions outline the rules and regulations for the use of PreciousWishes's Website, located at preciouswishes.com.
        </p>
        <p className="font-light">
          By accessing this website, we assume you accept these terms and conditions. Do not continue to use PreciousWishes if you do not agree to take all of the terms and conditions stated on this page.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-bold text-stone-950 font-sans">1. License and Permitted Use</h3>
        <p className="font-light">
          Unless otherwise stated, PreciousWishes and/or its licensors own the intellectual property rights for all material on PreciousWishes. All intellectual property rights are reserved. You may access this from PreciousWishes for your own personal use subjected to restrictions set in these terms and conditions.
        </p>
        <p className="font-light">
          You must not:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 font-light">
          <li>Republish material from PreciousWishes for direct commercial sale.</li>
          <li>Sell, rent, or sub-license raw digital components or card styles.</li>
          <li>Reproduce, duplicate, or copy raw audio synthesis engines for separate commercial apps.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-bold text-stone-950 font-sans">2. User Content & Prohibited Messages</h3>
        <p className="font-light">
          Because cards are encoded locally and shared via browser URL strings, you agree to not compose cards containing hate speech, threats, harassment, vulgarity, unauthorized pornography, or deceptive social engineering (such as phishing links, fake account verification prompts, or credential harvesting attempts). PreciousWishes retains the right to implement automatic filtering layers or block references to URLs hosting inappropriate material at our sole discretion.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-bold text-stone-950 font-sans">3. Disclaimer of Liability</h3>
        <p className="font-light">
          The materials on PreciousWishes's website are provided on an 'as is' basis. PreciousWishes makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
        </p>
      </section>

    </div>
  );
}
