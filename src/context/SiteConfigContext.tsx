import React, { createContext, useContext, useState, useEffect } from 'react';
import { QuickTemplate } from '../constants';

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

        // Update favicon dynamically if custom favicon is defined
        if (data.branding && data.branding.faviconSvg) {
          updateFavicon(data.branding.faviconSvg);
        }
        return;
      }
    } catch (err) {
      console.warn('Failed to load site config from API, falling back to local storage cache:', err);
    } finally {
      setLoading(false);
    }

    // Fallback to local storage if API call fails or is static host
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
