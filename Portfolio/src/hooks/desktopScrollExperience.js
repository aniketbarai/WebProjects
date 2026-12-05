import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { sceneState, sceneStops } from '../sceneState';
import { clearReveals, reveal, stageReveals } from './scrollReveals';

gsap.registerPlugin(ScrollTrigger);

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
const sceneKeys = ['x', 'y', 'z', 'scale', 'rotation', 'morph', 'cameraX', 'cameraY', 'cameraZ'];
const clamp = gsap.utils.clamp;

// Dynamically loaded only on capable, motion-enabled desktops. One cleanup
// disposes every trigger, ticker listener and Lenis instance on resize/unmount.
export function mountDesktopScroll({ lenisRef, pinRef, onSectionChange }) {
  const lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    autoRaf: false,
    // Always allow native wheel/touch scrolling inside overlays & modals even when Lenis is paused.
    prevent: node =>
      Boolean(
        node?.closest?.(
          '.detail-view, .contact-modal-backdrop, .mobile-menu, .intro-screen, [data-lenis-prevent]',
        ),
      ),
  });
  lenisRef.current = lenis;
  const sync = () => {
    ScrollTrigger.update();
    window.dispatchEvent(new Event('portfolio:scroll'));
  };
  lenis.on('scroll', sync);
  const tick = time => lenis.raf(time * 1000); // GSAP seconds → Lenis milliseconds
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  let refreshStops;
  let refreshRaf;
  let mm;
  let fontsCancelled = false;
  const onExternalRefresh = () => ScrollTrigger.refresh();
  window.addEventListener('portfolio:refresh-scroll', onExternalRefresh);

  const context = gsap.context(() => {
    const progressLine = document.querySelector('.nav-progress');
    const showcaseStage = document.querySelector('.showcase-wall__stage');
    const skewSetter = showcaseStage
      ? gsap.quickTo(showcaseStage, 'skewX', { duration: 0.45, ease: 'power3.out' })
      : null;
    let stops = [];

    refreshStops = () => {
      stops = sceneStops.map(stop => {
        const element = document.getElementById(stop.id);
        return { ...stop, at: element ? window.scrollY + element.getBoundingClientRect().top + window.innerHeight * 0.35 : 0 };
      });
      if (stops.length) stops[0].at = 0;
    };

    const updateScene = scroll => {
      if (stops.length < 2) return;
      const position = scroll + window.innerHeight * 0.35;
      let i = 0;
      while (i < stops.length - 2 && position > stops[i + 1].at) i++;
      const from = stops[i];
      const to = stops[i + 1];
      const t = clamp(0, 1, (position - from.at) / Math.max(1, to.at - from.at));
      // Damping in useFrame smooths this interpolation at every stop.
      sceneKeys.forEach(key => { sceneState.target[key] = gsap.utils.interpolate(from[key], to[key], t); });
    };

    ScrollTrigger.create({
      start: 0,
      end: () => ScrollTrigger.maxScroll(window),
      onUpdate(self) {
        updateScene(self.scroll());
        if (progressLine) progressLine.style.transform = `scaleX(${self.progress})`;
        if (skewSetter) {
          const velocity = clamp(-3.2, 3.2, self.getVelocity() / -650);
          skewSetter(velocity);
        }
      },
      onRefresh(self) {
        refreshStops();
        updateScene(self.scroll());
        if (progressLine) progressLine.style.transform = `scaleX(${self.progress})`;
      },
    });
    ScrollTrigger.addEventListener('refresh', refreshStops);

    navSectionMap.forEach(([id, navTarget]) => {
      const targetEl = document.getElementById(id);
      if (!targetEl) return;
      ScrollTrigger.create({
        trigger: targetEl,
        start: 'top 48%',
        end: 'bottom 48%',
        onEnter: () => onSectionChange(navTarget),
        onEnterBack: () => onSectionChange(navTarget),
      });
    });

    // Subtle hero portrait float parallax while scrolling out of hero.
    const heroPortrait = document.querySelector('.hero__portrait');
    if (heroPortrait) {
      gsap.to(heroPortrait, {
        y: -48,
        rotation: 1.2,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }

    // Masked display headlines sliding out of overflow-hidden lines.
    gsap.utils.toArray('[data-reveal-lines]').forEach(group => {
      const lines = group.querySelectorAll('.line-inner');
      if (!lines.length) return;
      gsap.fromTo(lines, { yPercent: 112 }, {
        yPercent: 0, stagger: 0.1, duration: 0.92, ease: 'power3.out',
        scrollTrigger: { trigger: group, start: 'top 89%', once: true },
      });
    });

    // Standard block reveals. Clear transform afterwards so sticky cards never lose stickiness.
    gsap.utils.toArray('[data-reveal]').forEach(element => {
      gsap.fromTo(element, { y: 28, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.82, ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: element, start: 'top 90%', once: true },
      });
    });

    // Editorial inline ink highlights sweep in as About scrolls into view.
    gsap.utils.toArray('.about-highlight').forEach((mark, i) => {
      ScrollTrigger.create({
        trigger: mark,
        start: 'top 86%',
        once: true,
        onEnter: () => window.setTimeout(() => mark.classList.add('is-lit'), i * 110),
      });
    });

    // Staggered spring-like card reveals (domains, bento principles, pillars, benefits).
    gsap.utils.toArray('[data-stagger-group]').forEach(group => {
      const items = group.querySelectorAll('[data-stagger-item]');
      if (!items.length) return;
      gsap.fromTo(
        items,
        { y: 28, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          stagger: 0.065,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,scale',
          scrollTrigger: { trigger: group, start: 'top 88%', once: true },
        },
      );
    });

    // Featured image clip-path curtain unveil.
    gsap.utils.toArray('[data-unveil]').forEach(element => {
      gsap.fromTo(element, { clipPath: 'inset(0 0 100% 0)' }, {
        clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'expo.out',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true },
      });
    });

    // Parallax ghost words.
    gsap.utils.toArray('[data-parallax]').forEach(element => {
      gsap.fromTo(element, { yPercent: 18 }, {
        yPercent: -18, ease: 'none',
        scrollTrigger: { trigger: element.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 },
      });
    });

    // Opposing scroll-scrubbed kinetic "HOW I BUILD" banner.
    const bannerLeft = document.querySelector('.kinetic-banner__row--left');
    const bannerRight = document.querySelector('.kinetic-banner__row--right');
    if (bannerLeft && bannerRight) {
      gsap.fromTo(bannerLeft, { xPercent: 4 }, {
        xPercent: -16,
        ease: 'none',
        scrollTrigger: {
          trigger: '.kinetic-banner',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.9,
        },
      });
      gsap.fromTo(bannerRight, { xPercent: -16 }, {
        xPercent: 4,
        ease: 'none',
        scrollTrigger: {
          trigger: '.kinetic-banner',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.9,
        },
      });
    }

    // Vertical scroll-filling progress rail on Roadmap & Experience timeline.
    const roadmapFill = document.querySelector('.roadmap-rail__fill');
    if (roadmapFill) {
      gsap.fromTo(roadmapFill, { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.roadmap-list',
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: 0.5,
        },
      });
    }
    const timelineFill = document.querySelector('.timeline__line-fill');
    if (timelineFill) {
      gsap.fromTo(timelineFill, { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.timeline',
          start: 'top 75%',
          end: 'bottom 65%',
          scrub: 0.5,
        },
      });
    }

    // Legacy [data-count] support if any element uses it.
    gsap.utils.toArray('[data-count]').forEach(element => {
      const value = Number(element.dataset.count);
      const decimals = Number(element.dataset.decimals || 0);
      const suffix = element.dataset.suffix || '';
      const counter = { value: 0 };
      element.textContent = (0).toFixed(decimals) + suffix;
      gsap.to(counter, {
        value, duration: 1.5, ease: 'power3.out',
        onUpdate: () => { element.textContent = counter.value.toFixed(decimals) + suffix; },
        scrollTrigger: { trigger: element, start: 'top 92%', once: true },
      });
    });

    mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const pinElement = document.querySelector('.projects-pin');
      const rail = document.querySelector('.project-rail');
      const railFill = document.querySelector('.work-progress__fill');
      const railCurrent = document.querySelector('.work-progress__current');
      if (!pinElement || !rail) return undefined;
      const cards = [...rail.querySelectorAll('.project-card')];
      const distance = () => Math.max(1, rail.scrollWidth - window.innerWidth);
      const tween = gsap.to(rail, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: pinElement,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          refreshPriority: 2, // Measure pin spacing before later sections.
          invalidateOnRefresh: true,
          onUpdate: self => {
            if (railFill) railFill.style.transform = `scaleX(${Math.max(0.08, self.progress)})`;
            if (railCurrent && cards.length) {
              const activeIdx = Math.min(cards.length, Math.max(1, Math.round(self.progress * (cards.length - 1)) + 1));
              railCurrent.textContent = `0${activeIdx}`;
            }
          },
          onRefresh: self => { pinRef.current = { trigger: self, distance: distance() }; },
        },
      });
      pinRef.current = { trigger: tween.scrollTrigger, distance: distance() };

      const pending = stageReveals(cards);
      pending.forEach(card => {
        const show = () => reveal(card);
        if (cards.indexOf(card) < 2) {
          // The first cards enter vertically, before the rail starts moving.
          ScrollTrigger.create({ trigger: '.project-viewport', start: 'top 88%', onEnter: show, onEnterBack: show, once: true });
        } else {
          // Later cards deal in as the pinned rail carries them into view.
          ScrollTrigger.create({ trigger: card, containerAnimation: tween, start: 'left 96%', end: 'right 0%', onEnter: show, onEnterBack: show, once: true });
        }
      });
      return () => { clearReveals(pending); pinRef.current = null; };
    });
    mm.add('(max-width: 1023px)', () => {
      // On medium screens the gallery is vertical, so use ordinary triggers.
      const pending = stageReveals([...document.querySelectorAll('.project-card')]);
      pending.forEach(card => {
        const show = () => reveal(card);
        ScrollTrigger.create({ trigger: card, start: 'top 90%', onEnter: show, onEnterBack: show, once: true });
      });
      return () => clearReveals(pending);
    });

    // A font swap can change headline and rail measurements.
    document.fonts?.ready.then(() => { if (!fontsCancelled) ScrollTrigger.refresh(); });
    refreshRaf = requestAnimationFrame(() => ScrollTrigger.refresh());
  }, document.querySelector('#root'));

  return () => {
    fontsCancelled = true;
    window.removeEventListener('portfolio:refresh-scroll', onExternalRefresh);
    cancelAnimationFrame(refreshRaf);
    ScrollTrigger.removeEventListener('refresh', refreshStops);
    mm?.revert();
    context.revert();
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33); // Restore GSAP's default after Lenis stops.
    lenis.destroy();
    lenisRef.current = null;
    pinRef.current = null;
  };
}
