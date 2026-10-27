// The one component that shows an image: srcset from the manifest, its real size, the dominant colour as the mat while it loads.
import type { Ref } from 'react';
import type { ImageRef } from '../content.ts';
import { imgUrl, NARROW, srcset } from '../lib/media.ts';

type Props = {
  image: ImageRef;
  sizes: string;
  priority?: boolean; // the cover: eager and high priority
  loading?: 'lazy' | 'eager';
  alt?: string; // '' for a decorative print
  className?: string;
  draggable?: boolean;
  ref?: Ref<HTMLImageElement>;
};

export function Pic({ image: im, sizes, priority, loading, alt, className, draggable, ref }: Props) {
  const img = (
    <img
      ref={ref}
      className={className}
      src={imgUrl(im)}
      srcSet={srcset(im)}
      sizes={im.url ? undefined : sizes}
      width={im.w}
      height={im.h}
      alt={alt ?? im.alt}
      loading={priority ? 'eager' : (loading ?? 'lazy')}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      draggable={draggable}
      style={{ background: im.color }}
    />
  );
  const m = im.mobile;
  if (!m) return img;
  return (
    <picture>
      <source media={`(max-width: ${NARROW - 1}px)`} srcSet={srcset(m)} sizes={sizes} width={m.w} height={m.h} />
      {img}
    </picture>
  );
}
