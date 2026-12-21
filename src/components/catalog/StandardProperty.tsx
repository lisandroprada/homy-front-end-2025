import Link from 'next/link';
import type {ReactNode} from 'react';
import {formatMoney, htmlToText, propertyAvailability, propertyLocation, typeLabel} from '@/lib/markdown';
import {imagesOf} from '@/lib/propertyMetadata';
import type {PropertyLink} from '@/lib/crawlable';
import {canRequestVisit, inquiryHref} from '@/lib/web-inquiries';
import {getPropertySpaceEntries, getPropertySpaces} from '@/utils/property-spaces';
import {BrandFooter, BrandHeader} from './BrandChrome';
import BrandWhatsApp from './BrandWhatsApp';
import PropertyGallery from './PropertyGallery';
import {publicMicrositeUrl} from './catalog-data';
import catalog from './PropertyCatalog.module.css';
import styles from './StandardProperty.module.css';

type PublicProperty = Parameters<typeof propertyLocation>[0] & Parameters<typeof propertyAvailability>[0] & {
  _id?: string;
  title?: string;
  name?: string;
  type?: string;
  detailedDescription?: string;
  description?: string;
  publishForSale?: boolean;
  publishForRent?: boolean;
  valueForSale?: Parameters<typeof formatMoney>[0];
  valueForRent?: Parameters<typeof formatMoney>[0];
  specs?: Parameters<typeof getPropertySpaces>[1] & {rooms?: number; totalSquareMeters?: number; coveredSquareMeters?: number};
  spaces?: unknown;
  amenities?: string[];
  floorPlans?: {url: string}[];
  lat?: number;
  lng?: number;
};

const number = new Intl.NumberFormat('es-AR');

export function SimilarPropertyLinks({items}: {items: PropertyLink[]}) {
  if (!items.length) return null;
  return (
    <section className={styles.section} aria-labelledby='similar-title'>
      <h2 id='similar-title'>Propiedades similares</h2>
      <ul className={styles.similar}>
        {items.map(item => (
          <li key={item.id}>
            <Link href={item.href} prefetch={false}>{item.title}</Link>
            {item.detail && <span>{item.detail}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function StandardProperty({property, schema, children}: {property: PublicProperty; schema: ReactNode; children: ReactNode}) {
  const type = typeLabel(property.type?.toUpperCase());
  const title = property.title || property.name || property.address || type;
  const where = propertyLocation(property);
  const {label: availability, canOffer} = propertyAvailability(property);
  const sale = property.publishForSale && canOffer;
  const rent = property.publishForRent && canOffer;
  const salePrice = formatMoney(property.valueForSale);
  const rentPrice = formatMoney(property.valueForRent);
  const images = imagesOf(property);
  const description = htmlToText(property.detailedDescription || property.description);
  const specs = property.specs;
  const facts = [
    {label: 'Superficie cubierta', value: specs?.coveredSquareMeters, unit: ' m²'},
    {label: 'Superficie total', value: specs?.totalSquareMeters, unit: ' m²'},
    {label: 'Dormitorios', value: specs?.bedrooms},
    {label: 'Baños', value: specs?.bathrooms},
    {label: 'Ambientes', value: specs?.rooms},
    {label: 'Cocheras', value: specs?.garageCount},
  ].filter(fact => typeof fact.value === 'number' && Number.isFinite(fact.value) && fact.value > 0);
  const amenities = (property.amenities ?? []).filter(value => typeof value === 'string').map(value => value.replaceAll('_', ' '));
  const spaces = getPropertySpaceEntries(getPropertySpaces(property.spaces, specs), amenities);
  const plans = (property.floorPlans ?? []).map(plan => publicMicrositeUrl(plan.url)).filter(Boolean);
  const {lat, lng} = property;
  const coordinates = typeof lat === 'number' && typeof lng === 'number' && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat || lng) ? `${lat},${lng}` : undefined;
  const map = coordinates ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates)}` : undefined;
  return (
    <div className={catalog.catalog}>
      {schema}
      <BrandHeader active='properties' />
      <main id='main-content' className={styles.page} tabIndex={-1}>
        <nav className={styles.back} aria-label='Navegación de la propiedad'>
          <Link href='/listing_05' prefetch={false}>← Todas las propiedades</Link>
        </nav>
        <article aria-labelledby='property-title'>
          <header className={styles.heading}>
            <h1 id='property-title'>{title}</h1>
            {where && <p>{where}</p>}
          </header>
          <div className={styles.hero} data-photo={images.length > 0}>
            {images.length > 0 && <PropertyGallery images={images} title={title} />}
            <section className={styles.summary} aria-label='Precio y características'>
              <p className={styles.operation}>{[type, sale && rent ? 'Venta y alquiler' : sale ? 'Venta' : rent ? 'Alquiler' : undefined, availability].filter(Boolean).join(' · ')}</p>
              {sale && <p className={styles.price}>{salePrice || 'Consultar precio de venta'}{rent && salePrice && <small>Venta</small>}</p>}
              {rent && <p className={styles.price}>{rentPrice || 'Consultar alquiler'}{rentPrice && <small>por mes</small>}</p>}
              {facts.length > 0 && (
                <dl className={styles.facts}>
                  {facts.map(({label, value, unit}) => (
                    <div key={label}><dt>{label}</dt><dd>{number.format(value!)}{unit}</dd></div>
                  ))}
                </dl>
              )}
              {canOffer && (sale || rent) ? (
                <div className={styles.actions}>
                  {canRequestVisit(property) && <Link className={styles.action} href={inquiryHref('visit', property._id)} prefetch={false}>Coordinar una visita</Link>}
                  <BrandWhatsApp className={styles.secondaryAction} message={`Hola, quiero consultar por ${title}.`} />
                </div>
              ) : <Link className={styles.action} href='/listing_05' prefetch={false}>Ver propiedades disponibles</Link>}
            </section>
          </div>
          {description && (
            <section className={styles.section} aria-labelledby='description-title'>
              <h2 id='description-title'>Descripción</h2>
              <p className={styles.description}>{description}</p>
            </section>
          )}
          {spaces.length > 0 && (
            <section className={styles.section} aria-labelledby='spaces-title'>
              <h2 id='spaces-title'>Ambientes y comodidades</h2>
              <ul className={styles.spaces}>
                {spaces.map(({key, label, quantity}) => <li key={key}>{quantity && quantity > 1 ? `${quantity} · ` : ''}{label}</li>)}
              </ul>
            </section>
          )}
          {(map || plans.length > 0) && (
            <section className={styles.section} aria-labelledby='location-title'>
              <h2 id='location-title'>{map ? 'Ubicación' : 'Planos'}</h2>
              <ul className={styles.resources}>
                {map && <li><a href={map}>Abrir ubicación en Google Maps</a></li>}
                {plans.map((url, index) => <li key={url}><a href={url}>Abrir plano {index + 1}</a></li>)}
              </ul>
            </section>
          )}
          {children}
        </article>
      </main>
      <BrandFooter />
    </div>
  );
}
