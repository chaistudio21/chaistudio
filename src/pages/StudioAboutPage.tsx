import { Award, Clapperboard, ExternalLink, Presentation, Sparkles } from 'lucide-react';
import { EXTERNAL_LINKS } from '../data/defaults';
import type { StudioContent } from '../types';

interface StudioAboutPageProps {
  studio: StudioContent;
}

export function StudioAboutPage({ studio }: StudioAboutPageProps) {
  return (
    <main className="flex-1">
      {/* Studio Intro Section */}
      <section className="border-b border-dark-outline-variant bg-dark-surface-container-lowest studio-grid-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-5 sm:py-6 md:py-7 flex flex-col gap-2.5 sm:gap-3">
          <div className="flex flex-col gap-2">
            <span className="font-label text-xs tracking-wider text-brand-cyan">
              ABOUT CHAI STUDIO
            </span>
            <h1 className="font-display text-[26px] leading-[34px] sm:text-[32px] sm:leading-[40px] md:text-[40px] md:leading-[48px] tracking-tight font-bold text-dark-on-surface max-w-4xl whitespace-pre-line break-keep">
              {studio.headline}
            </h1>
          </div>

          <div className="max-w-4xl w-full min-h-[84px] sm:min-h-[96px]">
            <p className="font-body text-sm sm:text-base leading-5 sm:leading-6 text-dark-on-surface-variant whitespace-pre-line break-keep">
              {studio.description}
            </p>
          </div>
        </div>
      </section>

      {/* Key Metrics Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12">
        <div className="flex flex-col gap-1 mb-6 sm:mb-8">
          <h2 className="font-headline text-2xl sm:text-[28px] md:text-[32px] leading-tight sm:leading-[40px] tracking-tight font-semibold text-dark-on-surface">
            숫자로 증명하는 제작 &amp; 교육 역량
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 items-stretch">
          <article className="h-full bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4">
            <Clapperboard className="w-6 h-6 sm:w-8 sm:h-8 text-brand-cyan" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-display text-[28px] leading-tight sm:text-[40px] sm:leading-[48px] tracking-tight font-bold text-dark-on-surface tabular-nums">
                {studio.stat1Val}
              </p>
              <p className="font-body text-xs sm:text-sm text-dark-on-surface-variant">
                애니메이션 제작 경험
              </p>
            </div>
          </article>

          <article className="h-full bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4">
            <Presentation className="w-6 h-6 sm:w-8 sm:h-8 text-brand-cyan" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-display text-[28px] leading-tight sm:text-[40px] sm:leading-[48px] tracking-tight font-bold text-dark-on-surface tabular-nums">
                {studio.stat2Val}
              </p>
              <p className="font-body text-xs sm:text-sm text-dark-on-surface-variant">강의 경험</p>
            </div>
          </article>

          <article className="h-full bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4">
            <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-brand-cyan" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-display text-[28px] leading-tight sm:text-[40px] sm:leading-[48px] tracking-tight font-bold text-dark-on-surface tabular-nums">
                {studio.stat3Val}
              </p>
              <p className="font-body text-xs sm:text-sm text-dark-on-surface-variant">AI영상 제작 경험</p>
            </div>
          </article>

          <article className="h-full bg-dark-surface-container border border-brand-cyan/40 rounded-lg sm:rounded-md p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4">
            <Award className="w-6 h-6 sm:w-8 sm:h-8 text-brand-cyan" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-display text-[28px] leading-tight sm:text-[40px] sm:leading-[48px] tracking-tight font-bold text-brand-cyan tabular-nums">
                {studio.stat4Val}
              </p>
              <p className="font-body text-xs sm:text-sm text-dark-on-surface-variant">
                숨고 전체 분야 중, AI분야 업계 최상위
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Official Channels Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pb-10 sm:pb-12">
        <div className="flex flex-col gap-1 mb-5 sm:mb-6">
          <span className="font-label text-xs tracking-wider text-brand-cyan">
            OFFICIAL CHANNELS
          </span>
          <h2 className="font-headline text-2xl sm:text-[28px] md:text-[32px] leading-tight sm:leading-[40px] tracking-tight font-semibold text-dark-on-surface">
            공식 프로필 및 제작사 채널
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
          <article className="h-full bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6">
            <header className="flex flex-col gap-1.5">
              <span className="font-label text-xs tracking-wider text-brand-cyan">
                SOOMGO PROFILE
              </span>
              <h3 className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface">
                숨고 공식 프로필
              </h3>
              <p className="font-body text-sm leading-relaxed text-dark-on-surface-variant">
                AI 분야 상위 10% 고수 프로필 및 실제 수강생/클라이언트 리뷰 확인
              </p>
            </header>
            <footer className="pt-4 border-t border-dark-outline-variant flex justify-end">
              <a
                href={EXTERNAL_LINKS.soomgo}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded bg-dark-primary-container text-dark-on-primary-container hover:bg-brand-blue font-label text-sm font-medium transition-colors duration-150 whitespace-nowrap"
              >
                <span>숨고 바로가기</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </footer>
          </article>

          <article className="h-full bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6">
            <header className="flex flex-col gap-1.5">
              <span className="font-label text-xs tracking-wider text-brand-cyan">
                PRODUCTION HOUSE
              </span>
              <h3 className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface">
                조아코리아 공식 홈페이지
              </h3>
              <p className="font-body text-sm leading-relaxed text-dark-on-surface-variant">
                20년 전통의 애니메이션 제작사 포트폴리오 및 기업 소개
              </p>
            </header>
            <footer className="pt-4 border-t border-dark-outline-variant flex justify-end">
              <a
                href={EXTERNAL_LINKS.joakorea}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-brand-cyan font-label text-sm font-medium transition-colors duration-150 whitespace-nowrap"
              >
                <span>홈페이지 방문</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </footer>
          </article>

          <article className="h-full bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6">
            <header className="flex flex-col gap-1.5">
              <span className="font-label text-xs tracking-wider text-brand-cyan">
                YOUTUBE CHANNEL
              </span>
              <h3 className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface">
                조아코리아 유튜브 채널
              </h3>
              <p className="font-body text-sm leading-relaxed text-dark-on-surface-variant">
                오리지널 애니메이션 및 AI 영상 제작 아카이브 채널 (@joa_ani)
              </p>
            </header>
            <footer className="pt-4 border-t border-dark-outline-variant flex justify-end">
              <a
                href={EXTERNAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant hover:border-brand-cyan font-label text-sm font-medium transition-colors duration-150 whitespace-nowrap"
              >
                <span>채널 바로가기</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </footer>
          </article>
        </div>
      </section>
    </main>
  );
}
