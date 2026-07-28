import { useEffect } from 'react';

interface MetadataProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalUrl?: string;
  structuredData?: Record<string, any>;
  ogImage?: string;
}

export function useDocumentMetadata({
  title,
  description,
  keywords,
  canonicalUrl,
  structuredData,
  ogImage = 'https://preciouswishes.com/preview-banner.png'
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
    const defaultKeywords = "E cars, E cards, free ecards, wishes, online wishes, free online wishes, e card maker, e wish maker, birthday wishes, wedding wishes, digital greeting cards, 3D greeting cards, custom greeting cards, precious wishes, preciouswishes, e-cards, electronic cards, virtual cards, 3D envelopes, virtual envelope";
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
    if (scriptJsonLd) {
      scriptJsonLd.textContent = JSON.stringify(structuredData || getDefaultSchema(title, description, currentUrl));
    } else {
      scriptJsonLd = document.createElement('script');
      scriptJsonLd.id = 'json-ld-structured-data';
      scriptJsonLd.type = 'application/ld+json';
      scriptJsonLd.textContent = JSON.stringify(structuredData || getDefaultSchema(title, description, currentUrl));
      document.head.appendChild(scriptJsonLd);
    }

    return () => {
      // Clean up JSON-LD script if needed (optional)
    };
  }, [title, description, canonicalUrl, structuredData, ogImage]);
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
