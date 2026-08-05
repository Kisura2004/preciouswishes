import React, { createContext, useContext, useState, useEffect } from 'react';
import { QuickTemplate } from '../constants';
import { db, doc, getDoc, collection, getDocs, onSnapshot } from '../lib/firebase';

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
  updateFavicon: (faviconContent: string) => void;
}

const DEFAULT_BRANDING: SiteBranding = {
  siteName: 'PreciousWishes',
  tagline: 'Digital Greeting Cards & Personalized Wishes',
  logoSvg: '',
  faviconSvg: '',
};

const getInitialSiteConfig = (): SiteConfigState => {
  let branding = DEFAULT_BRANDING;
  let templates: QuickTemplate[] = [];
  let elements: CustomElement[] = [];

  try {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('preciouswishes_site_config');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.branding) {
          branding = { ...DEFAULT_BRANDING, ...parsed.branding };
        }
        if (Array.isArray(parsed.templates)) templates = parsed.templates;
        if (Array.isArray(parsed.elements)) elements = parsed.elements;
      }
    }
  } catch (e) {
    console.warn('Error reading initial site config from localStorage:', e);
  }

  return { branding, templates, elements };
};

const SiteConfigContext = createContext<SiteConfigContextType>({
  siteConfig: getInitialSiteConfig(),
  loading: false,
  refreshSiteConfig: async () => {},
  updateFavicon: () => {},
});

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [siteConfig, setSiteConfig] = useState<SiteConfigState>(getInitialSiteConfig);
  const [loading, setLoading] = useState<boolean>(true);

  const updateFavicon = (faviconContent: string) => {
    try {
      if (typeof document === 'undefined') return;

      let iconUrl = '';
      let type = 'image/svg+xml';

      const trimmed = (faviconContent || '').trim();

      if (!trimmed) {
        iconUrl = '/favicon.svg?v=goldheart';
        type = 'image/svg+xml';
      } else if (trimmed.startsWith('<') || trimmed.includes('<svg')) {
        const encoded = encodeURIComponent(trimmed);
        iconUrl = `data:image/svg+xml;charset=utf-8,${encoded}`;
        type = 'image/svg+xml';
      } else if (trimmed.startsWith('data:')) {
        iconUrl = trimmed;
        if (trimmed.startsWith('data:image/png')) type = 'image/png';
        else if (trimmed.startsWith('data:image/jpeg') || trimmed.startsWith('data:image/jpg')) type = 'image/jpeg';
        else if (trimmed.startsWith('data:image/svg+xml')) type = 'image/svg+xml';
        else type = 'image/png';
      } else {
        iconUrl = trimmed;
        if (trimmed.endsWith('.png')) type = 'image/png';
        else if (trimmed.endsWith('.jpg') || trimmed.endsWith('.jpeg')) type = 'image/jpeg';
        else type = 'image/svg+xml';
      }

      // Remove ALL existing favicon links to override static index.html icons completely
      const existingIcons = document.querySelectorAll("link[rel*='icon']");
      existingIcons.forEach((el) => el.remove());

      // Create new clean favicon link tag
      const link = document.createElement('link');
      link.rel = 'icon';
      link.type = type;
      link.href = iconUrl;
      document.head.appendChild(link);

      const shortcutLink = document.createElement('link');
      shortcutLink.rel = 'shortcut icon';
      shortcutLink.href = iconUrl;
      document.head.appendChild(shortcutLink);
    } catch (e) {
      console.warn('Could not update favicon element:', e);
    }
  };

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
      ...localBranding,
      ...apiBranding,
      ...fsBranding,
      logoSvg: (fsBranding?.logoSvg && fsBranding.logoSvg.trim()) ||
               (apiBranding?.logoSvg && apiBranding.logoSvg.trim()) ||
               (localBranding?.logoSvg && localBranding.logoSvg.trim()) ||
               DEFAULT_BRANDING.logoSvg,
      faviconSvg: (fsBranding?.faviconSvg && fsBranding.faviconSvg.trim()) ||
                  (apiBranding?.faviconSvg && apiBranding.faviconSvg.trim()) ||
                  (localBranding?.faviconSvg && localBranding.faviconSvg.trim()) ||
                  DEFAULT_BRANDING.faviconSvg,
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

    // Subscribe to real-time changes in Firestore
    const unsubBranding = onSnapshot(doc(db, 'site_config', 'main'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data && data.branding) {
          setSiteConfig((prev) => {
            const newBranding = {
              ...DEFAULT_BRANDING,
              ...prev.branding,
              ...data.branding,
              logoSvg: (data.branding.logoSvg && data.branding.logoSvg.trim()) || prev.branding.logoSvg || DEFAULT_BRANDING.logoSvg,
              faviconSvg: (data.branding.faviconSvg && data.branding.faviconSvg.trim()) || prev.branding.faviconSvg || DEFAULT_BRANDING.faviconSvg,
            };
            const updated = { ...prev, branding: newBranding };
            localStorage.setItem('preciouswishes_site_config', JSON.stringify(updated));
            if (newBranding.faviconSvg) updateFavicon(newBranding.faviconSvg);
            return updated;
          });
        }
      }
    }, (err) => console.warn('Realtime branding listener error:', err));

    const unsubTemplates = onSnapshot(collection(db, 'templates'), (querySnap) => {
      const liveTemplates: any[] = [];
      querySnap.forEach((d) => {
        if (d.data() && d.data().id) liveTemplates.push(d.data());
      });
      if (liveTemplates.length > 0) {
        setSiteConfig((prev) => {
          const updated = { ...prev, templates: liveTemplates };
          localStorage.setItem('preciouswishes_site_config', JSON.stringify(updated));
          return updated;
        });
      }
    }, (err) => console.warn('Realtime templates listener error:', err));

    const unsubElements = onSnapshot(collection(db, 'elements'), (querySnap) => {
      const liveElements: any[] = [];
      querySnap.forEach((d) => {
        if (d.data() && d.data().id) liveElements.push(d.data());
      });
      if (liveElements.length > 0) {
        setSiteConfig((prev) => {
          const updated = { ...prev, elements: liveElements };
          localStorage.setItem('preciouswishes_site_config', JSON.stringify(updated));
          return updated;
        });
      }
    }, (err) => console.warn('Realtime elements listener error:', err));

    return () => {
      unsubBranding();
      unsubTemplates();
      unsubElements();
    };
  }, []);

  return (
    <SiteConfigContext.Provider value={{ siteConfig, loading, refreshSiteConfig: fetchConfig, updateFavicon }}>
      {children}
    </SiteConfigContext.Provider>
  );
};

export const useSiteConfig = () => useContext(SiteConfigContext);

