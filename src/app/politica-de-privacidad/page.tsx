import {BrandPage} from '@/components/catalog/BrandChrome';
import PrivacyPolicy from '@/components/inner-pages/privacy-policy';
import styles from '@/components/catalog/PropertyCatalog.module.css';
import {defaultSocialImage} from '@/lib/social-image';

export const metadata = {
  title: 'Política de Privacidad',
  description: 'Política de privacidad de iPropietas: qué datos recopilamos, cómo los usamos y tus derechos sobre ellos.',
  alternates: {
    canonical: 'https://www.ipropietas.com.ar/politica-de-privacidad',
  },
  openGraph: {
    title: 'Política de Privacidad - iPropietas',
    description: 'Qué datos recopilamos y cómo los protegemos en iPropietas.',
    images: [defaultSocialImage],
  },
};

export default function PrivacyPage() {
  return (
    <BrandPage title='Política de privacidad'>
      <article className={styles.bodyCopy}><PrivacyPolicy /></article>
    </BrandPage>
  );
}
