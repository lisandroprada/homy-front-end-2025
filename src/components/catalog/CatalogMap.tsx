'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import L, {type LatLngBounds, type Map as LeafletMap, type Marker, type MarkerClusterGroup} from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import {formatMoney} from '@/utils/rent-calculator';
import type {CatalogProperty} from './catalog-data';
import {optimizedCover} from './catalog-images';
import styles from './PropertyCatalog.module.css';

const INITIAL_CENTER: L.LatLngTuple = [-43.30, -65.10];

function frameProperties(view: LeafletMap, group: MarkerClusterGroup) {
  const bounds = group.getBounds();
  if (bounds.isValid()) view.fitBounds(bounds, {padding: [32, 32], maxZoom: 15});
  else view.setView(INITIAL_CENTER, 11);
}

export default function CatalogMap({properties}: {properties: CatalogProperty[]}) {
  const canvas = useRef<HTMLDivElement>(null);
  const currentMap = useRef<LeafletMap | null>(null);
  const clusters = useRef<MarkerClusterGroup | null>(null);
  const markers = useRef(new Map<string, Marker>());
  const didFrame = useRef(false);
  const [bounds, setBounds] = useState<LatLngBounds>();
  const [active, setActive] = useState<string>();

  const located = useMemo(() => properties.filter((item): item is CatalogProperty & {lat: number; lng: number} => (
    typeof item.lat === 'number' && typeof item.lng === 'number' && Math.abs(item.lat) <= 90 && Math.abs(item.lng) <= 180 && (item.lat !== 0 || item.lng !== 0)
  )), [properties]);

  useEffect(() => {
    if (!canvas.current) return;
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const view = L.map(canvas.current, {
      zoomControl: false,
      scrollWheelZoom: true,
      touchZoom: true,
      doubleClickZoom: true,
      dragging: true,
      zoomAnimation: animate,
      fadeAnimation: animate,
      markerZoomAnimation: animate,
      maxZoom: 19,
    }).setView(INITIAL_CENTER, 11);
    L.control.zoom({zoomInTitle: 'Acercar mapa', zoomOutTitle: 'Alejar mapa'}).addTo(view);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(view);
    const group = L.markerClusterGroup({
      animate,
      maxClusterRadius: 48,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      spiderfyOnMaxZoom: true,
      iconCreateFunction: cluster => {
        const badge = document.createElement('span');
        const count = cluster.getChildCount();
        badge.textContent = String(count);
        badge.setAttribute('aria-label', `Acercar grupo de ${count} propiedades`);
        return L.divIcon({html: badge, className: styles.clusterPin, iconSize: [40, 40]});
      },
    }).addTo(view);
    currentMap.current = view;
    clusters.current = group;
    const updateBounds = () => {
      const visibleBounds = view.getBounds();
      setBounds(previous => previous?.equals(visibleBounds) ? previous : visibleBounds);
      setActive(id => {
        const pin = id ? markers.current.get(id) : undefined;
        return pin && visibleBounds.contains(pin.getLatLng()) ? id : undefined;
      });
    };
    view.on('moveend resize', updateBounds);
    view.on('click', () => setActive(undefined));
    updateBounds();
    const resize = new ResizeObserver(() => view.invalidateSize({pan: false}));
    resize.observe(canvas.current);
    return () => {
      resize.disconnect();
      view.remove();
      currentMap.current = null;
      clusters.current = null;
      didFrame.current = false;
    };
  }, []);

  useEffect(() => {
    const group = clusters.current;
    const view = currentMap.current;
    if (!group || !view) return;
    group.clearLayers();
    const entries = located.map(item => {
      const title = document.createElement('span');
      title.textContent = item.title;
      const icon = L.divIcon({
        className: item.rent ? `${styles.mapPin} ${styles.rentPin}` : styles.mapPin,
        iconSize: [17, 17], iconAnchor: [8, 8], tooltipAnchor: [0, -8],
      });
      const pin = L.marker([item.lat, item.lng], {icon, title: item.title}).bindTooltip(title);
      pin.on('click', () => setActive(item.id));
      return [item.id, pin] as const;
    });
    markers.current = new Map(entries);
    group.addLayers(entries.map(([, pin]) => pin));
    setActive(id => id && markers.current.has(id) ? id : undefined);
    if (!didFrame.current && entries.length > 0) {
      didFrame.current = true;
      frameProperties(view, group);
    }
  }, [located]);

  function highlight(id: string) {
    setActive(id);
    const pin = markers.current.get(id);
    if (pin) clusters.current?.zoomToShowLayer(pin, () => {});
  }

  const visible = bounds ? located.filter(item => bounds.contains([item.lat, item.lng])) : [];
  const selected = visible.find(item => item.id === active);
  const missing = properties.length - located.length;
  return (
    <div className={styles.mapLayout}>
      <section className={styles.mapFrame} aria-label='Ubicación de las propiedades filtradas'>
        <div ref={canvas} className={styles.mapCanvas} />
        <button type='button' className={styles.mapReset} onClick={() => {
          setActive(undefined);
          if (currentMap.current && clusters.current) frameProperties(currentMap.current, clusters.current);
        }}>Ver todos los puntos</button>
        {selected && (
          <div className={styles.mapSelection}>
            {selected.cover && (
              <Image className={styles.mapSelectionPhoto} loader={optimizedCover} src={selected.cover} alt='' width={72} height={72} quality={65} />
            )}
            <div className={styles.mapSelectionBody}>
              <div aria-live='polite'>
                <strong>{selected.title}</strong>
                {selected.closed ? <p>{selected.closed}</p> : (
                  <>
                    {selected.rent && <p>{selected.rentPrice ? `${formatMoney(selected.rentPrice.amount, selected.rentPrice.currency)} por mes` : 'Consultar alquiler'}</p>}
                    {selected.sale && <p>{selected.salePrice ? `${selected.saleFrom ? 'Desde ' : ''}${formatMoney(selected.salePrice.amount, selected.salePrice.currency)}` : 'Consultar valor de venta'}</p>}
                  </>
                )}
              </div>
              <Link href={selected.href} prefetch={false}>{selected.micrositeHref ? 'Ver micrositio' : 'Ver ficha'} <span aria-hidden='true'>{selected.micrositeHref ? '↗' : '→'}</span></Link>
            </div>
            <button type='button' className={styles.mapSelectionClose} aria-label='Cerrar tarjeta de la propiedad' onClick={() => setActive(undefined)}>×</button>
          </div>
        )}
      </section>
      <aside className={styles.mapInfo} aria-label='Resultados del mapa'>
        <p className={styles.mapCount} role='status'>{visible.length === 1 ? '1 propiedad en el área visible' : `${visible.length} propiedades en el área visible`}</p>
        {missing > 0 && <p className={styles.mapNote}>{missing} sin ubicación en el mapa</p>}
        {located.length === 0 && <p className={styles.mapNote}>Ninguna propiedad con estos filtros tiene un punto en el mapa.</p>}
        {located.length > 0 && visible.length === 0 && <p className={styles.mapNote}>Mové el mapa, alejá el zoom o elegí Ver todos los puntos.</p>}
        <ul className={styles.mapList} aria-label='Propiedades en el área visible'>
          {visible.map(item => (
            <li key={item.id}>
              <button type='button' aria-pressed={selected?.id === item.id} onClick={() => highlight(item.id)}>
                <strong>{item.title}</strong>
                <span>{item.barrio || item.locality?.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
