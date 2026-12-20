import type {ImageLoaderProps} from 'next/image';

export function optimizedCover({src, width, quality}: ImageLoaderProps) {
  return src.startsWith('https://api.rentia.com.ar/uploads/')
    ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality ?? 75}`
    : src;
}
