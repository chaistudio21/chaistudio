import { EXTERNAL_LINKS } from '../data/defaults';
import type { ContactContent } from '../types';

interface FooterProps {
  contact: ContactContent;
}

export function Footer({ contact }: FooterProps) {
  return (
    <footer className="border-t border-dark-outline-variant bg-dark-surface-container-lowest pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface">
            chAI STUDIO
          </span>
          <p className="font-body text-sm text-dark-on-surface-variant">
            Mail: {contact.email}
          </p>
          <p className="font-body text-sm text-dark-on-surface-variant tabular-nums">
            Mobile: {contact.phone}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <a
            href={EXTERNAL_LINKS.soomgo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-[44px] md:min-h-0 px-1 font-label text-xs text-dark-on-surface-variant hover:text-brand-cyan transition-colors duration-150 whitespace-nowrap"
          >
            대표자 숨고 프로필
          </a>
          <span className="text-dark-outline-variant" aria-hidden="true">
            /
          </span>
          <a
            href={EXTERNAL_LINKS.joakorea}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-[44px] md:min-h-0 px-1 font-label text-xs text-dark-on-surface-variant hover:text-brand-cyan transition-colors duration-150 whitespace-nowrap"
          >
            조아코리아
          </a>
          <span className="text-dark-outline-variant" aria-hidden="true">
            /
          </span>
          <a
            href={EXTERNAL_LINKS.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-[44px] md:min-h-0 px-1 font-label text-xs text-dark-on-surface-variant hover:text-brand-cyan transition-colors duration-150 whitespace-nowrap"
          >
            YouTube
          </a>
        </div>
      </div>
    </footer>
  );
}
