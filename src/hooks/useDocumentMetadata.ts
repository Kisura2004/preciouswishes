import { useEffect } from 'react';

interface MetadataProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalUrl?: string;
  structuredData?: Record<string, any> | Array<Record<string, any>>;
  ogImage?: string;
  ogType?: string;
}

export function useDocumentMetadata({
  title,
  description,
  keywords,
  canonicalUrl,
  structuredData,
  ogImage = 'https://preciouswishes.com/preview-banner.png',
  ogType = 'website'
}: MetadataProps) {
  useEffect(() => {
    // 1. Set document title
    document.title = `${title} | PreciousWishes`;

    // 2. Set meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', description);

    // 2b. Set meta keywords for search engines
    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.setAttribute('name', 'keywords');
      document.head.appendChild(metaKeywords);
    }
    const defaultKeywords = "free E card generator, free wish sender, free e card, free e wish, birthday wishes, mothers day, free e-cards, ecard maker, birthday wishes e-card, free online e-card maker, digital greeting card generator, send free e-card, e-wish card, free birthday e-cards, custom greeting cards with music";
    metaKeywords.setAttribute('content', keywords || defaultKeywords);

    // 3. Set canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    const cleanPath = window.location.pathname === '/' ? '' : window.location.pathname.replace(/\/+$/, '');
    const currentUrl = canonicalUrl || `https://preciouswishes.com${cleanPath || '/'}`;
    canonical.setAttribute('href', currentUrl);

    // 4. Set Open Graph & Twitter URLs
    let ogTypeTag = document.querySelector('meta[property="og:type"]');
    if (!ogTypeTag) {
      ogTypeTag = document.createElement('meta');
      ogTypeTag.setAttribute('property', 'og:type');
      document.head.appendChild(ogTypeTag);
    }
    ogTypeTag.setAttribute('content', ogType);

    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement('meta');
      ogTitle.setAttribute('property', 'og:title');
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute('content', `${title} | PreciousWishes`);

    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) {
      ogDesc = document.createElement('meta');
      ogDesc.setAttribute('property', 'og:description');
      document.head.appendChild(ogDesc);
    }
    ogDesc.setAttribute('content', description);

    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', currentUrl);

    let twUrl = document.querySelector('meta[property="twitter:url"]');
    if (!twUrl) {
      twUrl = document.createElement('meta');
      twUrl.setAttribute('property', 'twitter:url');
      document.head.appendChild(twUrl);
    }
    twUrl.setAttribute('content', currentUrl);

    let ogImg = document.querySelector('meta[property="og:image"]');
    if (!ogImg) {
      ogImg = document.createElement('meta');
      ogImg.setAttribute('property', 'og:image');
      document.head.appendChild(ogImg);
    }
    ogImg.setAttribute('content', ogImage);

    // 5. Inject Structured Data (JSON-LD)
    let scriptJsonLd = document.getElementById('json-ld-structured-data') as HTMLScriptElement | null;
    const finalSchema = structuredData || getDefaultSchema(title, description, currentUrl);
    if (scriptJsonLd) {
      scriptJsonLd.textContent = JSON.stringify(finalSchema);
    } else {
      scriptJsonLd = document.createElement('script');
      scriptJsonLd.id = 'json-ld-structured-data';
      scriptJsonLd.type = 'application/ld+json';
      scriptJsonLd.textContent = JSON.stringify(finalSchema);
      document.head.appendChild(scriptJsonLd);
    }
  }, [title, description, keywords, canonicalUrl, structuredData, ogImage, ogType]);
}

function getDefaultSchema(title: string, description: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": title,
    "description": description,
    "url": url,
    "publisher": {
      "@type": "Organization",
      "name": "PreciousWishes",
      "logo": {
        "@type": "ImageObject",
        "url": "https://preciouswishes.com/logo.png"
      }
    }
  };
}
