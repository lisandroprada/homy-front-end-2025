// image-loader.js
const customLoader = ({src, width, quality}) => {
  const s = String(src);
  const lower = s.toLowerCase();

  // Never try to optimize SVGs (Next's image optimizer blocks them by default)
  // Return as-is so they load directly from the asset path or remote URL
  if (lower.endsWith('.svg') || lower.includes('.svg?') || lower.startsWith('data:image/svg') || s.startsWith('/_next/static/media/')) {
    return s;
  }
  // Property photos: the backend stores thumb (200px), slider (800x600) and large (1600px)
  // versions. Pick the one that covers the width, never Vercel's optimizer (small free quota).
  // Same rule as src/components/catalog/catalog-images.ts.
  if (s.includes('/uploads/') && s.includes('/slider/')) {
    if (width <= 200) return s.replace('/slider/', '/thumb/');
    if (width > 800) return s.replace('/slider/', '/large/');
    return s;
  }
  // Para imágenes del API, usa la ruta relativa que será capturada por el proxy de Next.js
  if (s.startsWith('/uploads/')) {
    return s;
  }

  // Para placeholder u otras imágenes externas
  if (s.includes('placehold.co')) {
    return `${s}/${width}x${Math.round(width * 0.6)}?text=Loading`;
  }

  // Para imágenes estáticas locales (en /public), usa Vercel Image Optimization
  if (s.startsWith('/') && !s.startsWith('/uploads/')) {
    return `/_next/image?url=${encodeURIComponent(s)}&w=${width}&q=${quality || 75}`;
  }

  // Para URLs externas, retorna tal como están
  return s;
};

export default customLoader;
