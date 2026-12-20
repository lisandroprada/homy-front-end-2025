'use client';

import Link from 'next/link';
import type {ReactNode} from 'react';
import ListingDetailsFiveArea from '@/components/ListingDetails/listing-details-5/ListingDetailsFiveArea';
import type {getPropertyById} from '@/lib/propertyMetadata';
import Wrapper from '@/layouts/Wrapper';
import {BrandFooter, BrandHeader} from './BrandChrome';
import styles from './PropertyCatalog.module.css';

export type MicrositePropertyProps = {
  property: NonNullable<Awaited<ReturnType<typeof getPropertyById>>>;
  microsite: string;
  schema: ReactNode;
  children: ReactNode;
};

export default function MicrositeProperty({property, microsite, schema, children}: MicrositePropertyProps) {
  return (
    <Wrapper>
      {schema}
      <div className={`${styles.catalog} ${styles.detailChrome}`}><BrandHeader active='properties' /></div>
      <main id='main-content' tabIndex={-1} className={styles.propertyDetail}>
        <nav className={styles.detailNav} aria-label='Navegación de la propiedad'>
          <Link href='/listing_05' prefetch={false}>Volver a propiedades</Link>
          <a href={microsite}>Ver micrositio</a>
        </nav>
        <ListingDetailsFiveArea property={property} compact />
        {children}
      </main>
      <div className={`${styles.catalog} ${styles.detailChrome}`}><BrandFooter /></div>
    </Wrapper>
  );
}
