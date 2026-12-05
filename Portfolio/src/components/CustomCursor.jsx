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
    let pointerSeen = false;
    let lastX = -999;
    let lastY = -999;
    let syncRaf = 0;

    const releaseMagnetic = element => {
      if (!element) return;
      gsap.to(element, { x: 0, y: 0, duration: 0.5, ease: 'expo.out', overwrite: true });
    };

    const applyTarget = (node, x, y, allowMagneticPull) => {
      const target = node instanceof Element ? node.closest('[data-cursor]') : null;
      const next = target?.dataset.cursor || '';
      if (label.textContent !== next) label.textContent = next;
      const expanded = Boolean(next);
      cursor.classList.toggle('is-expanded', expanded);
      ring.classList.toggle('is-hidden', expanded);

      const mag = allowMagneticPull && node instanceof Element ? node.closest('[data-magnetic]') : null;
      if (mag !== activeMagnetic) {
        releaseMagnetic(activeMagnetic);
        activeMagnetic = mag || null;
      }
      if (activeMagnetic) {
        const rect = activeMagnetic.getBoundingClientRect();
        gsap.to(activeMagnetic, {
          x: (x - rect.left - rect.width / 2) * 0.16,
          y: (y - rect.top - rect.height / 2) * 0.16,
          duration: 0.36,
          ease: 'power3.out',
          overwrite: true,
        });
      }
    };

    // Re-hit-test under a stationary pointer whenever the viewport scrolls or resizes
    // so the cursor never stays stuck on an old hover label or magnetic offset.
    const scheduleResync = () => {
      if (!pointerSeen || syncRaf) return;
      syncRaf = requestAnimationFrame(() => {
        syncRaf = 0;
        if (!pointerSeen) return;
        const inside = lastX >= 0 && lastY >= 0 && lastX <= window.innerWidth && lastY <= window.innerHeight;
        if (!inside) {
          applyTarget(null, lastX, lastY, false);
          return;
        }
        const under = document.elementFromPoint(lastX, lastY);
        applyTarget(under, lastX, lastY, false);
      });
    };

    const onMove = event => {
      pointerSeen = true;
      lastX = event.clientX;
      lastY = event.clientY;
      moveX(lastX);
      moveY(lastY);
      ringX(lastX);
      ringY(lastY);
      cursor.classList.add('is-visible');
      ring.classList.add('is-visible');
      applyTarget(event.target, lastX, lastY, true);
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
      pointerSeen = false;
      cursor.classList.remove('is-visible', 'is-expanded', 'is-pressed');
      ring.classList.remove('is-visible', 'is-hidden', 'is-pressed');
      label.textContent = '';
      releaseMagnetic(activeMagnetic);
      activeMagnetic = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('scroll', scheduleResync, { passive: true });
    window.addEventListener('wheel', scheduleResync, { passive: true });
    window.addEventListener('resize', scheduleResync, { passive: true });
    window.addEventListener('portfolio:scroll', scheduleResync);
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);

    return () => {
      cancelAnimationFrame(syncRaf);
      cursor.classList.remove('is-visible', 'is-expanded', 'is-pressed');
      ring.classList.remove('is-visible', 'is-hidden', 'is-pressed');
      label.textContent = '';
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('scroll', scheduleResync);
      window.removeEventListener('wheel', scheduleResync);
      window.removeEventListener('resize', scheduleResync);
      window.removeEventListener('portfolio:scroll', scheduleResync);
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
