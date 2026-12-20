import {SITE_URL, typeLabel, formatMoney} from '@/lib/markdown';
import type {CatalogProperty} from './catalog-data';

export function catalogPropertyLine(property: CatalogProperty) {
  const title = property.title.replace(/[\\[\]\n\r]/g, ' ');
  const href = new URL(property.href, SITE_URL);
  const location = property.barrio || property.locality?.name || property.address;
  const sale = property.sale && `Venta: ${property.saleFrom ? 'desde ' : ''}${formatMoney(property.salePrice) ?? 'consultar'}`;
  const rent = property.rent && `Alquiler mensual: ${formatMoney(property.rentPrice) ?? 'consultar'}`;
  const facts = [typeLabel(property.type), location, property.closed, sale, rent, property.bedrooms ? `Dormitorios: ${property.bedrooms}` : null].filter(Boolean);
  const web = property.micrositeHref && property.webHref ? ` · [Ficha en iPropietas](${SITE_URL}${property.webHref})` : '';
  return `- [${title}](<${href.href}>) · ${facts.join(' · ')}${web}`;
}
