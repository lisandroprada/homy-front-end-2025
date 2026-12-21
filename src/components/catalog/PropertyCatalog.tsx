'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {inquiryHref} from '@/lib/web-inquiries';
import {Suspense, use, useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {formatMoney} from '@/utils/rent-calculator';
import {BrandFooter, BrandHeader} from './BrandChrome';
import {usePropietasWhatsApp} from './BrandWhatsApp';
import type {CatalogProperty} from './catalog-data';
import {optimizedCover} from './catalog-images';
import {catalogCurrencies, defaultFilters, filterCatalog, filterCurrency, normalize, parseFilters, typeName, writeFilters, type Filters, type Operation} from './catalog-filters';
import styles from './PropertyCatalog.module.css';

const CatalogMap = dynamic(() => import('./CatalogMap'), {ssr: false, loading: () => <p className={styles.mapLoading} role='status'>Cargando mapa…</p>});
const RentCalculator = dynamic(() => import('@/components/common/RentCalculator'), {ssr: false});
const PAGE_SIZE = 9;
const HOME_SIZE = 6;
const operations: {value: Operation; label: string}[] = [{value: 'all', label: 'Todas'}, {value: 'rent', label: 'Alquiler'}, {value: 'sale', label: 'Venta'}];
const numberFormat = new Intl.NumberFormat('es-AR', {maximumFractionDigits: 2});
export type CatalogView = 'home' | 'list' | 'map';

function catalogLink(path: '/listing_05' | '/listing_14', filters: Filters) {
  const url = new URL(path, 'https://www.ipropietas.com.ar');
  writeFilters(url, filters);
  return url.pathname + url.search;
}

function countLabel(count: number) {
  return `${count} ${count === 1 ? 'propiedad' : 'propiedades'}`;
}

function propertyFacts(property: CatalogProperty) {
  return [
    property.bedrooms && `${property.bedrooms} ${property.bedrooms === 1 ? 'dormitorio' : 'dormitorios'}`,
    property.bathrooms && `${property.bathrooms} ${property.bathrooms === 1 ? 'baño' : 'baños'}`,
    property.garage && 'Cochera',
    property.area && `${numberFormat.format(property.area)} m²`,
  ].filter(Boolean).join(' · ');
}

function PropertyCard({property, priority, featured, onCalculate}: {property: CatalogProperty; priority: boolean; featured: boolean; onCalculate: (property: CatalogProperty) => void}) {
  const address = normalize(property.title) === normalize(property.address) ? '' : property.address;
  const place = [...new Map([...address.split(','), property.barrio, property.locality?.name]
    .filter((value): value is string => Boolean(value?.trim()))
    .map(value => [normalize(value), value.trim()])).values()].join(', ');
  const facts = propertyFacts(property);
  const label = property.closed || (property.sale && property.rent ? 'Alquiler y venta' : property.rent ? 'Alquiler' : 'Venta');
  const image = property.cover;
  return (
    <article className={styles.card} data-featured={featured || undefined}>
      <Link href={property.href} className={styles.cardLink} prefetch={false}>
        <div className={styles.cover}>
          {image && <Image loader={optimizedCover} src={image} alt={`Foto de ${property.title}`} fill quality={65}
            sizes={featured ? '(min-width: 1280px) 510px, (min-width: 960px) 41vw, (min-width: 650px) 47vw, calc(100vw - 34px)' : '(min-width: 1280px) 390px, (min-width: 960px) 31vw, (min-width: 650px) 47vw, 92vw'}
            preload={priority} fetchPriority={priority ? 'high' : 'low'} />}
          <span className={styles.badge} data-closed={Boolean(property.closed)}>{label}</span>
        </div>
        <div className={styles.cardBody}>
          <h2>{property.title}</h2>
          <p className={styles.location}>{place || typeName(property.type)}</p>
          {facts && <p className={styles.facts}>{facts}</p>}
          {property.closed ? <p className={styles.location}>Ya no está disponible</p> : (
            <div className={styles.prices}>
              {property.rent && <p><strong>{property.rentPrice ? formatMoney(property.rentPrice.amount, property.rentPrice.currency) : 'Consultar alquiler'}</strong>{property.rentPrice && <small> por mes</small>}</p>}
              {property.sale && <p>{property.rent && <small>Venta </small>}<strong>{property.salePrice ? `${property.saleFrom ? 'Desde ' : ''}${formatMoney(property.salePrice.amount, property.salePrice.currency)}` : 'Consultar valor'}</strong></p>}
            </div>
          )}
        </div>
      </Link>
      <div className={styles.cardActions}>
        <Link href={property.href} prefetch={false} className={styles.cardAction} aria-label={`${property.micrositeHref ? 'Ver micrositio' : 'Ver ficha'} de ${property.title}`}>
          {property.micrositeHref ? 'Ver micrositio' : 'Ver ficha'} <span aria-hidden='true'>{property.micrositeHref ? '↗' : '→'}</span>
        </Link>
        {property.micrositeHref && property.webHref && <Link href={property.webHref} prefetch={false} aria-label={`Ficha web de ${property.title}`}>Ficha web</Link>}
        {property.rentPrice && <button className={styles.calculate} type='button' onClick={() => onCalculate(property)}>Calculadora de condiciones</button>}
      </div>
    </article>
  );
}

export default function PropertyCatalog({properties, initialFilters, view, children}: {properties: Promise<CatalogProperty[] | null>; initialFilters: Filters; view: CatalogView; children?: ReactNode}) {
  const home = view === 'home';
  const [filters, setFilters] = useState(initialFilters);
  const [limit, setLimit] = useState(home ? HOME_SIZE : PAGE_SIZE);
  const [legacyMap, setLegacyMap] = useState(false);
  const whatsapp = usePropietasWhatsApp();
  const showMap = view === 'map' || legacyMap;
  useEffect(() => {
    const readLocation = () => {
      const url = new URL(window.location.href);
      setFilters(parseFilters(url.searchParams, url.hash));
      setLegacyMap(url.hash.slice(1).split(',').includes('mapa'));
    };
    readLocation();
    window.addEventListener('popstate', readLocation);
    window.addEventListener('hashchange', readLocation);
    return () => {
      window.removeEventListener('popstate', readLocation);
      window.removeEventListener('hashchange', readLocation);
    };
  }, []);

  function update(next: Filters) {
    const url = new URL(window.location.href);
    writeFilters(url, next);
    if (legacyMap && view !== 'map') url.hash = 'mapa';
    window.history.replaceState(window.history.state, '', url);
    setFilters(next);
    setLimit(home ? HOME_SIZE : PAGE_SIZE);
  }

  return (
    <div className={styles.catalog} data-view={showMap ? 'map' : view}>
      <BrandHeader active={home ? undefined : 'properties'} whatsapp={whatsapp} />
      <main id='main-content' tabIndex={-1}>
        <section className={styles.masthead} aria-labelledby='catalog-title'>
          <div className={styles.intro}>
            <div className={styles.introText}>
              <h1 id='catalog-title'>{showMap ? 'Mapa de propiedades' : home ? 'Encontrá tu próxima propiedad' : 'Propiedades en venta y alquiler'}</h1>
              <p>{home && !showMap ? 'Venta y alquiler en Rawson, Playa Unión y otras localidades de Chubut.' : 'Rawson, Playa Unión y el Valle del Chubut'}</p>
              {home && !showMap && <nav className={styles.inquiryLinks} aria-label='Servicios para propietarios'>
                <Link href={inquiryHref('sell')} prefetch={false}>Vender una propiedad</Link>
                <Link href={inquiryHref('appraise')} prefetch={false}>Solicitar una tasación</Link>
              </nav>}
            </div>
            <label className={styles.search}>
              <span className={styles.visuallyHidden}>Buscar por dirección o nombre</span>
              <span aria-hidden='true' className={styles.searchIcon} />
              <input type='search' value={filters.search} maxLength={120} placeholder='Buscar por dirección o nombre' onChange={event => update({...filters, search: event.target.value})} />
            </label>
          </div>
        </section>
        {home && !showMap && (
          <aside className={styles.featuredProject} aria-labelledby='barrancas-title'>
            <a className={styles.featuredProjectLink} href='https://barrancas.ipropietas.com.ar/'>
              <picture className={styles.featuredProjectPicture}>
                <source media='(max-width: 649px)' srcSet='/brand/propietas/barrancas-blancas-mobile.webp' />
                <Image className={styles.featuredProjectImage} src='/brand/propietas/barrancas-blancas.webp'
                  alt='Costa de Barrancas Blancas al atardecer' fill unoptimized loading='lazy' fetchPriority='low' />
              </picture>
              <div className={styles.featuredProjectCopy}>
                <h2 id='barrancas-title'>Barrancas Blancas</h2>
                <p>Lotes frente al mar en Rawson, cerca de Playa Magagna.</p>
              </div>
              <span className={styles.featuredProjectAction}>Ver el loteo <span aria-hidden='true'>→</span></span>
            </a>
          </aside>
        )}
        <Suspense fallback={<div className={`${styles.main} ${styles.catalogLoading}`}><p role='status'>Cargando propiedades…</p></div>}>
          <CatalogResults inventory={properties} view={view} showMap={showMap} filters={filters} update={update}
            limit={limit} showMore={() => setLimit(limit + PAGE_SIZE)} whatsapp={whatsapp} />
        </Suspense>
        {children}
      </main>
      <BrandFooter />
    </div>
  );
}

type CatalogResultsProps = {
  inventory: Promise<CatalogProperty[] | null>;
  view: CatalogView;
  showMap: boolean;
  filters: Filters;
  update: (filters: Filters) => void;
  limit: number;
  showMore: () => void;
  whatsapp: string;
};

function CatalogResults({inventory, view, showMap, filters, update, limit, showMore, whatsapp}: CatalogResultsProps) {
  const properties = use(inventory);
  const home = view === 'home';
  const [calculation, setCalculation] = useState<CatalogProperty | null>(null);
  const filterDialog = useRef<HTMLDialogElement>(null);
  const currencies = useMemo(() => catalogCurrencies(properties ?? [], filters.operation), [properties, filters.operation]);
  const currency = filterCurrency(filters, currencies);
  const types = useMemo(() => [...new Set(properties?.map(property => property.type))].sort((a, b) => typeName(a).localeCompare(typeName(b), 'es')), [properties]);
  const locations = useMemo(() => {
    const options = new Map<string, string>();
    for (const property of properties ?? []) {
      if (property.locality) options.set(`city:${property.locality._id}`, property.locality.name);
      if (property.barrio && normalize(property.barrio) !== normalize(property.locality?.name ?? '')) options.set(`barrio:${normalize(property.barrio)}`, property.barrio);
    }
    return [...options].sort(([, a], [, b]) => a.localeCompare(b, 'es'));
  }, [properties]);
  const counts = useMemo(() => ({
    all: properties?.filter(property => !property.closed).length ?? 0,
    rent: properties?.filter(property => property.rent).length ?? 0,
    sale: properties?.filter(property => property.sale).length ?? 0,
    closed: properties?.filter(property => property.closed).length ?? 0,
  }), [properties]);

  const results = useMemo(() => filterCatalog(properties ?? [], filters, currency), [properties, filters, currency]);

  function selectOperation(operation: Operation) {
    update({...filters, operation, currency: '', price: 0, order: '', sold: false});
  }

  const selectedLocation = locations.find(([key]) => key === filters.location || key === `city:${filters.location}`)?.[0] ?? filters.location;
  const priceEnabled = filters.operation !== 'all' && Boolean(currency) && !filters.sold;
  const canClear = Object.keys(defaultFilters).some(key => filters[key as keyof Filters] !== defaultFilters[key as keyof Filters]);

  return (
    <div className={styles.main}>
    <div className={styles.toolbar}>
      <div className={styles.toolbarTop}>
        <div className={styles.operations} role='group' aria-label='Operación'>
          {operations.map(({value, label}) => <button key={value} type='button' aria-pressed={filters.operation === value && !filters.sold} onClick={() => selectOperation(value)}>{label}{' '}<span>{counts[value]}</span></button>)}
        </div>
        <div className={styles.actions}>
          <button type='button' onClick={() => filterDialog.current?.showModal()}>Filtros{canClear && <span className={styles.applied} aria-hidden='true' />}</button>
          <Link className={styles.mapAction} href={catalogLink(showMap ? '/listing_05' : '/listing_14', filters)} prefetch={false}>{showMap ? 'Ver lista' : 'Ver mapa'}</Link>
        </div>
      </div>
      <div className={styles.quickTypes} aria-label='Tipo de propiedad'>
        {[['', 'Todo'], ...types.filter(type => ['CASA', 'DEPARTAMENTO', 'DUPLEX', 'LOTE', 'TERRENO'].includes(type)).map(type => [type, typeName(type)])].map(([type, label]) => <button type='button' key={type} aria-pressed={filters.type === type} onClick={() => update({...filters, type})}>{label}</button>)}
      </div>
    </div>
    <div className={styles.resultBar}>
      <p aria-live='polite'>{properties ? countLabel(results.length) : 'Catálogo no disponible'}</p>
      {canClear && <button type='button' onClick={() => update(defaultFilters)}>Limpiar filtros</button>}
    </div>
    {!properties ? <p className={styles.empty}>No pudimos cargar las propiedades. <a href={catalogLink(showMap ? '/listing_14' : '/listing_05', filters)}>Volver a intentar</a>.</p> : showMap ? (
      <CatalogMap properties={results} />
    ) : results.length === 0 ? <p className={styles.empty}>No encontramos propiedades para estos filtros.</p> : (
      <div className={`${styles.grid} ${home && !canClear ? styles.homeGrid : ''}`}>{results.slice(0, limit).map((property, index) => <PropertyCard key={property.id} property={property} priority={index === 0} featured={home && !canClear && index === 0} onCalculate={setCalculation} />)}</div>
    )}
    <div className={styles.more}>
      {home && !showMap && <Link href={catalogLink('/listing_05', filters)} prefetch={false}>Ver todo el catálogo <span aria-hidden='true'>→</span></Link>}
      {!home && !showMap && results.length > limit && <button type='button' onClick={showMore}>Ver más propiedades</button>}
      {!home && counts.closed > 0 && <button type='button' onClick={() => update({...defaultFilters, sold: !filters.sold})}>{filters.sold ? 'Volver a disponibles' : 'Ver vendidas y alquiladas'}</button>}
    </div>
    {!home && properties && properties.length > PAGE_SIZE && (
      <details className={styles.index}>
        <summary>Índice de propiedades</summary>
        <ul>{properties.map(property => <li key={property.id}>
          <Link href={property.href} prefetch={false}>{property.title}</Link>
          {property.micrositeHref && property.webHref && <> · <Link href={property.webHref} aria-label={`Ficha web de ${property.title}`} prefetch={false}>Ficha web</Link></>}
        </li>)}</ul>
      </details>
    )}
      {calculation?.rentPrice && <RentCalculator title={calculation.title} rentAmount={calculation.rentPrice.amount} currency={calculation.rentPrice.currency} whatsappNumber={whatsapp} appearance='propietas' openOnMount onDismiss={() => setCalculation(null)} />}
      <dialog className={styles.dialog} ref={filterDialog} aria-labelledby='catalog-filters-title'>
        <div className={styles.dialogHeader}><h2 id='catalog-filters-title'>Filtros</h2><form method='dialog'><button aria-label='Cerrar filtros'>×</button></form></div>
        <div className={styles.fields}>
          <label>Tipo de propiedad<select value={filters.type} onChange={event => update({...filters, type: event.target.value})}><option value=''>Todos</option>{types.map(type => <option key={type} value={type}>{typeName(type)}</option>)}{filters.type && !types.includes(filters.type) && <option value={filters.type}>{typeName(filters.type)}</option>}</select></label>
          <label>Localidad o barrio<select value={selectedLocation} onChange={event => update({...filters, location: event.target.value})}><option value=''>Todas</option>{locations.map(([value, label]) => <option key={value} value={value}>{label}</option>)}{selectedLocation && !locations.some(([value]) => value === selectedLocation) && <option value={selectedLocation}>{selectedLocation.replace(/^zone:/, '').replaceAll('-', ' ')}</option>}</select></label>
          <label>Dormitorios<select value={filters.bedrooms} onChange={event => update({...filters, bedrooms: Number(event.target.value)})}><option value={0}>Cualquiera</option>{[...new Set([1, 2, 3, 4, ...(filters.bedrooms > 4 ? [filters.bedrooms] : [])])].map(value => <option key={value} value={value}>{value} o más</option>)}</select></label>
          <label>Baños<select value={filters.bathrooms} onChange={event => update({...filters, bathrooms: Number(event.target.value)})}><option value={0}>Cualquiera</option>{[...new Set([1, 2, 3, 4, ...(filters.bathrooms > 4 ? [filters.bathrooms] : [])])].map(value => <option key={value} value={value}>{value} o más</option>)}</select></label>
          {filters.operation !== 'all' && !filters.sold && currencies.length > 1 && <label>Moneda<select value={currency} onChange={event => update({...filters, currency: event.target.value, price: 0, order: ''})}><option value=''>Todas</option>{currencies.map(value => <option key={value} value={value}>{value}</option>)}</select></label>}
          {priceEnabled && <><label>Precio máximo en {currency}<input type='number' inputMode='numeric' min={1} value={filters.price || ''} placeholder='Sin máximo' onChange={event => update({...filters, price: Math.max(0, Math.trunc(Number(event.target.value) || 0))})} /></label><label>Orden<select value={filters.order} onChange={event => update({...filters, order: event.target.value as Filters['order']})}><option value=''>Más recientes</option><option value='low'>Menor precio</option><option value='high'>Mayor precio</option></select></label></>}
          {!priceEnabled && !filters.sold && <p>Elegí una operación y una moneda para filtrar por precio.</p>}
        </div>
        <div className={styles.dialogFooter}><button type='button' onClick={() => update(defaultFilters)}>Limpiar</button><form method='dialog'><button className={styles.primary}>Ver {countLabel(results.length)}</button></form></div>
      </dialog>
    </div>
  );
}
