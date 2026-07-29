import React from 'react';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export default function PrivacyPolicy() {
  useDocumentMetadata({
    title: "Privacy Policy & Zero Data Collection",
    description: "Read our privacy guidelines. PreciousWishes.com respects your absolute safety: zero registration, zero cookie tracking, and direct local client storage."
  });

  const lastUpdated = "July 2026";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 font-sans text-xs text-stone-700 leading-relaxed animate-fadeIn">
      <div className="border-b border-stone-200 pb-6 space-y-2 text-center sm:text-left">
        <h1 className="text-3xl font-extralight tracking-tight text-stone-900 font-sans">
          Privacy <span className="font-serif italic font-light text-stone-950">Policy</span>
        </h1>
        <p className="text-[10px] text-stone-400 font-mono">Last Updated: {lastUpdated}</p>
      </div>

      <section className="space-y-4">
        <p className="font-light">
          At PreciousWishes, accessible from preciouswishes.com, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by PreciousWishes and how we use it.
        </p>
        <p className="font-light">
          If you have additional questions or require more information about our Privacy Policy, do not hesitate to contact us.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-bold text-stone-950 font-sans">1. Zero Registration & User-Authored Content</h3>
        <p className="font-light">
          Unlike traditional services, PreciousWishes does not require registration, user accounts, or passwords. Any content you author (card titles, subtitles, custom text blocks, sticker configurations) is encoded directly inside the URL hash parameters using standard, lightweight Base64 algorithms. We do not store your customized cards on any server-side database unless you explicitly submit a custom feedback request.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-bold text-stone-950 font-sans">2. Log Files & Trackers</h3>
        <p className="font-light">
          PreciousWishes follows a standard procedure of using log files. These files log visitors when they visit websites. The information collected by log files includes internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and possibly the number of clicks. These are not linked to any information that is personally identifiable. The purpose of the information is for analyzing trends, administering the site, tracking users' movement on the website, and gathering demographic information.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-bold text-stone-950 font-sans">3. Advertising Partners (AdSense)</h3>
        <p className="font-light">
          Some of our advertisers on our site may use cookies and web beacons. Our advertising partners include Google AdSense. Third-party ad servers or ad networks use technologies like cookies, JavaScript, or Web Beacons that are used in their respective advertisements and links that appear on PreciousWishes, which are sent directly to users' browsers. They automatically receive your IP address when this occurs. These technologies are used to measure the effectiveness of their advertising campaigns and/or to personalize the advertising content that you see on websites that you visit.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-bold text-stone-950 font-sans">4. Safe Browsing & Anti-Deceptive Content Commitment</h3>
        <p className="font-light">
          PreciousWishes strictly complies with Google Safe Browsing policies. We NEVER prompt users to download executable software (.exe, .apk, .dmg, or installer scripts), nor do we host deceptive or phishing forms. Export features on PreciousWishes generate standard HTML5 canvas image files (.png) strictly within your local browser sandbox. We actively monitor and sanitize user-generated text to prevent social engineering or phishing misuse.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-bold text-stone-950 font-sans">5. Consent</h3>
        <p className="font-light">
          By using our website, you hereby consent to our Privacy Policy and agree to its terms.
        </p>
      </section>

    </div>
  );
}
