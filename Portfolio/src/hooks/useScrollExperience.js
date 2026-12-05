import { useCallback, useLayoutEffect, useRef } from 'react';
import { mountNativeReveals } from './scrollReveals';

const navSectionMap = [
  ['hero', 'hero'],
  ['projects', 'projects'],
  ['about', 'about'],
  ['principles', 'about'],
  ['skills', 'skills'],
  ['roadmap', 'roadmap'],
  ['experience', 'experience'],
  ['education', 'experience'],
  ['faq', 'faq'],
  ['contact', 'contact'],
];
const clamp = (min, max, value) => Math.max(min, Math.min(max, value));

function mountNativeSpy(onSectionChange, mobileMotion) {
  let frame = 0;
  const cards = mobileMotion ? [...document.querySelectorAll('.project-card')] : [];
  const work = mobileMotion ? document.querySelector('.work-section') : null;
  const roadmapList = document.querySelector('.roadmap-list');
  const roadmapFill = document.querySelector('.roadmap-rail__fill');
  const timeline = document.querySelector('.timeline');
  const timelineFill = document.querySelector('.timeline__line-fill');
  const kineticBanner = mobileMotion ? document.querySelector('.kinetic-banner') : null;
  const kineticLeft = kineticBanner?.querySelector('.kinetic-banner__row--left');
  const kineticRight = kineticBanner?.querySelector('.kinetic-banner__row--right');
  const ghostWords = mobileMotion ? [...document.querySelectorAll('.ghost-word')] : [];

  if (mobileMotion) work?.classList.add('work-section--mobile-motion');
  const update = () => {
    const center = window.innerHeight * 0.48;
    const match = navSectionMap.find(([id]) => {
      const rect = document.getElementById(id)?.getBoundingClientRect();
      return rect && rect.top <= center && rect.bottom > center;
    });
    onSectionChange(match ? match[1] : (window.scrollY ? 'contact' : 'hero'));
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = document.querySelector('.nav-progress');
    if (progress) progress.style.transform = `scaleX(${window.scrollY / max})`;

    if (roadmapList && roadmapFill) {
      const r = roadmapList.getBoundingClientRect();
      const p = clamp(0, 1, (window.innerHeight * 0.72 - r.top) / Math.max(1, r.height));
      roadmapFill.style.transform = `scaleY(${p})`;
    }
    if (timeline && timelineFill) {
      const r = timeline.getBoundingClientRect();
      const p = clamp(0, 1, (window.innerHeight * 0.75 - r.top) / Math.max(1, r.height));
      timelineFill.style.transform = `scaleY(${p})`;
    }

    // Opposing scroll-scrubbed kinetic "HOW I BUILD" marquee rows on mobile
    if (kineticBanner && kineticLeft && kineticRight) {
      const kr = kineticBanner.getBoundingClientRect();
      if (kr.bottom > -40 && kr.top < window.innerHeight + 40) {
        const kp = (window.innerHeight - kr.top) / (window.innerHeight + kr.height);
        const shift = (kp - 0.5) * 140;
        kineticLeft.style.transform = `translate3d(${(-shift).toFixed(1)}px, 0, 0)`;
        kineticRight.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
      }
    }

    // Subtle scroll parallax for section watermark typography on mobile
    if (ghostWords.length) {
      const vh = window.innerHeight;
      ghostWords.forEach(word => {
        const rect = word.parentElement?.getBoundingClientRect();
        if (!rect || rect.bottom < 0 || rect.top > vh) return;
        const p = (vh * 0.5 - (rect.top + rect.height * 0.3)) / vh;
        word.style.transform = `translate3d(0, ${(clamp(-1, 1, p) * 26).toFixed(1)}px, 0)`;
      });
    }

    const workRect = mobileMotion && work?.getBoundingClientRect();
    if (workRect && workRect.bottom > 0 && workRect.top < window.innerHeight) {
      const midpoint = window.innerHeight / 2;
      // Batch reads before writes so the images glide without layout thrashing.
      const visible = cards.map(card => ({ card, rect: card.getBoundingClientRect() }))
        .filter(({ rect }) => rect.bottom > 0 && rect.top < window.innerHeight);
      visible.forEach(({ card, rect }) => {
        const distance = midpoint - (rect.top + rect.height / 2);
        const amount = clamp(-1, 1, distance / (midpoint + rect.height / 2)) * 10;
        card.style.setProperty('--mobile-parallax', `${amount.toFixed(2)}px`);
      });
    }
  };
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; update(); });
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  schedule();
  return () => {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    cancelAnimationFrame(frame);
    work?.classList.remove('work-section--mobile-motion');
    cards.forEach(card => card.style.removeProperty('--mobile-parallax'));
    kineticLeft?.style.removeProperty('transform');
    kineticRight?.style.removeProperty('transform');
    ghostWords.forEach(word => word.style.removeProperty('transform'));
  };
}

