import Link from 'next/link';
import {Suspense} from 'react';
import ListingDetailsFiveArea from '@/components/ListingDetails/listing-details-5/ListingDetailsFiveArea';
import {BrandFooter, BrandHeader} from '@/components/catalog/BrandChrome';
import {publicMicrositeUrl} from '@/components/catalog/catalog-data';
import styles from '@/components/catalog/PropertyCatalog.module.css';
import Wrapper from '@/layouts/Wrapper';
import {notFound} from 'next/navigation';
import {getPropertyById, buildJsonLd, buildMetadata, serializeJsonLd} from '@/lib/propertyMetadata';
import {PropertyLinkIndex} from '@/components/seo/CrawlableLinks';
import {getPublicPropertyLinks, pickSimilar} from '@/lib/crawlable';
import StandardProperty, {SimilarPropertyLinks} from '@/components/catalog/StandardProperty';

async function SimilarProperties({id, type, locality, standard}: {id: string; type?: string; locality?: string; standard?: boolean}) {
  const items = pickSimilar(await getPublicPropertyLinks(), {id, type, locality});
  return standard ? <SimilarPropertyLinks items={items} /> : <PropertyLinkIndex title='Propiedades similares' items={items} />;
}

export default async function Page({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const property = await getPropertyById(id);
  if (!property) return notFound();
  const microsite = publicMicrositeUrl(property.microsite?.url);
  const schema = <script type='application/ld+json' dangerouslySetInnerHTML={{__html: serializeJsonLd(buildJsonLd(property, id))}} />;
  if (!microsite) {
    return (
      <StandardProperty property={property} schema={schema}>
        <Suspense fallback={null}>
          <SimilarProperties id={id} type={property.type} locality={property.locality?.name} standard />
        </Suspense>
      </StandardProperty>
    );
  }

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
        <Suspense fallback={null}>
          <SimilarProperties id={id} type={property.type} locality={property.locality?.name} />
        </Suspense>
      </main>
      <div className={`${styles.catalog} ${styles.detailChrome}`}><BrandFooter /></div>
    </Wrapper>
  );
}

export async function generateMetadata({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const property = await getPropertyById(id);
  if (!property) return {};

  return buildMetadata(property, id);
}
