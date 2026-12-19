import { Film } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FALLBACK_THUMB_URL, getYoutubeDefaultThumb } from '../data/defaults';

interface VideoThumbnailProps {
  src: string;
  videoId: string;
  title: string;
  className?: string;
}

export function VideoThumbnail({ src, videoId, title, className = '' }: VideoThumbnailProps) {
  const [stage, setStage] = useState<'primary' | 'youtube' | 'secondary' | 'fallback'>('primary');

  useEffect(() => {
    setStage('primary');
  }, [src, videoId]);

  const activeSrc =
    stage === 'primary'
      ? src || getYoutubeDefaultThumb(videoId)
      : stage === 'youtube'
        ? getYoutubeDefaultThumb(videoId)
        : FALLBACK_THUMB_URL;

  const handleError = () => {
    if (stage === 'primary') {
      const ytUrl = getYoutubeDefaultThumb(videoId);
      if (src !== ytUrl) {
        setStage('youtube');
        return;
      }
      setStage('secondary');
      return;
    }
    if (stage === 'youtube') {
      setStage('secondary');
      return;
    }
    setStage('fallback');
  };

  if (stage === 'fallback') {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-dark-surface-container-high via-dark-surface-container to-dark-surface-container-lowest flex flex-col items-center justify-center gap-2 p-4 text-center ${className}`}
      >
        <Film className="w-7 h-7 text-brand-cyan/70" aria-hidden="true" />
        <span className="font-label text-xs text-dark-on-surface-variant line-clamp-2 max-w-[85%]">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={title}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
}
