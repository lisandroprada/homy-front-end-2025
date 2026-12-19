'use client';

import {useEffect, useState} from 'react';

const FALLBACK_WHATSAPP = '5492805095284';

export function usePropietasWhatsApp(enabled = true) {
  const [number, setNumber] = useState(FALLBACK_WHATSAPP);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch('/api/v1/property/public/contact', {signal: controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (typeof data?.whatsapp?.number === 'string' && /^[1-9]\d{10,14}$/.test(data.whatsapp.number)) setNumber(data.whatsapp.number);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [enabled]);
  return number;
}

export default function BrandWhatsApp({phone, className, message = 'Hola, quiero consultar a Propietas Inmobiliaria.'}: {phone?: string; className?: string; message?: string}) {
  const active = usePropietasWhatsApp(!phone);
  return <a href={`https://wa.me/${phone || active}?text=${encodeURIComponent(message)}`} className={className} target='_blank' rel='noopener noreferrer'>WhatsApp <span aria-hidden='true'>↗</span></a>;
}
