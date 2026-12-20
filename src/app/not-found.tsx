import Link from 'next/link';
import {BrandPage} from '@/components/catalog/BrandChrome';
import styles from '@/components/catalog/PropertyCatalog.module.css';

// Unmatched URLs (and notFound() calls) must answer HTTP 404. The previous catch-all *page* answered 200,
// which Search Console reports as "Soft 404" and exposed the template name in the title.
export const metadata = {
  title: 'Página no encontrada',
  robots: {index: false, follow: true},
};

export default function NotFound() {
  return (
    <BrandPage title='Página no encontrada' description='La página que buscás no está disponible.'>
      <Link href='/' className={styles.publicButton} prefetch={false}>Volver al inicio</Link>
    </BrandPage>
  );
}
