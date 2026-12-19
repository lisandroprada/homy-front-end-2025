import CatalogPage, {type CatalogSearchParams} from '@/components/catalog/CatalogPage';
import InstitutionalDetails from '@/components/catalog/InstitutionalDetails';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Inmobiliaria en Rawson y Playa Unión, Chubut | iPropietas',
  description: 'Casas, departamentos, lotes y terrenos en venta y alquiler en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn. iPropietas, inmobiliaria en Chubut.',
  alternates: {
    canonical: 'https://www.ipropietas.com.ar/',
  },
  openGraph: {
    title: 'Inmobiliaria en Rawson y Playa Unión, Chubut | iPropietas',
    description: 'Casas, departamentos, lotes y terrenos en venta y alquiler en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn. iPropietas, inmobiliaria en Chubut.',
    images: ['/og/preview.webp'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  name: 'iPropietas',
  url: 'https://www.ipropietas.com.ar',
  logo: 'https://www.ipropietas.com.ar/brand/propietas/logo.svg',
  description: 'Inmobiliaria en Rawson y Playa Unión, Chubut. Compra, venta y alquiler de propiedades en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn.',
  areaServed: [
    {'@type': 'City', name: 'Rawson'},
    {'@type': 'Place', name: 'Playa Unión'},
    {'@type': 'AdministrativeArea', name: 'Valle del Río Chubut'},
    {'@type': 'City', name: 'Trelew'},
    {'@type': 'City', name: 'Puerto Madryn'},
  ],
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Gregorio Mayo 106',
    addressLocality: 'Rawson',
    addressRegion: 'Chubut',
    addressCountry: 'AR',
  },
  email: 'info@ipropietas.com.ar',
  sameAs: [
    'https://www.facebook.com/ipropietas',
    'https://www.instagram.com/propietasinmobiliaria/',
  ],
};

export default function HomePage({searchParams}: {searchParams: CatalogSearchParams}) {
  return (
    <>
      <script type='application/ld+json' dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}} />
      <CatalogPage view='home' searchParams={searchParams}>
        <InstitutionalDetails />
      </CatalogPage>
    </>
  );
}
