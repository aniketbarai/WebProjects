import { useEffect, useId, useRef, useState } from 'react';

export const BLOB_COUNT = 12;
export const DROP_COUNT = 14;
const TOUCH_HOLD_MS = 900;

export function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

/**
 * Liquid ink that follows the pointer inside `hostRef`, drawn into an <InkMask>.
 * radiusFor(scale) returns the head radius in SVG units; onEnter runs before
 * each new hover; onPointer receives every pointer event.
 * Everything per-frame is written straight to the DOM, never to React state.
 */
export function useInkTrail({ hostRef, svgRef, radiusFor, onEnter, onPointer, disabled }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const nodes = useRef({ blobs: [], links: [], drops: [] }).current;
  const options = useRef({});
  options.current = { radiusFor, onEnter, onPointer };

  useEffect(() => {
    const host = hostRef.current;
    const svg = svgRef.current;
    const blobs = Array.from({ length: BLOB_COUNT }, () => ({ x: 0, y: 0, r: 0 }));
    const drops = Array.from({ length: DROP_COUNT }, () => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, life: 0 }));
    const pointer = { x: 0, y: 0, active: false };
    let strength = 0;
    let soak = 0; // the pool slowly bleeds wider while the pointer rests
    let previous = null;
    let tunedRadius = 0;
    let nextDrop = 0;
    let frame = 0;
    let last = 0;
    let visible = true;
    let holdTimer = 0;

    const toSvg = () => {
      const matrix = svg.getScreenCTM();
      if (!matrix) return null;
      const point = new DOMPoint(pointer.x, pointer.y).matrixTransform(matrix.inverse());
      return { x: point.x, y: point.y, scale: matrix.a };
    };

    // Blur, noise and distortion all scale with the brush so it looks alike everywhere.
    const tune = radius => {
      if (Math.abs(radius - tunedRadius) < 0.5) return;
      tunedRadius = radius;
      nodes.blur?.setAttribute('stdDeviation', radius * 0.13);
      nodes.coarse?.setAttribute('baseFrequency', 1.5 / radius);
      nodes.fine?.setAttribute('baseFrequency', 8 / radius);
      nodes.warp?.setAttribute('scale', radius * 0.55);
      nodes.fray?.setAttribute('scale', radius * 0.13);
    };

    const clear = () => {
      [...nodes.blobs, ...nodes.drops].forEach(node => node?.setAttribute('r', 0));
      nodes.links.forEach(node => node?.setAttribute('stroke-width', 0));
      drops.forEach(drop => { drop.life = 0; });
      strength = 0;
      soak = 0;
      previous = null;
    };

    const tick = time => {
      frame = 0;
      // Frame-rate independent: step 1 equals one 60Hz frame.
      const step = last ? Math.min((time - last) / 16.67, 3) : 1;
      last = time;
      const ease = amount => 1 - (1 - amount) ** step;
      const target = toSvg();
      if (!target) return;

      const radius = options.current.radiusFor(target.scale);
      tune(radius);
      strength += ((pointer.active ? 1 : 0) - strength) * ease(pointer.active ? 0.09 : 0.055);
      const speed = previous ? Math.hypot(target.x - previous.x, target.y - previous.y) / step : 0;
      previous = target;
      soak += ((pointer.active && speed < radius * 0.03 ? 1 : 0) - soak) * ease(0.018);

      let left = Infinity;
      let top = Infinity;
      let right = -Infinity;
      let bottom = -Infinity;
      const include = (x, y, r) => {
        left = Math.min(left, x - r);
        top = Math.min(top, y - r);
        right = Math.max(right, x + r);
        bottom = Math.max(bottom, y + r);
      };

      blobs.forEach((blob, i) => {
        const leader = i === 0 ? target : blobs[i - 1];
        const follow = ease(i === 0 ? 0.24 : 0.46 - i * 0.012);
        blob.x += (leader.x - blob.x) * follow;
        blob.y += (leader.y - blob.y) * follow;
        const breathe = 1 + Math.sin(time / 520 + i * 1.7) * 0.05;
        blob.r = radius * (1 - i * 0.065) * strength * breathe * (i < 3 ? 1 + soak * 0.32 : 1);
        include(blob.x, blob.y, blob.r);
        const circle = nodes.blobs[i];
        circle?.setAttribute('cx', blob.x);
        circle?.setAttribute('cy', blob.y);
        circle?.setAttribute('r', blob.r);
        // A tapered stroke joins neighbours, so fast moves never break into dots.
        const link = nodes.links[i];
        if (link && i > 0) {
          link.setAttribute('x1', leader.x);
          link.setAttribute('y1', leader.y);
          link.setAttribute('x2', blob.x);
          link.setAttribute('y2', blob.y);
          link.setAttribute('stroke-width', blob.r * 1.7);
        }
      });

      // Quick strokes flick a few droplets that drift and dry out.
      if (pointer.active && speed > radius * 0.16 && Math.random() < 0.35 * step) {
        const drop = drops[nextDrop++ % DROP_COUNT];
        const angle = Math.random() * Math.PI * 2;
        const distance = radius * (0.8 + Math.random() * 0.8);
        drop.x = blobs[0].x + Math.cos(angle) * distance;
        drop.y = blobs[0].y + Math.sin(angle) * distance;
        drop.vx = Math.cos(angle) * radius * 0.025;
        drop.vy = Math.sin(angle) * radius * 0.025;
        drop.r = radius * (0.17 + Math.random() * 0.13);
        drop.life = 1;
      }
      let wet = false;
      drops.forEach((drop, i) => {
        drop.life = Math.max(0, drop.life - 0.018 * step);
        const r = drop.r * Math.sqrt(drop.life) * strength;
        if (drop.life > 0) {
          wet = true;
          drop.x += drop.vx * step;
          drop.y += drop.vy * step;
          drop.vx *= 0.92 ** step;
          drop.vy *= 0.92 ** step;
          include(drop.x, drop.y, r);
        }
        const circle = nodes.drops[i];
        circle?.setAttribute('cx', drop.x);
        circle?.setAttribute('cy', drop.y);
        circle?.setAttribute('r', r);
      });

      // Only filter the inked area: much cheaper, so the motion stays fluid.
      const pad = radius;
      nodes.filter?.setAttribute('x', left - pad);
      nodes.filter?.setAttribute('y', top - pad);
      nodes.filter?.setAttribute('width', right - left + pad * 2);
      nodes.filter?.setAttribute('height', bottom - top + pad * 2);
      // Drift the noise (not its frequency) so the wet edge creeps without jitter.
      nodes.drift?.setAttribute('dx', Math.sin(time / 1100) * radius * 0.14);
      nodes.drift?.setAttribute('dy', Math.cos(time / 1450) * radius * 0.14);

      if (!pointer.active && strength < 0.02 && !wet) {
        clear();
        return; // Idle until the pointer returns.
      }
      start();
    };

    const start = () => {
      if (!frame && visible && !disabled) frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };

    const track = event => {
      clearTimeout(holdTimer);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      options.current.onPointer?.(event);
      if (disabled) return;
      if (!pointer.active) {
        options.current.onEnter?.();
        // With no ink on screen, begin at the cursor instead of sweeping in.
        const point = strength === 0 && toSvg();
        if (point) blobs.forEach(blob => { blob.x = point.x; blob.y = point.y; });
      }
      pointer.active = true;
      if (!frame) last = 0;
      start();
    };
    const release = event => {
      clearTimeout(holdTimer);
      const end = () => { pointer.active = false; start(); };
      // A tap ends immediately, so hold the ink briefly for touch.
      if (event.pointerType === 'touch') holdTimer = setTimeout(end, TOUCH_HOLD_MS);
      else end();
    };

    const events = { pointerenter: track, pointerdown: track, pointermove: track, pointerleave: release, pointercancel: release };
    Object.entries(events).forEach(([name, handler]) => host.addEventListener(name, handler));

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        stop();
        clearTimeout(holdTimer);
        pointer.active = false;
        clear();
      }
    });
    observer.observe(host);

    return () => {
      stop();
      clearTimeout(holdTimer);
      observer.disconnect();
      Object.entries(events).forEach(([name, handler]) => host.removeEventListener(name, handler));
    };
  }, [hostRef, svgRef, nodes, disabled]);

  return { nodes, maskId: `ink-mask-${uid}`, filterId: `ink-filter-${uid}` };
}
