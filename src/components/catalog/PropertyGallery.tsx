'use client';

import Image from 'next/image';
import {useEffect, useId, useRef, useState, type KeyboardEvent, type UIEvent} from 'react';
import {optimizedCover} from './catalog-images';
import styles from './PropertyGallery.module.css';

const PHOTO_SIZES = '(max-width: 760px) calc(100vw - 32px), (max-width: 1280px) 62vw, 756px';

export default function PropertyGallery({images, title}: {images: string[]; title: string}) {
  const viewportId = useId();
  const dialogId = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const last = images.length - 1;
  const alt = (position: number) => position === 0 ? `Foto principal de ${title}` : `Foto ${position + 1} de ${title}`;

  useEffect(() => {
    if (expanded) {
      dialog.current?.showModal();
      closeButton.current?.focus();
    }
  }, [expanded]);

  function goTo(position: number) {
    const target = Math.min(last, Math.max(0, position));
    const rail = viewport.current;
    if (!rail) return;
    if (expanded) setIndex(target);
    else rail.scrollTo({left: rail.clientWidth * target});
  }

  function followScroll(event: UIEvent<HTMLDivElement>) {
    const {scrollLeft, clientWidth} = event.currentTarget;
    if (clientWidth && !expanded) setIndex(Math.min(last, Math.max(0, Math.round(scrollLeft / clientWidth))));
  }

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    goTo(index + (event.key === 'ArrowLeft' ? -1 : 1));
  }

  function close() {
    const rail = viewport.current;
    rail?.scrollTo({left: rail.clientWidth * index, behavior: 'instant'});
    setExpanded(false);
  }

  function arrows() {
    return last > 0 && (
      <>
        <button type='button' className={`${styles.arrow} ${styles.previous}`} aria-controls={expanded ? undefined : viewportId} aria-label='Foto anterior'
          aria-disabled={index === 0} onClick={() => goTo(index - 1)}><span aria-hidden='true' /></button>
        <button type='button' className={`${styles.arrow} ${styles.next}`} aria-controls={expanded ? undefined : viewportId} aria-label='Foto siguiente'
          aria-disabled={index === last} onClick={() => goTo(index + 1)}><span aria-hidden='true' /></button>
      </>
    );
  }

  return (
    <section className={styles.gallery} id='fotos' aria-label={`Fotos de ${title}`} onKeyDown={handleKeys}>
      <div className={styles.stage}>
        <div className={styles.viewport} id={viewportId} ref={viewport} onScroll={followScroll} tabIndex={last > 0 ? 0 : undefined} aria-label='Fotos de la propiedad'>
          {images.map((src, position) => (
            <div className={styles.slide} key={src} aria-hidden={position !== index}>
              <Image loader={optimizedCover} src={src} alt={alt(position)} fill sizes={PHOTO_SIZES} quality={75}
                loading={position === 0 ? 'eager' : 'lazy'} fetchPriority={position === 0 ? 'high' : 'low'} />
            </div>
          ))}
        </div>
        {arrows()}
        <div className={styles.tools}>
          {last > 0 && <output className={styles.counter} aria-label='Posición en la galería' aria-live='polite'>{index + 1} / {images.length}</output>}
          <button type='button' className={styles.expand} aria-haspopup='dialog' aria-controls={dialogId} onClick={() => setExpanded(true)}>Ampliar foto</button>
        </div>
      </div>
      {last > 0 && (
        <ul className={styles.thumbnails} aria-label='Elegir foto'>
          {images.map((src, position) => (
            <li key={src}>
              <button type='button' aria-label={`Ver foto ${position + 1} de ${images.length}`} aria-controls={viewportId}
                aria-current={position === index ? 'true' : undefined} onClick={() => goTo(position)}>
                <Image loader={optimizedCover} src={src} alt='' width={72} height={54} quality={65} loading='lazy' fetchPriority='low' />
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog id={dialogId} ref={dialog} className={styles.dialog} aria-label={`Vista ampliada de ${title}`} onClose={close}>
        {expanded && (
          <div className={styles.viewer}>
            <Image loader={optimizedCover} src={images[index]} alt={alt(index)} fill sizes='(max-width: 760px) 100vw, 92vw' quality={75} />
            {arrows()}
            <div className={styles.tools}>
              {last > 0 && <output className={styles.counter} aria-label='Posición en la galería' aria-live='polite'>{index + 1} / {images.length}</output>}
              <button ref={closeButton} type='button' className={styles.expand} onClick={() => dialog.current?.close()}>Cerrar foto</button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
