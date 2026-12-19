import { Film, Layers, Mail } from 'lucide-react';
import { useState } from 'react';
import { BRAND_LOGO_URL } from '../data/defaults';
import type { PageRoute } from '../types';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const NAV_ITEMS: { route: PageRoute; label: string; mobileLabel: string }[] = [
  { route: 'studio', label: 'chAI STUDIO', mobileLabel: 'chAI STUDIO' },
  { route: 'portfolio', label: 'PORTFOLIO', mobileLabel: 'Portfolio' },
  { route: 'contact', label: 'CONTACT', mobileLabel: 'Contact' },
];

function MobileTabIcon({ route, active }: { route: PageRoute; active: boolean }) {
  const cls = `w-5 h-5 ${active ? 'text-brand-cyan' : 'text-dark-on-surface-variant'}`;
  if (route === 'studio') return <Layers className={cls} aria-hidden="true" />;
  if (route === 'portfolio') return <Film className={cls} aria-hidden="true" />;
  return <Mail className={cls} aria-hidden="true" />;
}

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [logoError, setLogoError] = useState(false);

  const mobilePageTitle =
    currentRoute === 'studio'
      ? 'chAI Studio'
      : currentRoute === 'contact'
        ? 'Contact'
        : currentRoute === 'admin'
          ? 'Admin'
          : 'Portfolio';

  return (
    <>
      <header className="sticky top-0 z-40 bg-dark-surface-container-lowest/95 backdrop-blur-md border-b border-dark-outline-variant">
        {/* Mobile Top Bar (compact 48px) */}
        <div className="md:hidden px-4 h-12 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('portfolio')}
            aria-label="chAI Studio 포트폴리오 홈"
            className="flex items-center shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan rounded cursor-pointer"
          >
            {!logoError ? (
              <img
                src={BRAND_LOGO_URL}
                alt="chAI Studio 로고"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-[38px] w-auto object-contain rounded-sm border border-dark-outline-variant bg-dark-surface-container"
              />
            ) : (
              <span className="h-[38px] px-2.5 inline-flex items-center rounded-sm border border-dark-outline-variant bg-dark-surface-container font-display text-lg font-bold tracking-tight text-dark-on-surface whitespace-nowrap shrink-0">
                ch<span className="text-brand-cyan">AI</span>
              </span>
            )}
          </button>

          <span className="font-headline text-sm font-semibold text-dark-on-surface truncate">
            {mobilePageTitle}
          </span>

          <button
            type="button"
            onClick={() => onNavigate('admin')}
            aria-current={currentRoute === 'admin' ? 'page' : undefined}
            aria-label="관리자 페이지"
            title="Admin"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan rounded"
          >
            <span
              className={`inline-flex items-center justify-center w-8 h-8 rounded font-headline uppercase text-xs font-medium transition-colors duration-150 ${
                currentRoute === 'admin'
                  ? 'bg-dark-surface-container-high border border-brand-cyan/40 text-brand-cyan'
                  : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant'
              }`}
            >
              A
            </span>
          </button>
        </div>

        {/* Desktop Top Bar */}
        <div className="hidden md:flex max-w-7xl mx-auto px-8 h-20 items-center justify-between gap-8">
          <div className="flex items-center gap-8 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('portfolio')}
              aria-label="chAI Studio 포트폴리오 홈"
              className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan rounded cursor-pointer"
            >
              {!logoError ? (
                <img
                  src={BRAND_LOGO_URL}
                  alt="chAI Studio 로고"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-[53px] w-auto object-contain rounded-sm border border-dark-outline-variant bg-dark-surface-container"
                />
              ) : (
                <span className="h-[53px] px-3.5 inline-flex items-center rounded-sm border border-dark-outline-variant bg-dark-surface-container font-display text-xl font-bold tracking-tight text-dark-on-surface whitespace-nowrap shrink-0">
                  ch<span className="text-brand-cyan">AI</span> Studio
                </span>
              )}
            </button>

            <nav aria-label="Primary Navigation" className="flex items-center gap-4">
              {NAV_ITEMS.map(({ route, label }) => {
                const isActive = currentRoute === route;
                return (
                  <button
                    key={route}
                    type="button"
                    onClick={() => onNavigate(route)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-4 py-2 rounded font-headline tracking-wider text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan ${
                      isActive
                        ? 'bg-dark-surface-container-high border border-brand-cyan/40 text-brand-cyan'
                        : 'border border-transparent text-dark-on-surface-variant hover:text-dark-on-surface'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('admin')}
            aria-current={currentRoute === 'admin' ? 'page' : undefined}
            aria-label="관리자 페이지"
            title="Admin"
            className={`inline-flex items-center justify-center w-8 h-8 rounded font-headline uppercase text-xs font-medium shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan ${
              currentRoute === 'admin'
                ? 'bg-dark-surface-container-high border border-brand-cyan/40 text-brand-cyan'
                : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:border-brand-cyan hover:text-brand-cyan'
            }`}
          >
            A
          </button>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb-Zone Navigation, 48px + safe-area) */}
      <nav
        aria-label="모바일 하단 내비게이션"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-dark-surface-container-lowest/95 backdrop-blur-md border-t border-dark-outline-variant pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-3 h-12">
          {NAV_ITEMS.map(({ route, mobileLabel }) => {
            const isActive = currentRoute === route;
            return (
              <button
                key={route}
                type="button"
                onClick={() => onNavigate(route)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-cyan ${
                  isActive ? 'text-brand-cyan' : 'text-dark-on-surface-variant'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute top-0 left-6 right-6 h-0.5 bg-brand-cyan rounded-b"
                    aria-hidden="true"
                  />
                )}
                <MobileTabIcon route={route} active={isActive} />
                <span className="font-headline text-[11px] font-medium tracking-tight leading-none whitespace-nowrap">
                  {mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
