import {BrandPage} from '@/components/catalog/BrandChrome';
import BrandContactForm from '@/components/catalog/BrandContactForm';
import styles from '@/components/catalog/PropertyCatalog.module.css';

export const metadata = {
  title: 'Contacto de la inmobiliaria en Rawson',
  description: 'Contactá a iPropietas por propiedades en venta o alquiler en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn. Estamos en Gregorio Mayo 106, Rawson, Chubut.',
  alternates: {
    canonical: 'https://www.ipropietas.com.ar/contact',
  },
  openGraph: {
    title: 'Contacto de la inmobiliaria en Rawson | iPropietas',
    description: 'Contactá a iPropietas por propiedades en venta o alquiler en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn.',
    images: ['/og/preview.webp'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  name: 'iPropietas',
  url: 'https://www.ipropietas.com.ar',
  email: 'info@ipropietas.com.ar',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Gregorio Mayo 106',
    addressLocality: 'Rawson',
    addressRegion: 'Chubut',
    addressCountry: 'AR',
  },
  sameAs: [
    'https://www.facebook.com/ipropietas',
    'https://www.instagram.com/propietasinmobiliaria/',
  ],
};

export default function ContactPage() {
  return (
    <BrandPage active='contact' title='Contacto' description='Escribinos por una propiedad, una tasación o una consulta sobre alquileres.'>
      <script type='application/ld+json' dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}} />
      <div className={styles.informationLayout}>
        <BrandContactForm />
        <aside className={styles.infoPanel} aria-labelledby='office-title'>
          <h2 id='office-title'>Nuestra oficina</h2>
          <address>Gregorio Mayo 106<br />Rawson, Chubut</address>
          <a href='https://www.google.com/maps/search/?api=1&query=Gregorio%20Mayo%20106%2C%20Rawson%2C%20Chubut' target='_blank' rel='noopener noreferrer'>Cómo llegar <span aria-hidden='true'>↗</span></a>
          <h3>Correo electrónico</h3>
          <a href='mailto:info@ipropietas.com.ar'>info@ipropietas.com.ar</a>
        </aside>
      </div>
    </BrandPage>
  );
}
