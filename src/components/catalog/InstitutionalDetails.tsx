import Link from 'next/link';
import {getPublicPostLinks} from '@/lib/crawlable';
import styles from './PropertyCatalog.module.css';

export default async function InstitutionalDetails() {
  const posts = await getPublicPostLinks(2);
  return (
    <section className={styles.institutional} aria-labelledby='institutional-title'>
      <div className={styles.institutionalInner}>
        <div>
          <h2 id='institutional-title'>Tu inmobiliaria en Rawson y Playa Unión</h2>
          <p>Somos una inmobiliaria familiar. Te acompañamos en la compra, venta y administración de propiedades en el Valle del Chubut.</p>
          <Link href='/about_us_03'>Conocé a Propietas <span aria-hidden='true'>→</span></Link>
        </div>
        <div>
          <h3>¿Querés vender, alquilar o tasar?</h3>
          <p>Hablá con nuestro equipo sobre tu propiedad y los pasos de la operación.</p>
          <Link href='/contact'>Contactanos <span aria-hidden='true'>→</span></Link>
        </div>
        <div>
          <h3>Guías y mercado local</h3>
          <ul>
            {posts.map(post => <li key={post.id}><Link href={post.href}>{post.title}</Link></li>)}
            <li><Link href='/blog_01'>Ver todas las guías</Link></li>
            <li><a href='https://vectia.ar/estadisticas/rawson' target='_blank' rel='noopener noreferrer'>Estadísticas de Rawson <span aria-hidden='true'>↗</span></a></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
