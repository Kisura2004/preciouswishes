import React, { createContext, useContext, useState, useEffect } from 'react';
import { QuickTemplate } from '../constants';
import { db, doc, getDoc, collection, getDocs } from '../lib/firebase';

export interface SiteBranding {
  siteName: string;
  tagline: string;
  logoSvg: string;
  faviconSvg: string;
}

export interface CustomElement {
  id: string;
  label: string;
  emoji: string;
  category: string;
  imageSrc?: string | null;
  createdAt?: string;
}

export interface SiteConfigState {
  branding: SiteBranding;
  templates: QuickTemplate[];
  elements: CustomElement[];
  stats?: {
    totalSharedCards: number;
    customTemplatesCount: number;
    customElementsCount: number;
    adminUsersCount: number;
  };
}

interface SiteConfigContextType {
  siteConfig: SiteConfigState;
  loading: boolean;
  refreshSiteConfig: () => Promise<void>;
}

const DEFAULT_BRANDING: SiteBranding = {
  siteName: 'PreciousWishes',
  tagline: 'Digital Greeting Cards & Personalized Wishes',
  logoSvg: '',
  faviconSvg: '',
};

const SiteConfigContext = createContext<SiteConfigContextType>({
  siteConfig: {
    branding: DEFAULT_BRANDING,
    templates: [],
    elements: [],
  },
  loading: false,
  refreshSiteConfig: async () => {},
});

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [siteConfig, setSiteConfig] = useState<SiteConfigState>({
    branding: DEFAULT_BRANDING,
    templates: [],
    elements: [],
  });
  const [loading, setLoading] = useState<boolean>(true);

  const fetchConfig = async () => {
    // Read local cache first for instant initial load
    let localBranding = DEFAULT_BRANDING;
    let localTemplates: any[] = [];
    let localElements: any[] = [];

    const cached = localStorage.getItem('preciouswishes_site_config');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed.branding) localBranding = { ...DEFAULT_BRANDING, ...parsed.branding };
        if (Array.isArray(parsed.templates)) localTemplates = parsed.templates;
        if (Array.isArray(parsed.elements)) localElements = parsed.elements;
      } catch (e) {
        console.warn('Invalid cached site config:', e);
      }
    }

    // 1. Try Firebase Firestore directly for real-time worldwide state
    let fsBranding: any = null;
    let firestoreTemplates: any[] = [];
    let firestoreElements: any[] = [];
    let fsFetched = false;

    try {
      const docRef = doc(db, 'site_config', 'main');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        fsBranding = docSnap.data().branding || null;
      }

      const templatesSnap = await getDocs(collection(db, 'templates'));
      templatesSnap.forEach((d) => firestoreTemplates.push(d.data()));

      const elementsSnap = await getDocs(collection(db, 'elements'));
      elementsSnap.forEach((d) => firestoreElements.push(d.data()));

      fsFetched = true;
    } catch (fbErr) {
      console.warn('Firebase Firestore fetch warning:', fbErr);
    }

    // 2. Try express backend /api/site-config fallback
    let apiBranding: any = null;
    let apiTemplates: any[] = [];
    let apiElements: any[] = [];

    try {
      const res = await fetch('/api/site-config');
      if (res.ok) {
        const data = await res.json();
        if (data.branding) apiBranding = data.branding;
        if (Array.isArray(data.templates)) apiTemplates = data.templates;
        if (Array.isArray(data.elements)) apiElements = data.elements;
      }
    } catch (err) {
      console.warn('API site config fetch skipped/failed:', err);
    }

    // Merge templates & elements (Firestore takes priority if fetched, with local/API fallbacks)
    let finalTemplates: any[] = [];
    if (fsFetched && firestoreTemplates.length > 0) {
      finalTemplates = firestoreTemplates;
    } else if (apiTemplates.length > 0) {
      const map = new Map<string, any>();
      [...localTemplates, ...apiTemplates, ...firestoreTemplates].forEach((t) => {
        if (t && t.id) map.set(t.id, t);
      });
      finalTemplates = Array.from(map.values());
    } else {
      const map = new Map<string, any>();
      [...localTemplates, ...firestoreTemplates].forEach((t) => {
        if (t && t.id) map.set(t.id, t);
      });
      finalTemplates = Array.from(map.values());
    }

    let finalElements: any[] = [];
    if (fsFetched && firestoreElements.length > 0) {
      finalElements = firestoreElements;
    } else {
      const map = new Map<string, any>();
      [...localElements, ...apiElements, ...firestoreElements].forEach((el) => {
        if (el && el.id) map.set(el.id, el);
      });
      finalElements = Array.from(map.values());
    }

    const finalBranding = {
      ...DEFAULT_BRANDING,
      ...(fsBranding || apiBranding || localBranding || {})
    };

    const mergedConfig: SiteConfigState = {
      branding: finalBranding,
      templates: finalTemplates,
      elements: finalElements,
      stats: {
        totalSharedCards: 0,
        customTemplatesCount: finalTemplates.length,
        customElementsCount: finalElements.length,
        adminUsersCount: 1
      }
    };

    setSiteConfig(mergedConfig);
    localStorage.setItem('preciouswishes_site_config', JSON.stringify(mergedConfig));

    if (finalBranding.faviconSvg) {
      updateFavicon(finalBranding.faviconSvg);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const updateFavicon = (faviconContent: string) => {
    try {
      let iconUrl = faviconContent;
      if (faviconContent.startsWith('<svg')) {
        const encoded = encodeURIComponent(faviconContent);
        iconUrl = `data:image/svg+xml,${encoded}`;
      }

      let faviconLink = document.querySelector("link[rel='icon']") as HTMLLinkElement;
      if (!faviconLink) {
        faviconLink = document.createElement('link');
        faviconLink.rel = 'icon';
        document.head.appendChild(faviconLink);
      }
      faviconLink.href = iconUrl;
    } catch (e) {
      console.warn('Could not update favicon element:', e);
    }
  };

  return (
    <SiteConfigContext.Provider value={{ siteConfig, loading, refreshSiteConfig: fetchConfig }}>
      {children}
    </SiteConfigContext.Provider>
  );
};

export const useSiteConfig = () => useContext(SiteConfigContext);

