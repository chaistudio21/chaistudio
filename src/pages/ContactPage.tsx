import { Check, ExternalLink, Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import { EXTERNAL_LINKS } from '../data/defaults';
import type { ContactContent } from '../types';

interface ContactPageProps {
  contact: ContactContent;
}

export function ContactPage({ contact }: ContactPageProps) {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const handleCopy = (value: string, field: 'email' | 'phone') => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedField(field);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === field ? null : prev));
    }, 1500);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12">
      <div className="flex flex-col gap-2 mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-dark-outline-variant">
        <span className="font-label text-xs tracking-wider text-brand-cyan">
          {contact.kicker}
        </span>
        <h1 className="font-display text-[26px] leading-[34px] sm:text-[32px] sm:leading-[40px] md:text-[40px] md:leading-[48px] tracking-tight font-bold text-dark-on-surface text-balance whitespace-pre-line break-keep">
          {contact.headline}
        </h1>
        <p className="font-body text-sm sm:text-base leading-6 sm:leading-7 text-dark-on-surface-variant max-w-2xl whitespace-pre-line break-keep">
          {contact.description}
        </p>
      </div>

      {/* Direct Contact Channels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-stretch">
        <article className="h-full bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded bg-dark-surface-container-high border border-dark-outline-variant flex items-center justify-center text-brand-cyan shrink-0">
              <Mail className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-xs text-dark-on-surface-variant">MAIL</span>
              <a
                href={`mailto:${contact.email}`}
                className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface hover:text-brand-cyan transition-colors duration-150 truncate"
              >
                {contact.email}
              </a>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleCopy(contact.email, 'email')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-4 py-2 sm:py-1.5 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-brand-cyan font-label text-xs text-dark-on-surface cursor-pointer whitespace-nowrap"
            >
              {copiedField === 'email' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                  <span>복사 완료</span>
                </>
              ) : (
                <span>이메일 복사</span>
              )}
            </button>
          </div>
        </article>

        <article className="h-full bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded bg-dark-surface-container-high border border-dark-outline-variant flex items-center justify-center text-brand-cyan shrink-0">
              <Phone className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-xs text-dark-on-surface-variant">MOBILE</span>
              <a
                href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                className="font-headline text-lg sm:text-xl font-semibold text-dark-on-surface hover:text-brand-cyan tabular-nums transition-colors duration-150"
              >
                {contact.phone}
              </a>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleCopy(contact.phone, 'phone')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-4 py-2 sm:py-1.5 rounded bg-dark-surface-container-high border border-dark-outline-variant hover:border-brand-cyan font-label text-xs text-dark-on-surface cursor-pointer whitespace-nowrap"
            >
              {copiedField === 'phone' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                  <span>복사 완료</span>
                </>
              ) : (
                <span>전화번호 복사</span>
              )}
            </button>
          </div>
        </article>

        <article className="md:col-span-2 bg-dark-surface-container border border-dark-outline-variant rounded-lg sm:rounded-md p-5 sm:p-6 flex flex-col gap-3">
          <span className="font-label text-xs tracking-wider text-brand-cyan">
            EXTERNAL LINKS
          </span>
          <div className="flex flex-col">
            <a
              href={EXTERNAL_LINKS.soomgo}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between min-h-[48px] py-3 border-b border-dark-outline-variant/60 text-dark-on-surface hover:text-brand-cyan transition-colors duration-150"
            >
              <span className="font-body text-sm">
                숨고 프로필(전체 분야 중 상위 10%, AI분야 최상위 전문가)
              </span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={EXTERNAL_LINKS.joakorea}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between min-h-[48px] py-3 border-b border-dark-outline-variant/60 text-dark-on-surface hover:text-brand-cyan transition-colors duration-150"
            >
              <span className="font-body text-sm">조아코리아 홈페이지</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={EXTERNAL_LINKS.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between min-h-[48px] py-3 text-dark-on-surface hover:text-brand-cyan transition-colors duration-150"
            >
              <span className="font-body text-sm">조아코리아 포트폴리오 유튜브 채널</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </article>
      </div>
    </main>
  );
}
