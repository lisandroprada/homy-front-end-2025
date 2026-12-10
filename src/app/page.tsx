import HomeFour from '@/components/homes/home-four';
import Wrapper from '@/layouts/Wrapper';
import {PropertyLinkIndex} from '@/components/seo/CrawlableLinks';
import {getPublicPropertyLinks} from '@/lib/crawlable';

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
  logo: 'https://www.ipropietas.com.ar/assets/images/logo/logo_propietas_01.svg',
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

const index = async () => {
  const featured = await getPublicPropertyLinks(12);
  return (
    <Wrapper>
      <script type='application/ld+json' dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}} />
      <HomeFour>
        <PropertyLinkIndex
          title='Propiedades disponibles'
          intro='Las últimas propiedades publicadas en venta y alquiler.'
          items={featured}
        />
        <div className='container pb-30'>
          <p className='fs-16 text-muted mb-0'>
            Consultá datos locales en Vectia:{' '}
            <a href='https://vectia.ar/estadisticas/rawson' target='_blank' rel='noopener' className='text-decoration-underline'>
              Estadísticas del mercado inmobiliario en Rawson
            </a>
            .
          </p>
        </div>
      </HomeFour>
    </Wrapper>
  );
};

export default index;
