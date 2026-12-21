import Link from 'next/link';
import {BrandPage} from '@/components/catalog/BrandChrome';
import styles from '@/components/catalog/PropertyCatalog.module.css';
import {defaultSocialImage} from '@/lib/social-image';

export const metadata = {
  title: 'Nuestros agentes inmobiliarios',
  description: 'Conocé al equipo de agentes inmobiliarios de iPropietas. Profesionales con conocimiento del mercado de Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn.',
  alternates: {
    canonical: 'https://www.ipropietas.com.ar/agent',
  },
  openGraph: {
    title: 'Nuestros agentes inmobiliarios - iPropietas',
    description: 'Conocé al equipo de agentes inmobiliarios de iPropietas en Rawson y Playa Unión.',
    images: [defaultSocialImage],
  },
};
export default function AgentPage() {
  return (
    <BrandPage active='about' title='Nuestro equipo' description='Atención inmobiliaria en Rawson y Playa Unión.'>
      <div className={styles.informationLayout}>
        <section className={styles.bodyCopy}>
          <h2>Lisandro E. Prada Toledo</h2>
          <p>Corredor inmobiliario responsable. M.P. Nº 117 COCICH.</p>
          <Link href='/contact' className={styles.publicButton} prefetch={false}>Contactar a Propietas</Link>
        </section>
        <aside className={styles.infoPanel} aria-label='Información de la oficina'>
          <h2>Oficina</h2>
          <address>Gregorio Mayo 106<br />Rawson, Chubut</address>
          <Link href='/about_us_03' prefetch={false}>Conocé a la inmobiliaria</Link>
        </aside>
      </div>
    </BrandPage>
  );
}
