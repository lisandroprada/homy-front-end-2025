'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import Link from 'next/link';
import {circleMarker, featureGroup, map, tileLayer, type CircleMarker} from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type {CatalogProperty} from './catalog-data';
import styles from './PropertyCatalog.module.css';

export default function CatalogMap({properties}: {properties: CatalogProperty[]}) {
  const canvas = useRef<HTMLDivElement>(null);
  const markers = useRef(new Map<string, CircleMarker>());
  const [active, setActive] = useState<string>();
  const located = useMemo(() => properties.filter((item): item is CatalogProperty & {lat: number; lng: number} => (
    typeof item.lat === 'number' && typeof item.lng === 'number' && Math.abs(item.lat) <= 90 && Math.abs(item.lng) <= 180
  )), [properties]);

  useEffect(() => {
    if (!canvas.current) return;
    const view = map(canvas.current, {scrollWheelZoom: false}).setView([-43.30, -65.10], 11);
    const tiles = tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(view);
    const group = featureGroup().addTo(view);
    const markerIndex = new Map<string, CircleMarker>();
    for (const item of located) {
      const title = document.createElement('span');
      title.textContent = item.title;
      const marker = circleMarker([item.lat, item.lng], {
        radius: 8, weight: 2, color: '#fff', fillColor: item.rent ? '#187eac' : '#2e3092', fillOpacity: 0.95,
      }).bindTooltip(title).addTo(group);
      marker.on('click', () => setActive(item.id));
      markerIndex.set(item.id, marker);
    }
    markers.current = markerIndex;
    if (located.length) view.fitBounds(group.getBounds(), {padding: [32, 32], maxZoom: 15});
    const resize = new ResizeObserver(() => view.invalidateSize());
    resize.observe(canvas.current);
    return () => {
      resize.disconnect();
      tiles.off();
      view.remove();
      markerIndex.clear();
    };
  }, [located]);

  const selected = located.find(item => item.id === active);
  const missing = properties.length - located.length;
  return (
    <>
      <div ref={canvas} className={styles.mapCanvas} aria-label='Ubicación de las propiedades filtradas' />
      <div className={styles.mapInfo}>
        <p>{located.length === 1 ? '1 propiedad en el mapa' : `${located.length} propiedades en el mapa`}{missing > 0 && ` · ${missing} sin ubicación en el mapa`}</p>
        {selected && <Link href={selected.href} prefetch={false}>{selected.title} · {selected.micrositeHref ? 'Ver micrositio' : 'Ver ficha'}</Link>}
        <ul className={styles.mapList} aria-label='Propiedades en el mapa'>
          {located.map(item => <li key={item.id}><button type='button' aria-pressed={active === item.id} onClick={() => {setActive(item.id); markers.current.get(item.id)?.openTooltip();}}>{item.title}</button></li>)}
        </ul>
      </div>
    </>
  );
}
