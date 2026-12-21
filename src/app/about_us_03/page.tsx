import Link from 'next/link';
import {BrandPage} from '@/components/catalog/BrandChrome';
import styles from '@/components/catalog/PropertyCatalog.module.css';
import {defaultSocialImage} from '@/lib/social-image';

export const metadata = {
  title: 'Sobre iPropietas, inmobiliaria en Rawson',
  description: 'Conocé a iPropietas, la inmobiliaria de Rawson y Playa Unión. Experiencia en venta y alquiler de propiedades en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn.',
  alternates: {
    canonical: 'https://www.ipropietas.com.ar/about_us_03',
  },
  openGraph: {
    title: 'Sobre iPropietas, inmobiliaria en Rawson | iPropietas',
    description: 'Conocé a iPropietas, la inmobiliaria de Rawson y Playa Unión, en el Valle del Río Chubut.',
    images: [defaultSocialImage],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  name: 'iPropietas',
  url: 'https://www.ipropietas.com.ar',
  description: 'Inmobiliaria en Rawson y Playa Unión, Chubut. Compra, venta y alquiler de propiedades en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn.',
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

export default function AboutPage() {
  return (
    <BrandPage active='about' title='Nosotros' description='Una inmobiliaria familiar de Rawson y Playa Unión, desde 1995.'>
      <script type='application/ld+json' dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}} />
      <div className={styles.informationLayout}>
        <section className={styles.bodyCopy}>
          <h2>Trabajamos en el Valle del Chubut</h2>
          <p>Acompañamos a propietarios, compradores e inquilinos en Rawson, Playa Unión y la zona. Te orientamos sobre el valor de un inmueble, la documentación y los pasos de la operación.</p>
          <dl className={styles.serviceList}>
            <div><dt>Compra y venta</dt><dd>Comercializamos viviendas, inmuebles comerciales, lotes y desarrollos.</dd></div>
            <div><dt>Administración de alquileres</dt><dd>Gestionamos alquileres residenciales, comerciales e institucionales.</dd></div>
            <div><dt>Tasaciones</dt><dd>Realizamos tasaciones avaladas por un corredor inmobiliario matriculado.</dd></div>
          </dl>
          <Link href='/contact' className={styles.publicButton} prefetch={false}>Contactar al equipo <span aria-hidden='true'>→</span></Link>
        </section>
        <aside className={styles.infoPanel} aria-labelledby='corredor-title'>
          <h2 id='corredor-title'>Corredor responsable</h2>
          <p><strong>Lisandro E. Prada Toledo</strong><br />M.P. Nº 117 COCICH</p>
          <p>Gregorio Mayo 106<br />Rawson, Chubut</p>
          <Link href='/listing_05' prefetch={false}>Ver propiedades <span aria-hidden='true'>→</span></Link>
        </aside>
      </div>
    </BrandPage>
  );
}
