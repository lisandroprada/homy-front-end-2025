'use client';

import {useState, type FormEvent} from 'react';
import {API_BASE_URL} from '@/utils/apiConfig';
import type {CreateFormDto} from '@/types/forms';
import styles from './PropertyCatalog.module.css';

type Status = {type: 'idle' | 'sending' | 'success' | 'error'; message?: string};

export default function BrandContactForm() {
  const [status, setStatus] = useState<Status>({type: 'idle'});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.type === 'sending') return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const read = (key: string) => String(fields.get(key) || '').trim();
    const data: CreateFormDto = {name: read('name'), email: read('email'), phone: read('phone'), message: read('message'), origin: 'contact-form'};
    if (!data.name || !data.email || !data.phone || !data.message) {
      setStatus({type: 'error', message: 'Completá los cuatro campos antes de enviar.'});
      return;
    }

    setStatus({type: 'sending'});
    try {
      const response = await fetch(`${API_BASE_URL}/forms/contact`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const message = Array.isArray(body?.message) ? body.message.filter((item: unknown) => typeof item === 'string').join(' ') : body?.message;
        throw new Error(typeof message === 'string' && message ? message : 'No pudimos enviar el mensaje. Probá de nuevo.');
      }
      form.reset();
      setStatus({type: 'success', message: 'Recibimos tu consulta. Te contactaremos pronto.'});
    } catch (error) {
      setStatus({type: 'error', message: error instanceof Error && error.name === 'Error' ? error.message : 'No pudimos enviar el mensaje. Probá de nuevo.'});
    }
  }

  return (
    <form className={styles.publicForm} method='post' onSubmit={submit} aria-labelledby='contact-form-title'>
      <h2 id='contact-form-title'>Enviar un mensaje</h2>
      <div className={styles.formFields}>
        <label>Nombre<input name='name' autoComplete='name' required /></label>
        <label>Correo electrónico<input name='email' type='email' autoComplete='email' required /></label>
        <label>Teléfono<input name='phone' type='tel' autoComplete='tel' required /></label>
        <label className={styles.fullField}>Mensaje<textarea name='message' rows={5} required /></label>
      </div>
      {status.message && <p className={styles.formMessage} data-error={status.type === 'error'} role={status.type === 'error' ? 'alert' : 'status'}>{status.message}</p>}
      <button type='submit' className={styles.publicButton} disabled={status.type === 'sending'}>{status.type === 'sending' ? 'Enviando…' : 'Enviar mensaje'}</button>
    </form>
  );
}
