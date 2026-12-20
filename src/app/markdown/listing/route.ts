import {SITE_URL, markdownResponse} from '@/lib/markdown';
import {getCatalog} from '@/components/catalog/catalog-data';
import {catalogCurrencies, filterCatalog, filterCurrency, parseFilters} from '@/components/catalog/catalog-filters';
import {catalogPropertyLine} from '@/components/catalog/catalog-markdown';

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const map = query.get('view') === 'map';
  const canonical = map ? '/listing_14' : '/listing_05';
  const filters = parseFilters(query);
  const catalog = await getCatalog();
  if (!catalog) return markdownResponse('# Catálogo temporalmente no disponible\n', canonical, 503);
  const items = filterCatalog(catalog, filters, filterCurrency(filters, catalogCurrencies(catalog, filters.operation)));

  const body = [
    map ? '# Mapa de propiedades' : '# Propiedades en venta y alquiler',
    '',
    `${items.length} ${items.length === 1 ? 'propiedad' : 'propiedades'} ${filters.sold ? 'con operación cerrada' : 'según los filtros seleccionados'}.`,
    `[Ver listado](${SITE_URL}/listing_05) · [Ver mapa](${SITE_URL}/listing_14) · [Contacto](${SITE_URL}/contact)`,
    '',
    items.length ? items.map(catalogPropertyLine).join('\n') : '_No hay propiedades para estos filtros._',
    '',
  ].join('\n');

  return markdownResponse(body, canonical);
}
