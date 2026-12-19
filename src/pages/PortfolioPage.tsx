import { Play } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { VideoPlayerModal } from '../components/VideoPlayerModal';
import { VideoThumbnail } from '../components/VideoThumbnail';
import { HERO_BG_URL, sanitizeImageUrl } from '../data/defaults';
import type { HeroBannerContent, PageRoute, PortfolioVideo } from '../types';

interface PortfolioPageProps {
  videos: PortfolioVideo[];
  banner: HeroBannerContent;
  onNavigate: (route: PageRoute) => void;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedHeadline(headline: string, highlightWords: string): ReactNode {
  const tokens = highlightWords
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  if (tokens.length === 0) {
    return headline;
  }

  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'g');
  const lines = headline.split('\n');

  return lines.map((line, lineIdx) => {
    const parts = line.split(pattern);
    return (
      <span key={`line-${lineIdx}`}>
        {parts.map((part, partIdx) =>
          tokens.includes(part) ? (
            <span key={`part-${lineIdx}-${partIdx}`} className="text-brand-cyan">
              {part}
            </span>
          ) : (
            <span key={`part-${lineIdx}-${partIdx}`}>{part}</span>
          ),
        )}
        {lineIdx < lines.length - 1 && <br />}
      </span>
    );
  });
}

export function PortfolioPage({ videos, banner, onNavigate }: PortfolioPageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [activeVideo, setActiveVideo] = useState<{ video: PortfolioVideo; index: number } | null>(
    null,
  );

  const safeBannerBg = sanitizeImageUrl(banner.backgroundUrl) || HERO_BG_URL;

  useEffect(() => {
    setHeroImgError(false);
  }, [safeBannerBg]);

  return (
    <main className="flex-1">
      {/* Hero Slogan Section */}
      <section className="relative overflow-hidden border-b border-dark-outline-variant bg-dark-surface-container-lowest studio-grid-bg">
        {!heroImgError && (
          <img
            src={safeBannerBg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgError(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-75 pointer-events-none"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-b from-dark-surface-container-lowest/60 via-dark-surface-container-lowest/45 to-dark-surface-container-lowest/70 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10 sm:py-14 md:py-20">
          <div className="w-full flex flex-col gap-3 sm:gap-4">
            <span className="font-label text-xs tracking-wider text-brand-cyan">
              {banner.kicker}
            </span>
            <h1 className="font-display text-[26px] leading-[34px] sm:text-[32px] sm:leading-[40px] md:text-[40px] md:leading-[48px] tracking-tight font-bold text-white text-balance">
              {renderHighlightedHeadline(banner.headline, banner.highlightWords)}
            </h1>
          </div>
        </div>
      </section>

      {/* Portfolio Video Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12">
        <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-dark-outline-variant">
          <h2 className="font-headline text-2xl sm:text-[28px] md:text-[32px] leading-tight sm:leading-[40px] tracking-tight font-semibold text-dark-on-surface">
            Portfolio
          </h2>
        </div>

        {videos.length === 0 ? (
          <div className="rounded-md border border-dark-outline-variant bg-dark-surface-container p-8 sm:p-12 text-center flex flex-col items-center gap-4">
            <p className="font-body text-base text-dark-on-surface-variant">
              등록된 포트폴리오 영상이 없습니다.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="min-h-[44px] px-5 py-2.5 rounded bg-dark-primary-container text-dark-on-primary-container hover:bg-brand-blue font-label text-sm cursor-pointer"
            >
              관리자에서 영상 추가하기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch">
            {videos.map((video, idx) => (
              <article
                key={`${video.id}-${idx}`}
                role="button"
                tabIndex={0}
                onClick={() => setActiveVideo({ video, index: idx })}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setActiveVideo({ video, index: idx });
                  }
                }}
                className="group h-full bg-dark-surface-container border border-dark-outline-variant hover:border-brand-cyan active:scale-[0.99] rounded-lg sm:rounded-md overflow-hidden flex flex-col transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan"
              >
                <div className="aspect-video bg-dark-surface-container-lowest relative overflow-hidden">
                  <VideoThumbnail
                    src={video.thumb}
                    videoId={video.id}
                    title={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-dark-surface-container-lowest/35 group-hover:bg-dark-surface-container-lowest/15 transition-colors duration-150 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-dark-surface-container-lowest/85 border border-brand-cyan/60 flex items-center justify-center text-brand-cyan group-hover:bg-dark-primary-container group-hover:text-dark-on-primary-container transition-colors duration-150">
                      <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 flex flex-col justify-center flex-1">
                  <h3 className="font-headline text-lg sm:text-xl leading-snug sm:leading-7 font-semibold text-dark-on-surface group-hover:text-brand-cyan transition-colors duration-150">
                    {video.title}
                  </h3>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <VideoPlayerModal
        video={activeVideo?.video ?? null}
        index={activeVideo?.index ?? 0}
        onClose={() => setActiveVideo(null)}
      />
    </main>
  );
}
