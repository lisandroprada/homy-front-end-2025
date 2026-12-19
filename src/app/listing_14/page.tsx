import CatalogPage, {type CatalogSearchParams} from '@/components/catalog/CatalogPage';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Mapa de propiedades en Rawson y Playa Unión',
  description: 'Encontrá en el mapa las propiedades en venta y alquiler en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn.',
  alternates: {
    canonical: 'https://www.ipropietas.com.ar/listing_14',
  },
  openGraph: {
    title: 'Mapa de propiedades en Rawson y Playa Unión | iPropietas',
    description: 'Encontrá en el mapa las propiedades en venta y alquiler en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn.',
    images: ['/og/preview.webp'],
  },
};
export default function MapPage({searchParams}: {searchParams: CatalogSearchParams}) {
  return <CatalogPage view='map' searchParams={searchParams} />;
}
