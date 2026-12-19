import type {ReactNode} from 'react';
import PropertyCatalog, {type CatalogView} from './PropertyCatalog';
import {getCatalog} from './catalog-data';
import {parseFilters} from './catalog-filters';

export type CatalogSearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function CatalogPage({searchParams, view, children}: {searchParams: CatalogSearchParams; view: CatalogView; children?: ReactNode}) {
  const [resolved, properties] = await Promise.all([searchParams, getCatalog()]);
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(resolved)) {
    if (typeof value === 'string') query.set(key, value);
  }
  return <PropertyCatalog key={view} properties={properties} initialFilters={parseFilters(query)} view={view}>{children}</PropertyCatalog>;
}
