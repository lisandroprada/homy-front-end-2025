import type {CatalogProperty} from './catalog-data';

const types: Record<string, string> = {
  CASA: 'Casas', DEPARTAMENTO: 'Departamentos', DUPLEX: 'Dúplex', TRIPLEX: 'Tríplex',
  LOTE: 'Lotes', TERRENO: 'Terrenos', LOCAL: 'Locales comerciales', LOCAL_COMERCIAL: 'Locales comerciales',
  OFICINA: 'Oficinas', LOFT: 'Lofts', PH: 'PH', GALPON: 'Galpones', QUINTA: 'Quintas', CHACRA: 'Chacras', ESTUDIO: 'Estudios',
};

const catalogQueryKeys = ['publishForSale', 'publishForRent', 'operation', 'type', 'locality', 'q', 'bedrooms', 'bathrooms', 'currency', 'price', 'sort', 'availability'];

export type Operation = 'all' | 'sale' | 'rent';
export type PriceOrder = '' | 'low' | 'high';
export type Filters = {
  operation: Operation;
  type: string;
  location: string;
  search: string;
  bedrooms: number;
  bathrooms: number;
  currency: string;
  price: number;
  order: PriceOrder;
  sold: boolean;
};

export const defaultFilters: Filters = {operation: 'all', type: '', location: '', search: '', bedrooms: 0, bathrooms: 0, currency: '', price: 0, order: '', sold: false};

export function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export function zoneKey(value: string) {
  return normalize(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function typeName(type: string) {
  return types[type] ?? (type.charAt(0) + type.slice(1).toLocaleLowerCase('es-AR').replaceAll('_', ' '));
}

function nonNegative(value: string | null) {
  if (!value || !/^\d+$/.test(value)) return 0;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : 0;
}

export function parseFilters(params: URLSearchParams, hash = ''): Filters {
  const filters = {...defaultFilters};
  const operation = params.get('operation');
  const buy = params.get('publishForSale') === 'true';
  const rent = params.get('publishForRent') === 'true';
  if (operation === 'sale' || operation === 'rent') filters.operation = operation;
  else if (buy !== rent) filters.operation = buy ? 'sale' : 'rent';

  const rawType = params.get('type') || '';
  filters.type = normalize(rawType).replace(/^buy_|^rent_/, '').toUpperCase();
  filters.location = (params.get('locality') || '').slice(0, 120);
  filters.search = (params.get('q') || '').slice(0, 120);
  filters.bedrooms = Math.min(99, nonNegative(params.get('bedrooms')));
  filters.bathrooms = Math.min(99, nonNegative(params.get('bathrooms')));
  filters.currency = (params.get('currency') || '').toUpperCase().slice(0, 3);
  filters.price = nonNegative(params.get('price'));
  const order = params.get('sort');
  if (order === 'low' || order === 'high') filters.order = order;
  filters.sold = filters.operation !== 'rent' && params.get('availability') === 'sold';

  // Campaign parameters can accompany legacy fragment filters without overriding them.
  if (hash && !catalogQueryKeys.some(key => params.has(key))) {
    for (const token of hash.replace(/^#/, '').split(',')) {
      if (token === 'alquiler') filters.operation = 'rent';
      else if (token === 'venta') filters.operation = 'sale';
      else if (/^d[1-9]$/.test(token)) filters.bedrooms = Number(token.slice(1));
      else if (/^p\d+$/.test(token)) filters.price = nonNegative(token.slice(1));
      else if (token === 'depto' || token === 'deptos') filters.type = 'DEPARTAMENTO';
      else if (types[token.toUpperCase()]) filters.type = token.toUpperCase();
      else if (token !== 'mapa' && /^[a-z][a-z0-9-]*$/.test(token)) filters.location = `zone:${token}`;
    }
  }
  return filters;
}

export function writeFilters(url: URL, filters: Filters) {
  const params = url.searchParams;
  for (const key of catalogQueryKeys) params.delete(key);
  if (filters.operation === 'sale') params.set('publishForSale', 'true');
  if (filters.operation === 'rent') params.set('publishForRent', 'true');
  for (const [key, value] of Object.entries({type: filters.type, locality: filters.location, q: filters.search, bedrooms: filters.bedrooms, bathrooms: filters.bathrooms, currency: filters.currency, price: filters.price, sort: filters.order, availability: filters.sold ? 'sold' : ''})) {
    if (value) params.set(key, String(value));
  }
  url.hash = '';
}

export function priceFor(property: CatalogProperty, operation: Operation) {
  return operation === 'rent' ? property.rentPrice : operation === 'sale' ? property.salePrice : undefined;
}

export function catalogCurrencies(properties: CatalogProperty[], operation: Operation) {
  return [...new Set(properties.map(property => priceFor(property, operation)?.currency).filter((value): value is string => Boolean(value)))].sort();
}

export function filterCurrency(filters: Filters, currencies: string[]) {
  const preferred = filters.operation === 'rent' ? 'ARS' : 'USD';
  if (filters.currency) return filters.currency;
  if (currencies.length === 1) return currencies[0];
  if (filters.price) return currencies.includes(preferred) ? preferred : currencies[0] ?? '';
  return '';
}

export function filterCatalog(properties: CatalogProperty[], filters: Filters, currency: string) {
  const filtered = properties.filter(property => matches(property, filters, currency));
  if (!filters.order || !currency || filters.operation === 'all') return filtered;
  const direction = filters.order === 'low' ? 1 : -1;
  return filtered.sort((a, b) => {
    const first = priceFor(a, filters.operation);
    const second = priceFor(b, filters.operation);
    if (first?.currency !== currency) return second?.currency === currency ? 1 : 0;
    if (second?.currency !== currency) return -1;
    return (first.amount - second.amount) * direction;
  });
}

function locationMatches(property: CatalogProperty, value: string) {
  const place = normalize(value);
  if (place.startsWith('barrio:')) return normalize(property.barrio || '') === place.slice(7);
  if (place.startsWith('zone:')) return zoneKey(property.barrio || property.locality?.name || '') === place.slice(5);
  const city = place.replace(/^city:/, '');
  return property.locality?._id === city || normalize(property.locality?.name || '') === city;
}

export function matches(property: CatalogProperty, filters: Filters, currency: string) {
  if (Boolean(property.closed) !== filters.sold) return false;
  if (!property.closed && filters.operation === 'rent' && !property.rent) return false;
  if (!property.closed && filters.operation === 'sale' && !property.sale) return false;
  if (filters.type && (filters.type === 'LOCAL' || filters.type === 'LOCAL_COMERCIAL' ? !['LOCAL', 'LOCAL_COMERCIAL'].includes(property.type) : property.type !== filters.type)) return false;
  if (filters.location && !locationMatches(property, filters.location)) return false;
  if (filters.bedrooms && (property.bedrooms ?? 0) < filters.bedrooms) return false;
  if (filters.bathrooms && (property.bathrooms ?? 0) < filters.bathrooms) return false;
  const search = normalize(filters.search);
  if (search && !normalize(`${property.title} ${property.address} ${property.barrio ?? ''} ${property.locality?.name ?? ''}`).includes(search)) return false;
  if (filters.operation !== 'all' && (filters.price || filters.currency)) {
    const price = priceFor(property, filters.operation);
    return Boolean(price && (!currency || price.currency === currency) && (!filters.price || price.amount <= filters.price));
  }
  return true;
}
