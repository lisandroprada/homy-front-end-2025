import {PUBLIC_API} from '@/lib/markdown';
import {filterPropertyImageVisibility} from '@/utils/property-image-visibility';

type Price = {amount: number; currency: string};
type Place = {_id: string; name: string};

export interface CatalogProperty {
  id: string;
  title: string;
  address: string;
  locality?: Place;
  barrio?: string;
  type: string;
  sold: boolean;
  sale: boolean;
  rent: boolean;
  salePrice?: Price;
  rentPrice?: Price;
  saleFrom?: boolean;
  cover?: string;
  bedrooms?: number;
  bathrooms?: number;
  garage?: number;
  area?: number;
  lat?: number;
  lng?: number;
}

interface PublicProperty {
  _id: string;
  title?: string;
  address?: string;
  locality?: Place;
  barrio?: string;
  type?: string;
  status: string;
  publishForSale?: boolean;
  publishForRent?: boolean;
  valueForSale?: Price;
  valueForRent?: Price;
  imgCover?: {thumbWeb?: string};
  img?: {thumb?: string; thumbWeb?: string}[];
  lots?: {price?: number; currency?: string; status?: string}[];
  specs?: {bedrooms?: number; bathrooms?: number; garageCount?: number; coveredSquareMeters?: number; totalSquareMeters?: number};
  lat?: number;
  lng?: number;
}

interface PublicPage {
  items: PublicProperty[];
  meta: {totalPages: number};
}

function publicPrice(price?: Price) {
  return price && Number.isFinite(price.amount) && price.amount > 0 ? price : undefined;
}

function toCatalogProperty(raw: PublicProperty): CatalogProperty {
  const property = filterPropertyImageVisibility(raw);
  const sold = property.status === 'VENDIDO';
  const sale = !sold && property.publishForSale === true;
  const rent = !sold && property.publishForRent === true;
  const lots = sale ? (property.lots ?? []).filter(lot => lot.price && lot.price > 0 && lot.currency && !['vendido', 'sold'].includes(lot.status ?? '')) : [];
  const comparableLots = new Set(lots.map(lot => lot.currency)).size === 1;
  const lowestLot = comparableLots ? lots.reduce((lowest, lot) => lot.price! < lowest.price! ? lot : lowest) : undefined;
  const specs = property.specs;
  return {
    id: property._id,
    title: property.title || property.address || 'Propiedad',
    address: property.address || '',
    locality: property.locality,
    barrio: property.barrio,
    type: property.type || 'PROPIEDAD',
    sold,
    sale,
    rent,
    salePrice: lowestLot ? {amount: lowestLot.price!, currency: lowestLot.currency!} : sale ? publicPrice(property.valueForSale) : undefined,
    rentPrice: rent ? publicPrice(property.valueForRent) : undefined,
    saleFrom: comparableLots && new Set(lots.map(lot => lot.price)).size > 1,
    cover: property.imgCover?.thumbWeb || property.img?.[0]?.thumb || property.img?.[0]?.thumbWeb,
    bedrooms: specs?.bedrooms,
    bathrooms: specs?.bathrooms,
    garage: specs?.garageCount,
    area: specs?.coveredSquareMeters || specs?.totalSquareMeters,
    lat: property.lat,
    lng: property.lng,
  };
}

async function getPage(page: number): Promise<PublicPage> {
  const response = await fetch(`${PUBLIC_API}/property/public?page=${page}&pageSize=100&sort=-createdAt`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error(`Rentia catálogo: HTTP ${response.status}`);
  return response.json();
}

/** One compact card per public UUID. The API owns visibility for both the list and details. */
export async function getCatalog(): Promise<CatalogProperty[] | null> {
  try {
    const first = await getPage(0);
    const rest = await Promise.all(Array.from({length: Math.max(0, first.meta.totalPages - 1)}, (_, index) => getPage(index + 1)));
    const unique = new Map([first, ...rest].flatMap(page => page.items).map(property => [property._id, property]));
    return [...unique.values()].map(toCatalogProperty);
  } catch (error) {
    console.error('No se pudo cargar el catálogo público', error);
    return null;
  }
}
