import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, Clock, ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogPosts';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { BlogCardSkeleton } from '../components/common/Skeleton';

export default function Blog() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 200);
    return () => clearTimeout(timer);
  }, []);
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "The PreciousWishes Blog",
      "description": "Read creative insights from the PreciousWishes editorial team. Learn how to write heartfelt wishes, select perfect soundscapes, and design unforgettable digital eCards.",
      "url": "https://preciouswishes.com/blog",
      "blogPost": BLOG_POSTS.map(post => ({
        "@type": "BlogPosting",
        "headline": post.title,
        "description": post.description,
        "url": `https://preciouswishes.com/blog/${post.slug}`,
        "datePublished": post.date,
        "author": {
          "@type": "Person",
          "name": post.author
        }
      }))
    },
    {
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
        }
      ]
    }
  ];

  useDocumentMetadata({
    title: "Greeting Card Etiquette, Design & Audio Blog",
    description: "Read creative insights from the PreciousWishes editorial team. Learn how to write heartfelt wishes, select perfect soundscapes, and design unforgettable digital eCards.",
    keywords: "ecard blog, greeting card guide, birthday wishes guide, how to write card wish, digital ecard tips, girlfriend day card message",
    canonicalUrl: "https://preciouswishes.com/blog",
    structuredData
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 font-sans select-none animate-fadeIn">
      
      {/* HEADER */}
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-[9px] font-mono font-bold uppercase tracking-widest text-stone-500 border border-stone-200/40">
          <BookOpen size={10} className="text-stone-500" />
          <span>Insights & Inspiration</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extralight tracking-tight text-stone-900 leading-tight font-sans">
          The PreciousWishes <span className="font-serif italic font-light text-stone-950">Blog</span>
        </h1>
        <p className="text-sm font-light text-stone-500 leading-relaxed">
          Explore articles on digital design psychology, how to structure heartfelt wishes for loved ones, and the power ofSkouemorphic virtual gifts.
        </p>
      </div>

      {/* ARTICLES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <BlogCardSkeleton key={`blog_skel_${idx}`} />
          ))
        ) : (
          BLOG_POSTS.map((post) => (
            <article 
              key={post.slug} 
              className="group border border-stone-150 rounded-3xl bg-white p-6.5 flex flex-col justify-between items-start transition-all duration-200 hover:border-stone-300 hover:shadow-[0_12px_30px_rgba(0,0,0,0.02)] h-[320px] relative overflow-hidden"
            >
              <div className="space-y-4 w-full">
                {/* Meta row */}
                <div className="flex items-center gap-3 text-[10px] font-mono text-stone-400">
                  <span className="bg-stone-100 border border-stone-200 px-2.5 py-0.5 rounded-full text-stone-600 font-bold uppercase">
                    {post.category}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={10} />
                    <span>{post.date}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={10} />
                    <span>{post.readTime}</span>
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-stone-950 group-hover:text-stone-850 transition duration-150 font-serif leading-tight">
                    {post.title}
                  </h3>
                  <p className="text-xs text-stone-500 font-light leading-relaxed line-clamp-3">
                    {post.description}
                  </p>
                </div>
              </div>

              <div className="w-full pt-4 border-t border-stone-50 flex items-center justify-between">
                <span className="text-[10px] text-stone-400 font-light italic">By {post.author.split(',')[0]}</span>
                
                <Link
                  to={`/blog/${post.slug}`}
                  className="text-xs font-bold text-stone-950 inline-flex items-center gap-1 hover:gap-1.5 transition-all duration-150"
                >
                  <span>Read Full Article</span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            </article>
          ))
        )}
      </div>

    </div>
  );
}
