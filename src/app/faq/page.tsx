import Link from 'next/link';
import {BrandPage} from '@/components/catalog/BrandChrome';
import questions from '@/data/inner-data/FaqData';
import styles from '@/components/catalog/PropertyCatalog.module.css';
import {defaultSocialImage} from '@/lib/social-image';

export const metadata = {
  title: 'Preguntas frecuentes',
  description: 'Respondemos las preguntas más frecuentes sobre compra, venta y alquiler de propiedades en Rawson, Playa Unión, el Valle del Río Chubut, Trelew y Puerto Madryn.',
  alternates: {
    canonical: 'https://www.ipropietas.com.ar/faq',
  },
  openGraph: {
    title: 'Preguntas frecuentes - iPropietas',
    description: 'Respondemos las dudas más comunes sobre propiedades en Rawson y Playa Unión.',
    images: [defaultSocialImage],
  },
};

export default function FaqPage() {
  return (
    <BrandPage title='Preguntas frecuentes' description='Respuestas sobre venta, alquiler, compra y tasación de propiedades.'>
      <div className={styles.informationLayout}>
        <div className={styles.faqGroups}>
          {questions.map(group => (
            <section key={group.id} aria-labelledby={`faq-${group.id}`}>
              <h2 id={`faq-${group.id}`}>{group.title.charAt(0) + group.title.slice(1).toLowerCase()}</h2>
              {group.faq.map(item => <details key={item.id}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
            </section>
          ))}
        </div>
        <aside className={styles.infoPanel} aria-labelledby='faq-contact-title'>
          <h2 id='faq-contact-title'>¿Tenés otra consulta?</h2>
          <p>Contanos qué estás buscando y te orientamos.</p>
          <Link href='/contact' prefetch={false}>Contactanos <span aria-hidden='true'>→</span></Link>
        </aside>
      </div>
    </BrandPage>
  );
}
