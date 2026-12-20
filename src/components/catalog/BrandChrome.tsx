import Image from 'next/image';
import Link from 'next/link';
import type {ReactNode} from 'react';
import BrandWhatsApp from './BrandWhatsApp';
import styles from './PropertyCatalog.module.css';

type Section = 'properties' | 'about' | 'contact';

const navigation: {id: Section; href: string; label: string}[] = [
  {id: 'properties', href: '/listing_05', label: 'Propiedades'},
  {id: 'about', href: '/about_us_03', label: 'Nosotros'},
  {id: 'contact', href: '/contact', label: 'Contacto'},
];

export function BrandHeader({active, whatsapp}: {active?: Section; whatsapp?: string}) {
  const links = navigation.map(item => <Link key={item.id} href={item.href} aria-current={item.id === active ? 'page' : undefined} prefetch={false}>{item.label}</Link>);
  return (
    <header className={styles.header}>
      <a className={styles.skipLink} href='#main-content'>Ir al contenido</a>
      <div className={styles.headerInner}>
        <Link href='/' className={styles.logo} aria-label='Propietas Inmobiliaria, inicio'><Image src='/brand/propietas/logo.svg' width={202} height={83} alt='Propietas Inmobiliaria' unoptimized loading='eager' /></Link>
        <div className={styles.headerActions}>
          <nav className={styles.desktopNav} aria-label='Navegación principal'>{links}</nav>
          <details className={styles.mobileNav}>
            <summary>Menú</summary>
            <nav aria-label='Navegación móvil'>{links}<Link href='/faq' prefetch={false}>Preguntas frecuentes</Link><Link href='/blog_01' prefetch={false}>Guías</Link></nav>
          </details>
          <BrandWhatsApp phone={whatsapp} className={styles.contact} />
        </div>
      </div>
    </header>
  );
}

export function BrandFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <p>Propietas Inmobiliaria · Lisandro E. Prada Toledo, Corredor Inmobiliario M.P. Nº 117 COCICH · Netra S.R.L. CUIT 33-71094361-9 · Gregorio Mayo 106, Rawson, Chubut.</p>
        <p>Las imágenes, medidas y superficies son orientativas y pueden sufrir modificaciones. Precios y disponibilidad sujetos a cambio sin previo aviso.</p>
        <nav aria-label='Información de Propietas'><Link href='/contact' prefetch={false}>Contacto</Link><Link href='/faq' prefetch={false}>Preguntas frecuentes</Link><Link href='/blog_01' prefetch={false}>Guías</Link><Link href='/politica-de-privacidad' prefetch={false}>Privacidad</Link></nav>
      </div>
    </footer>
  );
}

export function BrandPage({active, title, description, children}: {active?: Section; title: string; description?: string; children: ReactNode}) {
  return (
    <div className={styles.catalog}>
      <BrandHeader active={active} />
      <main id='main-content' tabIndex={-1}>
        <section className={styles.masthead} aria-labelledby='page-title'>
          <div className={styles.pageIntro}>
            <h1 id='page-title'>{title}</h1>
            {description && <p>{description}</p>}
          </div>
        </section>
        <div className={styles.pageContent}>{children}</div>
      </main>
      <BrandFooter />
    </div>
  );
}
