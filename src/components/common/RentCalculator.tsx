'use client';
import {useEffect, useRef, useState} from 'react';
import {
  RENT_ADJUSTMENT_MONTHS,
  RENT_CONTRACT_MONTHS,
  RENT_DEPOSIT_MONTHS,
  RENT_INDEX_LABEL,
  RENT_TENANT_FEE_PCT,
  calcTenantCosts,
  formatMoney,
} from '@/utils/rent-calculator';
import styles from './RentCalculator.module.css';

const WHATSAPP_NUMBER = '5492804503151';

interface RentCalculatorProps {
  rentAmount: number;
  currency: string;
  title: string;
  whatsappNumber?: string;
  appearance?: 'propietas';
  openOnMount?: boolean;
  onDismiss?: () => void;
}

const RentCalculator = ({rentAmount, currency, title, whatsappNumber = WHATSAPP_NUMBER, appearance, openOnMount = false, onDismiss}: RentCalculatorProps) => {
  const brand = appearance === 'propietas' ? ` ${styles.propietas}` : '';
  const [open, setOpen] = useState(openOnMount);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const modal = dialog.current;
    if (!open || !modal) return;
    if (!modal.open) modal.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const costs = calcTenantCosts(rentAmount);
  const waText = `Hola! Quiero alquilar "${title}" (alquiler ${formatMoney(rentAmount, currency)}). Vi la calculadora de condiciones y quiero consultar los requisitos.`;

  return (
    <>
      {!openOnMount && <button type='button' className={`${styles.trigger}${brand}`} onClick={() => setOpen(true)}>
        {appearance !== 'propietas' && <i className='bi bi-calculator' aria-hidden='true' />} Calculadora de condiciones
      </button>}
      {open && (
            <dialog ref={dialog} className={`${styles.dialog}${brand}`} aria-label='Calculadora de condiciones de alquiler' onClose={() => {setOpen(false); onDismiss?.();}} onClick={event => {
              if (event.target !== event.currentTarget) return;
              const bounds = event.currentTarget.getBoundingClientRect();
              if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close();
            }}>
              <div className={styles.header}>
                <h2 className={styles.title}>Condiciones de alquiler</h2>
                <button type='button' className={styles.close} onClick={() => dialog.current?.close()} aria-label='Cerrar'>
                  ×
                </button>
              </div>
              <p className={styles.address}>{title}</p>

              <h3 className={styles.sectionTitle}>Requisitos</h3>
              <ul className={styles.requirements}>
                <li>Contrato de {RENT_CONTRACT_MONTHS / 12} años.</li>
                <li>El alquiler se actualiza por {RENT_INDEX_LABEL} cada {RENT_ADJUSTMENT_MONTHS} meses (según el contrato también puede ser cada 3 o 6).</li>
              </ul>

              <h3 className={styles.sectionTitle}>Al firmar</h3>
              <div className={styles.row}>
                <span>Primer mes de alquiler</span>
                <span>{formatMoney(rentAmount, currency)}</span>
              </div>
              <div className={styles.row}>
                <span>Depósito en garantía ({RENT_DEPOSIT_MONTHS} mes)</span>
                <span>{formatMoney(costs.deposit, currency)}</span>
              </div>
              <div className={styles.row}>
                <span>Honorarios inmobiliaria ({RENT_TENANT_FEE_PCT}%)</span>
                <span>{formatMoney(costs.fee, currency)}</span>
              </div>
              <div className={`${styles.row} ${styles.total}`}>
                <span>Total al firmar</span>
                <span>{formatMoney(costs.upfront, currency)}</span>
              </div>

              <p className={styles.note}>
                El depósito se devuelve al finalizar el contrato. Con ajuste por {RENT_INDEX_LABEL} cada {RENT_ADJUSTMENT_MONTHS} meses, el alquiler se actualiza según el índice publicado, por lo que el
                monto mensual va a ser mayor al inicial. Honorarios calculados sobre {RENT_CONTRACT_MONTHS} meses a alquiler inicial. Valores orientativos, sujetos a cambio sin previo aviso.
              </p>

              <a className={styles.cta} href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waText)}`} target='_blank' rel='noopener noreferrer'>
                Consultar por WhatsApp
              </a>
            </dialog>
      )}
    </>
  );
};

export default RentCalculator;