function mountNativeScroll({ onSectionChange, reduced, compact, lowPower }) {
  const stopSpy = mountNativeSpy(onSectionChange, compact && !reduced && !lowPower);
  const stopReveals = reduced || lowPower ? () => {} : mountNativeReveals();
  return () => { stopReveals(); stopSpy(); };
}

export function useScrollExperience({ suspended, reduced, compact, isDeckViewport = false, lowPower, onSectionChange }) {
  const lenisRef = useRef(null);
  const pinRef = useRef(null);

  const scrollTo = useCallback((id) => {
    if (id === 'hero' || id === 'top') {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.resize?.();
        if (lenis.targetScroll === 0 && window.scrollY > 4) {
          window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
        } else {
          lenis.scrollTo(0, { duration: reduced ? 0 : 1.15, immediate: reduced, force: true });
        }
      } else {
        window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
      }
      return;
    }

    const element = document.getElementById(id);
    if (!element) return;
    // Land at the exact start of the pinned horizontal project rail on desktop.
    const top =
      id === 'projects' && pinRef.current?.trigger
        ? Math.max(0, pinRef.current.trigger.start)
        : Math.max(0, window.scrollY + element.getBoundingClientRect().top - (id === 'projects' ? 0 : 76));

    const lenis = lenisRef.current;
    if (lenis) {
      lenis.resize?.();
      if (Math.abs((lenis.targetScroll ?? 0) - top) < 2 && Math.abs(window.scrollY - top) > 4) {
        window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
      } else {
        lenis.scrollTo(top, { duration: reduced ? 0 : 1.15, immediate: reduced, force: true });
      }
    } else {
      window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
    }
  }, [reduced]);

  // Keep keyboard focus inside the visible part of a translated project rail.
  const focusCard = useCallback((index) => {
    const pin = pinRef.current;
    if (!pin) return;
    const card = document.querySelector(`[data-project-index="${index}"]`);
    if (!card) return;
    const desiredX = card.offsetLeft - Math.max(32, (window.innerWidth - card.offsetWidth) / 2);
    const progress = clamp(0, 1, desiredX / Math.max(1, pin.distance));
    const top = pin.trigger.start + progress * (pin.trigger.end - pin.trigger.start);
    if (Math.abs(window.scrollY - top) < window.innerWidth * 0.12) return;
    if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 0.75 });
    else window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  const dragTo = useCallback((top) => {
    const pin = pinRef.current;
    if (!pin) return;
    const next = clamp(pin.trigger.start, pin.trigger.end, top);
    if (lenisRef.current) lenisRef.current.scrollTo(next, { immediate: true });
    else window.scrollTo(0, next);
  }, []);

  useLayoutEffect(() => {
    // The hero can show beneath the intro without starting scroll or 3D work.
    if (suspended) return undefined;
    // Mobile, reduced-motion, and low-power devices don't fetch GSAP or Lenis.
    // Native scrolling keeps all sections readable; motion-enabled mobile gets
    // small IntersectionObserver reveals without the desktop animation bundle.
    if (compact || reduced || lowPower) return mountNativeScroll({ onSectionChange, reduced, compact, lowPower });

    let active = true;
    let cleanup = () => {};
    import('./desktopScrollExperience.js').then(({ mountDesktopScroll }) => {
      if (!active) return;
      // The hero already appeared behind the intro; never hide and reanimate it.
      cleanup = mountDesktopScroll({ lenisRef, pinRef, onSectionChange });
    }).catch(() => {
      // Progressive enhancement: site navigation still works without the
      // animation chunk (for example if a browser extension blocks it).
      if (active) cleanup = mountNativeScroll({ onSectionChange, reduced, compact, lowPower });
    });
    return () => { active = false; cleanup(); };
  }, [suspended, reduced, compact, isDeckViewport, lowPower, onSectionChange]);

  return { scrollTo, focusCard, dragTo, lenisRef };
}
