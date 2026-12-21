import {Suspense} from 'react';
import {publicMicrositeUrl} from '@/components/catalog/catalog-data';
import {notFound} from 'next/navigation';
import {getPropertyById, buildJsonLd, buildMetadata, serializeJsonLd} from '@/lib/propertyMetadata';
import {PropertyLinkIndex} from '@/components/seo/CrawlableLinks';
import {getPublicPropertyLinks, pickSimilar} from '@/lib/crawlable';
import StandardProperty, {SimilarPropertyLinks} from '@/components/catalog/StandardProperty';
import MicrositePropertyView from '@/components/catalog/MicrositePropertyView';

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
  if (!microsite || property.status === 'ALQUILADO') {
    return (
      <StandardProperty property={property} schema={schema}>
        <Suspense fallback={null}>
          <SimilarProperties id={id} type={property.type} locality={property.locality?.name} standard />
        </Suspense>
      </StandardProperty>
    );
  }

  return (
    <MicrositePropertyView property={property} microsite={microsite} schema={schema}>
      <Suspense fallback={null}>
        <SimilarProperties id={id} type={property.type} locality={property.locality?.name} />
      </Suspense>
    </MicrositePropertyView>
  );
}

export async function generateMetadata({params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  const property = await getPropertyById(id);
  if (!property) return {};

  return buildMetadata(property, id);
}
