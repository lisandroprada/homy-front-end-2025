import type {ImageLoaderProps} from 'next/image';

// Property photos are resized by the backend (rentia-backend storage.service.ts and
// large-upload-variant.ts): thumb 200x200, slider up to 800x600, large up to 1600px (made on first
// request for older uploads). Sending them through Vercel's /_next/image cost one transformation
// for each photo, width and quality, and the free plan allows 5,000 in 30 days. Pick the stored
// version that covers the requested width instead.
export function optimizedCover({src, width}: ImageLoaderProps) {
  if (!src.includes('/slider/')) return src;
  if (width <= 200) return src.replace('/slider/', '/thumb/');
  if (width > 800) return src.replace('/slider/', '/large/');
  return src;
}
