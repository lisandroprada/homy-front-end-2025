import type {ImageLoaderProps} from 'next/image';

// Property photos are already resized by the backend when they are uploaded (storage.service.ts:
// thumb 200x200, slider up to 800x600). Sending them through Vercel's /_next/image cost one
// transformation for each photo, width and quality, and the free plan allows 5,000 in 30 days.
// Serve the stored variants as they are: the 200px thumb for small slots, the slider otherwise.
export function optimizedCover({src, width}: ImageLoaderProps) {
  if (width <= 200 && src.includes('/slider/')) return src.replace('/slider/', '/thumb/');
  return src;
}
