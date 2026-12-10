// A muted loop (the umbrella); with reduced motion or data saving, its poster. Paused when off-screen.
import { useEffect, useRef, useState } from 'react';
import type { ImageRef } from '../content.ts';
import { asset, canLoop, imgUrl } from '../lib/media.ts';
import { Pic } from './Pic.tsx';

type Props = { image: ImageRef; sizes: string; priority?: boolean; alt?: string; className?: string; draggable?: boolean };

export function Loop({ image: im, sizes, priority, alt, className, draggable }: Props) {
  const [play] = useState(() => !!im.video && canLoop());
  const el = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = el.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, [play]);

  if (!play || !im.video) return <Pic image={im} sizes={sizes} priority={priority} alt={alt} className={className} draggable={draggable} />;
  const { webm, mp4 } = im.video;
  return (
    <video
      ref={el}
      className={className}
      poster={imgUrl(im)}
      width={im.w}
      height={im.h}
      role="img"
      aria-label={alt ?? im.alt}
      muted
      loop
      playsInline
      preload="none"
      draggable={draggable}
      style={{ background: im.color }}
    >
      {webm && <source src={asset(webm)} type="video/webm" />}
      <source src={asset(mp4)} type="video/mp4" />
    </video>
  );
}
