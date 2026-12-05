import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function CustomCursor({ enabled }) {
  const cursorRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    const cursor = cursorRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    document.body.classList.add('has-custom-cursor');

    const moveX = gsap.quickTo(cursor, 'x', { duration: 0.2, ease: 'power3.out' });
    const moveY = gsap.quickTo(cursor, 'y', { duration: 0.2, ease: 'power3.out' });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });

    let activeMagnetic = null;

    const releaseMagnetic = element => {
      if (!element) return;
      gsap.to(element, { x: 0, y: 0, duration: 0.55, ease: 'expo.out', overwrite: true });
    };

    const onMove = event => {
      moveX(event.clientX);
      moveY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
      cursor.classList.add('is-visible');
      ring.classList.add('is-visible');

      const node = event.target instanceof Element ? event.target : null;
      const target = node?.closest('[data-cursor]');
      const next = target?.dataset.cursor || '';
      label.textContent = next;
      const expanded = Boolean(next);
      cursor.classList.toggle('is-expanded', expanded);
      ring.classList.toggle('is-hidden', expanded);

      const mag = node?.closest('[data-magnetic]');
      if (mag !== activeMagnetic) {
        releaseMagnetic(activeMagnetic);
        activeMagnetic = mag || null;
      }
      if (activeMagnetic) {
        const rect = activeMagnetic.getBoundingClientRect();
        gsap.to(activeMagnetic, {
          x: (event.clientX - rect.left - rect.width / 2) * 0.16,
          y: (event.clientY - rect.top - rect.height / 2) * 0.16,
          duration: 0.36,
          ease: 'power3.out',
          overwrite: true,
        });
      }
    };

    const onDown = () => {
      cursor.classList.add('is-pressed');
      ring.classList.add('is-pressed');
    };
    const onUp = () => {
      cursor.classList.remove('is-pressed');
      ring.classList.remove('is-pressed');
    };
    const hide = () => {
      cursor.classList.remove('is-visible');
      ring.classList.remove('is-visible');
      releaseMagnetic(activeMagnetic);
      activeMagnetic = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);

    return () => {
      cursor.classList.remove('is-visible', 'is-expanded', 'is-pressed');
      ring.classList.remove('is-visible', 'is-hidden', 'is-pressed');
      label.textContent = '';
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      if (activeMagnetic) gsap.set(activeMagnetic, { clearProps: 'x,y' });
      gsap.killTweensOf([cursor, ring]);
    };
  }, [enabled]);

  return (
    <>
      <div ref={ringRef} className="custom-cursor-ring" aria-hidden="true" />
      <div ref={cursorRef} className="custom-cursor" aria-hidden="true"><span ref={labelRef} /></div>
    </>
  );
}
