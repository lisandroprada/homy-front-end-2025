import {SITE_URL, markdownResponse} from '@/lib/markdown';
import {getCatalog} from '@/components/catalog/catalog-data';
import {catalogPropertyLine} from '@/components/catalog/catalog-markdown';

export async function GET() {
  const catalog = await getCatalog();
  const items = (catalog ?? []).filter(property => !property.closed).slice(0, 6);

  const body = [
    '# iPropietas',
    '',
    'Portal inmobiliario de Argentina: propiedades en venta y alquiler (casas, departamentos, lotes) publicadas por Rentia.',
    '',
    '## Dónde encontrar cada cosa',
    `- [Buscador de propiedades](${SITE_URL}/listing_05)`,
    `- [Mapa de propiedades](${SITE_URL}/listing_14)`,
    `- [Blog](${SITE_URL}/blog_01)`,
    `- [Contacto](${SITE_URL}/contact)`,
    `- [Nosotros](${SITE_URL}/about_us_03)`,
    `- [Preguntas frecuentes](${SITE_URL}/faq)`,
    `- [Mapa del sitio](${SITE_URL}/sitemap.xml)`,
    '',
    '## Propiedades destacadas',
    items.length ? items.map(catalogPropertyLine).join('\n') : '_El catálogo no tiene resultados disponibles en este momento._',
    '',
  ].join('\n');

  return markdownResponse(body, '/');
}
