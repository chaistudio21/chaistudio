import type {
  ContactContent,
  HeroBannerContent,
  InquirySubmission,
  PortfolioVideo,
  StudioContent,
} from '../types';
import {
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_HERO_BANNER,
  DEFAULT_STUDIO_CONTENT,
  DEFAULT_VIDEOS,
} from './siteDefaults';

export {
  BRAND_LOGO_URL,
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_HERO_BANNER,
  DEFAULT_SITE_CONTENT,
  DEFAULT_STUDIO_CONTENT,
  DEFAULT_VIDEOS,
  EXTERNAL_LINKS,
  FALLBACK_THUMB_URL,
  HERO_BG_URL,
  sanitizeImageUrl,
} from './siteDefaults';

export const STORAGE_KEYS = {
  videos: 'chai_portfolio_videos_v2',
  studio: 'chai_studio_content_v4',
  contact: 'chai_contact_content',
  banner: 'chai_hero_banner_v2',
  inquiries: 'chai_inquiries',
} as const;

export function loadVideos(): PortfolioVideo[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.videos);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to defaults if storage is unavailable
  }
  return DEFAULT_VIDEOS.map((video) => ({ ...video }));
}

export function saveVideos(videos: PortfolioVideo[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.videos, JSON.stringify(videos));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStudioContent(): StudioContent {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.studio);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_STUDIO_CONTENT,
        ...parsed,
      };
    }
  } catch {
    // Fallback to defaults
  }
  return { ...DEFAULT_STUDIO_CONTENT };
}

export function saveStudioContent(content: StudioContent): void {
  try {
    localStorage.setItem(STORAGE_KEYS.studio, JSON.stringify(content));
  } catch {
    // Ignore storage errors
  }
}

export function loadContactContent(): ContactContent {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.contact);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_CONTACT_CONTENT,
        ...parsed,
      };
    }
  } catch {
    // Fallback to defaults
  }
  return { ...DEFAULT_CONTACT_CONTENT };
}

export function saveContactContent(content: ContactContent): void {
  try {
    localStorage.setItem(STORAGE_KEYS.contact, JSON.stringify(content));
  } catch {
    // Ignore storage errors
  }
}

export function loadBannerContent(): HeroBannerContent {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.banner);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_HERO_BANNER,
        ...parsed,
      };
    }
  } catch {
    // Fallback to defaults
  }
  return { ...DEFAULT_HERO_BANNER };
}

export function saveBannerContent(content: HeroBannerContent): void {
  try {
    localStorage.setItem(STORAGE_KEYS.banner, JSON.stringify(content));
  } catch {
    // Ignore storage errors
  }
}

export function loadInquiries(): InquirySubmission[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.inquiries);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function saveInquiry(inquiry: InquirySubmission): InquirySubmission[] {
  const existing = loadInquiries();
  const next = [inquiry, ...existing].slice(0, 50);
  try {
    localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function extractYoutubeId(url: string): string | null {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function getYoutubeDefaultThumb(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
