import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import {
  loadBannerContent,
  loadContactContent,
  loadStudioContent,
  loadVideos,
  saveBannerContent,
  saveContactContent,
  saveStudioContent,
  saveVideos,
} from './data/defaults';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { StudioAboutPage } from './pages/StudioAboutPage';
import type {
  ContactContent,
  HeroBannerContent,
  PageRoute,
  PortfolioVideo,
  SiteContentData,
  StudioContent,
} from './types';

function parseHashRoute(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'studio' || hash === 'portfolio' || hash === 'contact' || hash === 'admin') {
    return hash;
  }
  return 'portfolio';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => parseHashRoute());
  const [videos, setVideos] = useState<PortfolioVideo[]>(() => loadVideos());
  const [studioContent, setStudioContent] = useState<StudioContent>(() => loadStudioContent());
  const [contactContent, setContactContent] = useState<ContactContent>(() => loadContactContent());
  const [bannerContent, setBannerContent] = useState<HeroBannerContent>(() => loadBannerContent());
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: (Partial<SiteContentData> & { hasPersistedData?: boolean }) | null) => {
        if (!active || !data || !data.hasPersistedData) return;
        if (Array.isArray(data.videos) && data.videos.length > 0) {
          setVideos(data.videos);
          saveVideos(data.videos);
        }
        if (data.studio) {
          setStudioContent(data.studio);
          saveStudioContent(data.studio);
        }
        if (data.contact) {
          setContactContent(data.contact);
          saveContactContent(data.contact);
        }
        if (data.banner) {
          setBannerContent(data.banner);
          saveBannerContent(data.banner);
        }
      })
      .catch(() => {
        // Keep local defaults/cache when backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const navigateTo = useCallback((nextRoute: PageRoute) => {
    setRoute(nextRoute);
    const targetHash = `#${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const persistAdminUpdate = useCallback(
    async (endpoint: string, payload: unknown) => {
      if (!adminToken) return;
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      if (response.status === 401) {
        setAdminToken(null);
        throw new Error('관리자 세션이 만료되었습니다. 다시 로그인해 주세요.');
      }
      if (!response.ok) {
        const err = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || '저장에 실패했습니다.');
      }
    },
    [adminToken],
  );

  const handleVideosChange = useCallback(
    async (nextVideos: PortfolioVideo[]) => {
      setVideos(nextVideos);
      saveVideos(nextVideos);
      await persistAdminUpdate('/api/admin/videos', { videos: nextVideos });
    },
    [persistAdminUpdate],
  );

  const handleStudioSave = useCallback(
    async (nextStudio: StudioContent) => {
      setStudioContent(nextStudio);
      saveStudioContent(nextStudio);
      await persistAdminUpdate('/api/admin/studio', nextStudio);
    },
    [persistAdminUpdate],
  );

  const handleContactSave = useCallback(
    async (nextContact: ContactContent) => {
      setContactContent(nextContact);
      saveContactContent(nextContact);
      await persistAdminUpdate('/api/admin/contact', nextContact);
    },
    [persistAdminUpdate],
  );

  const handleBannerSave = useCallback(
    async (nextBanner: HeroBannerContent) => {
      setBannerContent(nextBanner);
      saveBannerContent(nextBanner);
      await persistAdminUpdate('/api/admin/banner', nextBanner);
    },
    [persistAdminUpdate],
  );

  return (
    <div className="min-h-screen flex flex-col bg-dark-surface text-dark-on-surface font-body">
      <Header currentRoute={route} onNavigate={navigateTo} />

      {route === 'portfolio' && (
        <PortfolioPage videos={videos} banner={bannerContent} onNavigate={navigateTo} />
      )}
      {route === 'studio' && <StudioAboutPage studio={studioContent} />}
      {route === 'contact' && <ContactPage contact={contactContent} />}
      {route === 'admin' && (
        <AdminPage
          adminToken={adminToken}
          onAuthTokenChange={setAdminToken}
          videos={videos}
          onChangeVideos={handleVideosChange}
          studio={studioContent}
          onSaveStudio={handleStudioSave}
          contact={contactContent}
          onSaveContact={handleContactSave}
          banner={bannerContent}
          onSaveBanner={handleBannerSave}
          onNavigate={navigateTo}
        />
      )}

      <Footer contact={contactContent} />
    </div>
  );
}
