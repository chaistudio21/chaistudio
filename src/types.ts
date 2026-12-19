export type PageRoute = 'studio' | 'portfolio' | 'contact' | 'admin';

export interface PortfolioVideo {
  id: string;
  url: string;
  title: string;
  category: string;
  thumb: string;
  isShort: boolean;
}

export interface StudioContent {
  headline: string;
  description: string;
  stat1Val: string;
  stat2Val: string;
  stat3Val: string;
  stat4Val: string;
}

export interface ContactContent {
  kicker: string;
  headline: string;
  description: string;
  email: string;
  phone: string;
}

export interface HeroBannerContent {
  kicker: string;
  headline: string;
  highlightWords: string;
  backgroundUrl: string;
}

export interface InquirySubmission {
  id: string;
  name: string;
  contact: string;
  type: 'production' | 'lecture' | 'consulting';
  message: string;
  createdAt: string;
  emailStatus?: 'sent' | 'activation_required' | 'failed';
  emailDetail?: string;
}

export interface SiteContentData {
  videos: PortfolioVideo[];
  studio: StudioContent;
  contact: ContactContent;
  banner: HeroBannerContent;
}
