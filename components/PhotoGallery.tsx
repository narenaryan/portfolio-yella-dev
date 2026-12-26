'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

type Photo = { src: string; alt: string; caption: string; layout?: 'half' };

export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [showSlideshowPrompt, setShowSlideshowPrompt] = useState(false);
  const [slideshow, setSlideshow] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  const close = () => {
    setActive(null);
    setSlideshow(false);
    setPlaying(false);
  };
  const prev = () => setActive((index) => index === null ? null : (index - 1 + photos.length) % photos.length);
  const next = () => setActive((index) => index === null ? null : (index + 1) % photos.length);

  useEffect(() => {
    if (active !== null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShowSlideshowPrompt(false);
      return;
    }

    let timer: ReturnType<typeof setTimeout>;
    const resetIdleTimer = (event?: Event) => {
      if (event?.target instanceof Element && event.target.closest('.slideshow-prompt')) return;
      setShowSlideshowPrompt(false);
      clearTimeout(timer);
      timer = setTimeout(() => setShowSlideshowPrompt(true), 5000);
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((event) => window.removeEventListener(event, resetIdleTimer));
    };
  }, [active]);

  useEffect(() => {
    const onVisibilityChange = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    if (active === null || !slideshow || !playing || !pageVisible) return;
    const timer = setTimeout(next, 5500);
    return () => clearTimeout(timer);
  }, [active, slideshow, playing, pageVisible]);

  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowLeft') {
        setPlaying(false);
        prev();
      }
      if (event.key === 'ArrowRight') {
        setPlaying(false);
        next();
      }
      if (event.key === ' ' && slideshow) {
        event.preventDefault();
        setPlaying((current) => !current);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [active, slideshow]);

  const photo = active === null ? null : photos[active];
  const startSlideshow = () => {
    setShowSlideshowPrompt(false);
    setSlideshow(true);
    setPlaying(true);
    setActive(0);
  };
  const openPhoto = (index: number) => {
    setSlideshow(false);
    setPlaying(false);
    setActive(index);
  };
  const showPrevious = () => {
    setPlaying(false);
    prev();
  };
  const showNext = () => {
    setPlaying(false);
    next();
  };

  return <>
    <div className="photo-grid">
      {photos.map((photo, index) => <figure key={photo.src} className={`photo-card${photo.layout === 'half' ? ' photo-card--half' : ''}`}>
        <button type="button" className="photo-open" onClick={() => openPhoto(index)} aria-label={`Open ${photo.caption}`}>
          <Image src={photo.src} alt={photo.alt} width={900} height={700} />
        </button>
        <figcaption>{photo.caption}</figcaption>
      </figure>)}
    </div>

    {showSlideshowPrompt && active === null && <button type="button" className="slideshow-prompt" onClick={startSlideshow}>
      <span aria-hidden="true">▶</span> Start slideshow
    </button>}

    {photo && <div className="lightbox" role="dialog" aria-modal="true" aria-label={photo.caption}>
      <button type="button" className="lightbox-backdrop" onClick={close} aria-label="Close image viewer" />
      {slideshow && <button type="button" className="lightbox-playback" onClick={() => setPlaying((current) => !current)}>
        {playing ? 'Pause slideshow' : 'Resume slideshow'}
      </button>}
      <button type="button" className="lightbox-close" onClick={close} aria-label="Close">×</button>
      <button type="button" className="lightbox-nav lightbox-prev" onClick={showPrevious} aria-label="Previous image">‹</button>
      <div className="lightbox-image-wrap">
        <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" className={`lightbox-image${slideshow ? ' lightbox-image--slideshow' : ''}`} priority />
      </div>
      <button type="button" className="lightbox-nav lightbox-next" onClick={showNext} aria-label="Next image">›</button>
      <div className="lightbox-caption">{photo.caption}</div>
    </div>}
  </>;
}
