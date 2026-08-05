import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft, ArrowRight, User, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogPosts';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export default function BlogPost() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [activeFaqIdx, setActiveFaqIdx] = useState<number | null>(null);

  const post = BLOG_POSTS.find(p => p.slug === slug);

  if (!post) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-4 font-sans select-none">
        <h2 className="text-xl font-bold text-stone-900">Article Not Found</h2>
        <p className="text-xs text-stone-500 font-light">The blog article you are looking for does not exist or has been relocated.</p>
        <Link 
          to="/blog"
          className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 text-white px-5 py-2.5 text-xs font-bold"
        >
          <ArrowLeft size={12} />
          <span>Back to Blog</span>
        </Link>
      </div>
    );
  }

  // Create complete structured schema (BlogPosting, FAQPage, BreadcrumbList) for Google Search indexing
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.description,
    "url": `https://preciouswishes.com/blog/${post.slug}`,
    "datePublished": post.date,
    "author": {
      "@type": "Person",
      "name": post.author
    },
    "publisher": {
      "@type": "Organization",
      "name": "PreciousWishes",
      "url": "https://preciouswishes.com"
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://preciouswishes.com/blog/${post.slug}`
    }
  };

  const faqSchema = post.faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": post.faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  } : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://preciouswishes.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blog",
        "item": "https://preciouswishes.com/blog"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": post.title,
        "item": `https://preciouswishes.com/blog/${post.slug}`
      }
    ]
  };

  const structuredData = [articleSchema, breadcrumbSchema, ...(faqSchema ? [faqSchema] : [])];

  useDocumentMetadata({
    title: post.title,
    description: post.description,
    keywords: `${post.category.toLowerCase()}, ${post.title.toLowerCase()}, ecard blog, digital cards, wish messages, preciouswishes guide`,
    canonicalUrl: `https://preciouswishes.com/blog/${post.slug}`,
    ogType: "article",
    structuredData
  });

  const relatedPosts = BLOG_POSTS.filter(p => post.relatedSlugs.includes(p.slug));

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 font-sans select-none animate-fadeIn">
      
      {/* BACK LINK */}
      <div className="flex justify-start">
        <Link 
          to="/blog"
          className="text-xs font-bold text-stone-500 hover:text-stone-900 inline-flex items-center gap-1.5 transition"
        >
          <ArrowLeft size={13} />
          <span>Back to Articles</span>
        </Link>
      </div>

      {/* ARTICLE HEADER */}
      <header className="space-y-6 text-left border-b border-stone-150 pb-8">
        <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-50/50 border border-amber-200/20 px-3 py-1 rounded-full uppercase">
          {post.category} Collection
        </span>
        
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extralight tracking-tight text-stone-950 font-sans leading-tight">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500 font-light pt-2">
          <div className="flex items-center gap-1.5">
            <User size={13} className="text-stone-400" />
            <span>{post.author}</span>
          </div>
          <span className="text-stone-300">•</span>
          <div className="flex items-center gap-1.5">
            <Calendar size={13} className="text-stone-400" />
            <span>{post.date}</span>
          </div>
          <span className="text-stone-300">•</span>
          <div className="flex items-center gap-1.5">
            <Clock size={13} className="text-stone-400" />
            <span>{post.readTime}</span>
          </div>
        </div>
      </header>

      {/* RICH TEXT BODY CONTENT */}
      <article 
        className="prose prose-stone max-w-none text-stone-750 font-sans font-light leading-relaxed text-sm space-y-6"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* FAQS SECTION IN INDIVIDUAL POST */}
      {post.faqs.length > 0 && (
        <section className="border-t border-stone-200 pt-12 space-y-6">
          <div className="space-y-1">
            <HelpCircle size={20} className="text-stone-400" />
            <h3 className="text-sm font-bold text-stone-950 uppercase tracking-wider font-mono">
              Article Frequently Asked Questions
            </h3>
            <p className="text-xs text-stone-500 font-light">Further insights related to this article topic:</p>
          </div>

          <div className="space-y-3.5">
            {post.faqs.map((faq, idx) => {
              const isOpen = activeFaqIdx === idx;
              return (
                <div 
                  key={idx} 
                  className="border border-stone-150 rounded-2xl bg-white hover:border-stone-200/85 transition overflow-hidden"
                >
                  <button
                    onClick={() => setActiveFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left font-sans gap-4"
                  >
                    <h4 className="text-xs sm:text-sm font-bold text-stone-950">{faq.question}</h4>
                    <div className="text-stone-400 shrink-0">
                      {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 border-t border-stone-50 animate-fadeIn">
                      <p className="text-xs text-stone-605 leading-relaxed font-light">{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* RELATED POSTS SECTION */}
      {relatedPosts.length > 0 && (
        <section className="border-t border-stone-200 pt-12 space-y-6">
          <h3 className="text-sm font-bold text-stone-950 uppercase tracking-wider font-mono">
            Related Insights
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {relatedPosts.map((rel) => (
              <Link 
                key={rel.slug} 
                to={`/blog/${rel.slug}`}
                className="group p-5 border border-stone-150 hover:border-stone-250 bg-white rounded-2xl transition flex flex-col justify-between h-40"
              >
                <div className="space-y-1.5">
                  <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-widest">{rel.category}</span>
                  <h4 className="text-xs sm:text-sm font-bold text-stone-950 group-hover:text-stone-800 leading-snug">
                    {rel.title}
                  </h4>
                </div>
                <span className="text-[11px] font-bold text-stone-950 group-hover:translate-x-1 transition-all inline-flex items-center gap-1 pt-2">
                  <span>Read Article</span>
                  <ArrowRight size={11} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
