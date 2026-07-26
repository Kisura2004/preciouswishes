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
    // 1. Try Firebase Firestore directly first for real-time worldwide state
    try {
      const docRef = doc(db, 'site_config', 'main');
      const docSnap = await getDoc(docRef);

      // Fetch templates from Firestore
      const templatesSnap = await getDocs(collection(db, 'templates'));
      const firestoreTemplates: any[] = [];
      templatesSnap.forEach((d) => firestoreTemplates.push(d.data()));

      // Fetch elements from Firestore
      const elementsSnap = await getDocs(collection(db, 'elements'));
      const firestoreElements: any[] = [];
      elementsSnap.forEach((d) => firestoreElements.push(d.data()));

      if (docSnap.exists() || firestoreTemplates.length > 0 || firestoreElements.length > 0) {
        const firestoreData = docSnap.exists() ? docSnap.data() : {};
        const mergedConfig = {
          branding: { ...DEFAULT_BRANDING, ...(firestoreData.branding || {}) },
          templates: firestoreTemplates.length > 0 ? firestoreTemplates : (firestoreData.templates || []),
          elements: firestoreElements.length > 0 ? firestoreElements : (firestoreData.elements || []),
          stats: {
            totalSharedCards: 0,
            customTemplatesCount: firestoreTemplates.length,
            customElementsCount: firestoreElements.length,
            adminUsersCount: 1
          }
        };

        setSiteConfig(mergedConfig);
        localStorage.setItem('preciouswishes_site_config', JSON.stringify(mergedConfig));

        if (mergedConfig.branding.faviconSvg) {
          updateFavicon(mergedConfig.branding.faviconSvg);
        }
        setLoading(false);
        return;
      }
    } catch (fbErr) {
      console.warn('Firebase Firestore fetch warning, attempting API fallback:', fbErr);
    }

    // 2. Fallback to express backend /api/site-config
    try {
      const res = await fetch('/api/site-config');
      if (res.ok) {
        const data = await res.json();
        const mergedConfig = {
          branding: { ...DEFAULT_BRANDING, ...(data.branding || {}) },
          templates: data.templates || [],
          elements: data.elements || [],
          stats: data.stats,
        };
        setSiteConfig(mergedConfig);
        localStorage.setItem('preciouswishes_site_config', JSON.stringify(mergedConfig));

        if (data.branding && data.branding.faviconSvg) {
          updateFavicon(data.branding.faviconSvg);
        }
        setLoading(false);
        return;
      }
    } catch (err) {
      console.warn('Failed to load site config from API, falling back to local storage cache:', err);
    } finally {
      setLoading(false);
    }

    // 3. Fallback to local storage if offline
    const cached = localStorage.getItem('preciouswishes_site_config');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        setSiteConfig(parsed);
        if (parsed.branding?.faviconSvg) {
          updateFavicon(parsed.branding.faviconSvg);
        }
      } catch (e) {
        console.error('Invalid cached site config:', e);
      }
    }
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

