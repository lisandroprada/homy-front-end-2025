import PropertyCatalog from '@/components/catalog/PropertyCatalog';
import {getCatalog} from '@/components/catalog/catalog-data';
import {parseFilters} from '@/components/catalog/catalog-filters';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Alquiler y venta de propiedades en Rawson',
  description: 'Casas, departamentos, lotes y terrenos en alquiler y venta en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn. Filtrá por tipo, zona y precio.',
  alternates: {
    canonical: 'https://www.ipropietas.com.ar/listing_05',
  },
  openGraph: {
    title: 'Alquiler y venta de propiedades en Rawson | iPropietas',
    description: 'Casas, departamentos, lotes y terrenos en alquiler y venta en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn.',
    images: ['/og/preview.webp'],
  },
};

export default async function ListingPage({searchParams}: {searchParams: Promise<Record<string, string | string[] | undefined>>}) {
  const [resolved, properties] = await Promise.all([searchParams, getCatalog()]);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(resolved)) {
    if (typeof value === 'string') query.set(key, value);
  }
  return <PropertyCatalog properties={properties} initialFilters={parseFilters(query)} />;
}
