'use client';

import {useRef, useState, type FormEvent} from 'react';
import {inquiryCopy, inquiryTypes, type InquiryKind} from '@/lib/web-inquiries';
import styles from './PropertyCatalog.module.css';

export default function PropertyInquiryForm({kind, propertyId}: {kind: InquiryKind; propertyId?: string}) {
  const [feedback, setFeedback] = useState<{text: string; error: boolean}>();
  const [sending, setSending] = useState(false);
  const pending = useRef(false);
  const startedAt = useRef<number>(Date.now());
  const lastAttempt = useRef<{body: string; id: string} | undefined>(undefined);
  const config = inquiryCopy[kind];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const payload = {...Object.fromEntries(fields), kind, propertyId, startedAt: startedAt.current};
    const body = JSON.stringify(payload);
    if (lastAttempt.current?.body !== body) lastAttempt.current = {body, id: crypto.randomUUID()};
    pending.current = true;
    setSending(true);
    setFeedback(undefined);
    try {
      const response = await fetch('/api/solicitudes', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({...payload, requestId: lastAttempt.current.id}),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || (!result?.ok && !result?.preview)) {
        setFeedback({error: true, text: typeof result?.message === 'string' ? result.message : 'No pudimos confirmar la recepción. Probá de nuevo.'});
        return;
      }
      form.reset();
      startedAt.current = Date.now();
      lastAttempt.current = undefined;
      setFeedback({error: false, text: result.preview ? 'Prueba validada. La solicitud no se registró.' : 'Recibimos tu solicitud. El equipo se pondrá en contacto.'});
    } catch {
      setFeedback({error: true, text: 'No pudimos confirmar la recepción. Probá de nuevo.'});
    } finally {
      pending.current = false;
      setSending(false);
    }
  }

  return (
    <form className={styles.publicForm} method='post' onSubmit={submit}>
      <div className={styles.formFields}>
        <label>Nombre y apellido<input name='name' autoComplete='name' minLength={2} maxLength={100} required /></label>
        <label>Teléfono<input name='phone' type='tel' autoComplete='tel' maxLength={32} required /></label>
        <label className={styles.fullField}>Correo electrónico<input name='email' type='email' autoComplete='email' maxLength={254} required /></label>
        {kind !== 'visit' && <>
          <label>Tipo de inmueble<select name='propertyType' defaultValue='' required>
            <option value='' disabled>Elegí el tipo</option>
            {inquiryTypes.map(type => <option key={type}>{type}</option>)}
          </select></label>
          <label>Dirección o referencia<input name='address' maxLength={200} required /></label>
        </>}
        <label className={styles.fullField}>{kind === 'visit' ? 'Días y horarios que te sirven (opcional)' : 'Detalles del inmueble (opcional)'}
          <textarea name='message' rows={3} maxLength={800} />
        </label>
      </div>
      <div hidden><label>Sitio web<input name='website' tabIndex={-1} autoComplete='off' /></label></div>
      {feedback && <p className={styles.formMessage} data-error={feedback.error} role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
      <button type='submit' className={styles.publicButton} disabled={sending}>{sending ? 'Enviando…' : config.button}</button>
    </form>
  );
}
