import CatalogPage, {type CatalogSearchParams} from '@/components/catalog/CatalogPage';
import {defaultSocialImage} from '@/lib/social-image';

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
    images: [defaultSocialImage],
  },
};

export default function ListingPage({searchParams}: {searchParams: CatalogSearchParams}) {
  return <CatalogPage view='list' searchParams={searchParams} />;
}
