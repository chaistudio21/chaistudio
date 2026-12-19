import { ExternalLink, X } from 'lucide-react';
import { useEffect } from 'react';
import type { PortfolioVideo } from '../types';

interface VideoPlayerModalProps {
  video: PortfolioVideo | null;
  index: number;
  onClose: () => void;
}

export function VideoPlayerModal({ video, index, onClose }: VideoPlayerModalProps) {
  useEffect(() => {
    if (!video) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [video, onClose]);

  if (!video) return null;

  const workNumber = String(index + 1).padStart(2, '0');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-video-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-dark-surface-container-lowest/90 backdrop-blur-sm"
    >
      <div className="bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant rounded-xl sm:rounded-lg p-4 sm:p-6 max-w-5xl w-full shadow-2xl">
        <header className="flex items-start justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">
          <div className="flex flex-col gap-1 min-w-0">
            <span className="font-label text-xs tracking-wider text-brand-cyan">
              WORK {workNumber} · {video.category || 'AI VIDEO'}
            </span>
            <h2
              id="modal-video-title"
              className="font-headline text-base sm:text-xl font-semibold text-dark-on-surface line-clamp-2"
            >
              {video.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:border-brand-cyan hover:text-brand-cyan transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <div className="aspect-video w-full bg-dark-surface-container-lowest rounded-md overflow-hidden border border-dark-outline-variant mb-4">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>

        <footer className="flex items-center justify-between gap-3">
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[44px] font-label text-sm font-medium text-brand-cyan hover:underline whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            <span>YouTube에서 보기</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2 rounded bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant hover:border-brand-cyan font-label text-sm font-medium whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan"
          >
            닫기
          </button>
        </footer>
      </div>
    </div>
  );
}
