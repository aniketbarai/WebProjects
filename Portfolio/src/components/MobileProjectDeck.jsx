import { useCallback, useEffect, useRef, useState } from 'react';
import ProjectImage from './ProjectImage';

const DRAG_THRESHOLD = 72;
const FLICK_VELOCITY = 0.36; // px per ms
const MAX_PREVIEW_SHIFT = 150;
const EXIT_MS = 310;

const wrapIndex = (index, total) => ((index % total) + total) % total;
const clamp = (min, max, value) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a + (b - a) * t;

// Tactile swipeable/draggable deck of cards for mobile & tablet Selected Work (<1024px).
// Supports drag left (next), drag right (prev), quick flick velocity, Prev/Next buttons,
// interactive progress pills, keyboard arrows, and a quick toggle to inspect all projects at once.
export default function MobileProjectDeck({ projects, onSelect, reduced }) {
  const total = projects.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState('deck'); // 'deck' | 'all'
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [exiting, setExiting] = useState(null); // { slug, dir, x, y, rot }
  const [nudge, setNudge] = useState(false);

  const stageRef = useRef(null);
  const chipsRef = useRef(null);
  const gestureRef = useRef(null);
  const didDragRef = useRef(false);
  const exitTimerRef = useRef(null);
  const hasInteractedRef = useRef(false);

  useEffect(() => () => clearTimeout(exitTimerRef.current), []);

  // Keep the active quick-jump pill centered horizontally without nudging vertical page scroll.
  useEffect(() => {
    if (viewMode !== 'deck') return;
    const rail = chipsRef.current;
    const chip = rail?.children?.[activeIndex];
    if (!rail || !chip) return;
    const targetLeft = chip.offsetLeft - (rail.clientWidth - chip.offsetWidth) / 2;
    rail.scrollTo({ left: Math.max(0, targetLeft), behavior: reduced ? 'auto' : 'smooth' });
  }, [activeIndex, viewMode, reduced]);

  // Gentle one-time micro-nudge when the deck first scrolls into view to signal draggability.
  useEffect(() => {
    if (reduced || viewMode !== 'deck' || hasInteractedRef.current) return undefined;
    const node = stageRef.current;
    if (!node || typeof window.IntersectionObserver !== 'function') return undefined;
    let startTimer;
    let stopTimer;
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting) || hasInteractedRef.current) return;
        observer.disconnect();
        startTimer = window.setTimeout(() => {
          if (hasInteractedRef.current) return;
          setNudge(true);
          stopTimer = window.setTimeout(() => setNudge(false), 1100);
        }, 380);
      },
      { threshold: 0.45 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      clearTimeout(startTimer);
      clearTimeout(stopTimer);
    };
  }, [reduced, viewMode]);

  const deal = useCallback(
    (dir, startX = 0, startY = 0) => {
      // dir = -1 (swipe left -> next card), dir = +1 (swipe right -> previous card)
      hasInteractedRef.current = true;
      setNudge(false);
      const currentSlug = projects[activeIndex]?.slug;
      clearTimeout(exitTimerRef.current);

      if (!reduced && currentSlug) {
        const startRot = clamp(-18, 18, startX * 0.058);
        setExiting({ slug: currentSlug, dir, x: startX, y: startY, rot: startRot });
        exitTimerRef.current = window.setTimeout(() => setExiting(null), EXIT_MS);
      } else {
        setExiting(null);
      }

      setDrag({ x: 0, y: 0, active: false });
      setActiveIndex(prev => wrapIndex(prev + (dir < 0 ? 1 : -1), total));

      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try { navigator.vibrate(10); } catch { /* Ignore unsupported vibration */ }
      }
    },
    [activeIndex, projects, reduced, total],
  );

  const jumpTo = useCallback(
    nextIndex => {
      if (nextIndex === activeIndex) return;
      hasInteractedRef.current = true;
      setNudge(false);
      const forwardDist = wrapIndex(nextIndex - activeIndex, total);
      const dir = forwardDist <= total / 2 ? -1 : 1;
      const currentSlug = projects[activeIndex]?.slug;
      clearTimeout(exitTimerRef.current);
      if (!reduced && currentSlug) {
        setExiting({ slug: currentSlug, dir, x: 0, y: 0, rot: 0 });
        exitTimerRef.current = window.setTimeout(() => setExiting(null), EXIT_MS);
      }
      setDrag({ x: 0, y: 0, active: false });
      setActiveIndex(nextIndex);
    },
    [activeIndex, projects, reduced, total],
  );

  function onPointerDown(event) {
    // Allow direct external links & action buttons to handle normal taps without capturing immediately.
    if (event.button && event.button !== 0) return;
    if (event.target.closest('a[href]')) return;
    hasInteractedRef.current = true;
    setNudge(false);
    didDragRef.current = false;
    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      locked: null, // null | 'x' | 'y'
      target: event.currentTarget,
    };
  }

  function onPointerMove(event) {
    const g = gestureRef.current;
    if (!g || g.pointerId !== event.pointerId) return;

    const dx = event.clientX - g.startX;
    const dy = event.clientY - g.startY;

    if (!g.locked) {
      if (Math.hypot(dx, dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        // Vertical intent — yield cleanly to native page scroll.
        g.locked = 'y';
        return;
      }
      g.locked = 'x';
      didDragRef.current = true;
      try { g.target.setPointerCapture(event.pointerId); } catch { /* Ignore */ }
    }

    if (g.locked !== 'x') return;

    const now = performance.now();
    const dt = Math.max(8, now - g.lastTime);
    const instantVx = (event.clientX - g.lastX) / dt;
    g.velocityX = g.velocityX * 0.45 + instantVx * 0.55;
    g.lastX = event.clientX;
    g.lastTime = now;

    // Subtle vertical resistance while keeping horizontal response 1:1.
    const dampedY = clamp(-36, 36, dy * 0.28);
    setDrag({ x: dx, y: dampedY, active: true });
  }

  function finishGesture(event, cancelled = false) {
    const g = gestureRef.current;
    if (!g || g.pointerId !== event.pointerId) return;
    gestureRef.current = null;

    try {
      if (g.target?.hasPointerCapture?.(event.pointerId)) {
        g.target.releasePointerCapture(event.pointerId);
      }
    } catch { /* Ignore */ }

    if (g.locked !== 'x') return;

    const dx = event.clientX - g.startX;
    const dy = clamp(-36, 36, (event.clientY - g.startY) * 0.28);
    const isStrongDistance = Math.abs(dx) >= DRAG_THRESHOLD;
    const isQuickFlick = Math.abs(g.velocityX) >= FLICK_VELOCITY && Math.abs(dx) >= 28;

    if (!cancelled && (isStrongDistance || isQuickFlick)) {
      const dir = (isQuickFlick ? g.velocityX : dx) < 0 ? -1 : 1;
      deal(dir, dx, dy);
    } else {
      setDrag({ x: 0, y: 0, active: false });
    }

    // Prevent trailing click fired right after a drag release from opening the detail dialog.
    window.setTimeout(() => { didDragRef.current = false; }, 60);
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      deal(-1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      deal(1);
    }
  }

  function openCard(project, trigger) {
    if (didDragRef.current) return;
    onSelect(project, trigger);
  }

  // Decide which stack depth cards sit behind the active card.
  // When dragging right (> 10px), peek the PREVIOUS card underneath so the reveal matches the drop!
  const draggingRight = drag.active && drag.x > 10;
  const visibleCount = Math.min(4, total);
  const stackOrder = [];
  for (let d = 0; d < visibleCount; d++) {
    const idx = draggingRight
      ? wrapIndex(activeIndex - d, total)
      : wrapIndex(activeIndex + d, total);
    const proj = projects[idx];
    if (proj && proj.slug !== exiting?.slug) {
      stackOrder.push({ project: proj, index: idx, depth: d });
    }
  }

  const exitingProject = exiting ? projects.find(p => p.slug === exiting.slug) : null;
  const exitingIdx = exitingProject ? projects.indexOf(exitingProject) : -1;

  const progress = clamp(0, 1, Math.abs(drag.x) / MAX_PREVIEW_SHIFT);
  const nextStampOpacity = drag.active ? clamp(0, 1, (-drag.x - 20) / 68) : 0;
  const prevStampOpacity = drag.active ? clamp(0, 1, (drag.x - 20) / 68) : 0;
  const activeProject = projects[activeIndex];

  // Static fan slots (depth 0 = front, depth 1..3 = stacked behind)
  const slotPresets = [
    { x: 0, y: 0, rot: 0, scale: 1, opacity: 1 },
    { x: 9, y: 13, rot: 2.8, scale: 0.945, opacity: 0.92 },
    { x: -9, y: 26, rot: -2.6, scale: 0.89, opacity: 0.72 },
    { x: 5, y: 38, rot: 1.8, scale: 0.835, opacity: 0.42 },
  ];

  return (
    <div className="mdeck content-width">
      {/* Compact Deck / All Projects mode switcher */}
      <div className="mdeck__bar">
        <div className="mdeck__counter eyebrow" aria-live="polite">
          <span className="mdeck__counter-now">0{activeIndex + 1}</span>
          <span className="mdeck__counter-sep">/</span>
          <span>0{total}</span>
          <span className="sr-only"> — {activeProject?.name}</span>
        </div>

        <div className="mdeck__toggle" role="tablist" aria-label="Project view style">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'deck'}
            className={`mdeck__tab eyebrow${viewMode === 'deck' ? ' is-active' : ''}`}
            onClick={() => setViewMode('deck')}
          >
            DECK
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'all'}
            className={`mdeck__tab eyebrow${viewMode === 'all' ? ' is-active' : ''}`}
            onClick={() => setViewMode('all')}
          >
            ALL ({total})
          </button>
        </div>
      </div>

      {viewMode === 'deck' ? (
        <>
          {/* Swipeable physical card stack */}
          <div
            ref={stageRef}
            className="mdeck__stage"
            role="region"
            aria-roledescription="carousel"
            aria-label="Selected work card deck. Swipe left for next project or right for previous."
            tabIndex={0}
            onKeyDown={onKeyDown}
          >
            {/* Render back-to-front so stacking order is deterministic */}
            {[...stackOrder].reverse().map(({ project, index, depth }) => {
              const isTop = depth === 0;
              const fromSlot = slotPresets[depth] || slotPresets[3];
              const toSlot = slotPresets[Math.max(0, depth - 1)];

              let style;
              if (isTop) {
                const rot = clamp(-18, 18, drag.x * 0.058);
                style = {
                  zIndex: 10,
                  transform: `translate3d(${drag.x.toFixed(1)}px, ${drag.y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(1)`,
                  opacity: 1,
                };
              } else {
                const t = drag.active ? progress : 0;
                const sx = lerp(fromSlot.x, toSlot.x, t);
                const sy = lerp(fromSlot.y, toSlot.y, t);
                const srot = lerp(fromSlot.rot, toSlot.rot, t);
                const sscale = lerp(fromSlot.scale, toSlot.scale, t);
                const sop = lerp(fromSlot.opacity, toSlot.opacity, t);
                style = {
                  zIndex: 10 - depth,
                  transform: `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotate(${srot.toFixed(2)}deg) scale(${sscale.toFixed(3)})`,
                  opacity: sop.toFixed(3),
                };
              }

              const isLive = project.status.toLowerCase() === 'live';

              return (
                <article
                  key={project.slug}
                  className={`mdeck-card${isTop ? ' mdeck-card--top' : ' mdeck-card--under'}${drag.active ? ' is-dragging' : ''}${isTop && nudge ? ' is-nudging' : ''}`}
                  style={style}
                  aria-hidden={!isTop || undefined}
                  onPointerDown={isTop ? onPointerDown : undefined}
                  onPointerMove={isTop ? onPointerMove : undefined}
                  onPointerUp={isTop ? e => finishGesture(e, false) : undefined}
                  onPointerCancel={isTop ? e => finishGesture(e, true) : undefined}
                >
                  {/* Directional swipe stamps visible while dragging */}
                  {isTop && (
                    <>
                      <span
                        className="mdeck-stamp mdeck-stamp--next eyebrow"
                        style={{ opacity: nextStampOpacity, transform: `rotate(-8deg) scale(${(0.86 + nextStampOpacity * 0.14).toFixed(2)})` }}
                        aria-hidden="true"
                      >
                        NEXT →
                      </span>
                      <span
                        className="mdeck-stamp mdeck-stamp--prev eyebrow"
                        style={{ opacity: prevStampOpacity, transform: `rotate(8deg) scale(${(0.86 + prevStampOpacity * 0.14).toFixed(2)})` }}
                        aria-hidden="true"
                      >
                        ← PREV
                      </span>
                    </>
                  )}

                  <div className="mdeck-card__head eyebrow">
                    <span className="mdeck-card__idx">0{index + 1} / 0{total}</span>
                    <span className={`mdeck-card__status${isLive ? ' is-live' : ''}`}>
                      <i aria-hidden="true" />
                      {project.status}
                    </span>
                    <span className="mdeck-card__cat">{project.category}</span>
                  </div>

                  <button
                    type="button"
                    className="mdeck-card__media"
                    tabIndex={isTop ? 0 : -1}
                    aria-label={`Open ${project.name} case study`}
                    onClick={e => isTop && openCard(project, e.currentTarget)}
                  >
                    <ProjectImage project={project} eager={depth <= 1} />
                    <span className="mdeck-card__tap eyebrow" aria-hidden="true">
                      TAP TO INSPECT ↗
                    </span>
                  </button>

                  <div className="mdeck-card__body">
                    <div className="mdeck-card__titles">
                      <h3 className="font-display">
                        {project.name}
                        <span className="project-card__period">.</span>
                      </h3>
                      <p className="mdeck-card__desc font-serif">{project.descriptor}</p>
                    </div>
                    <p className="mdeck-card__summary">{project.summary}</p>
                    <div className="mdeck-card__stack" aria-label="Tech stack">
                      {project.stack.slice(0, 4).map(tag => (
                        <span key={tag} className="eyebrow">{tag}</span>
                      ))}
                    </div>
                  </div>

                  <div className="mdeck-card__actions">
                    <button
                      type="button"
                      className="mdeck-btn mdeck-btn--primary eyebrow"
                      tabIndex={isTop ? 0 : -1}
                      onClick={e => isTop && openCard(project, e.currentTarget)}
                    >
                      <span>VIEW DETAILS</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                    {project.live ? (
                      <a
                        href={project.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mdeck-btn mdeck-btn--ghost eyebrow"
                        tabIndex={isTop ? 0 : -1}
                        aria-label={`${project.name} live site, opens in a new tab`}
                      >
                        LIVE ↗
                      </a>
                    ) : (
                      <span className="mdeck-card__pill eyebrow">{project.status}</span>
                    )}
                  </div>
                </article>
              );
            })}

            {/* Exiting top card flying gracefully left or right from its exact release coordinates */}
            {exitingProject && (
              <article
                key={`exit-${exitingProject.slug}-${exiting.dir}`}
                className={`mdeck-card mdeck-card--exiting mdeck-card--exit-${exiting.dir < 0 ? 'left' : 'right'}`}
                style={{
                  '--exit-x': `${(exiting.x || 0).toFixed(1)}px`,
                  '--exit-y': `${(exiting.y || 0).toFixed(1)}px`,
                  '--exit-rot': `${(exiting.rot || 0).toFixed(2)}deg`,
                }}
                aria-hidden="true"
              >
                <span
                  className={`mdeck-stamp mdeck-stamp--${exiting.dir < 0 ? 'next' : 'prev'} eyebrow`}
                  style={{ opacity: 0.95, transform: `rotate(${exiting.dir < 0 ? -8 : 8}deg)` }}
                >
                  {exiting.dir < 0 ? 'NEXT →' : '← PREV'}
                </span>
                <div className="mdeck-card__head eyebrow">
                  <span className="mdeck-card__idx">0{exitingIdx + 1} / 0{total}</span>
                  <span className={`mdeck-card__status${exitingProject.status.toLowerCase() === 'live' ? ' is-live' : ''}`}>
                    <i />
                    {exitingProject.status}
                  </span>
                  <span className="mdeck-card__cat">{exitingProject.category}</span>
                </div>
                <div className="mdeck-card__media">
                  <ProjectImage project={exitingProject} eager />
                </div>
                <div className="mdeck-card__body">
                  <div className="mdeck-card__titles">
                    <h3 className="font-display">
                      {exitingProject.name}
                      <span className="project-card__period">.</span>
                    </h3>
                    <p className="mdeck-card__desc font-serif">{exitingProject.descriptor}</p>
                  </div>
                  <p className="mdeck-card__summary">{exitingProject.summary}</p>
                  <div className="mdeck-card__stack">
                    {exitingProject.stack.slice(0, 4).map(tag => (
                      <span key={tag} className="eyebrow">{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="mdeck-card__actions">
                  <span className="mdeck-btn mdeck-btn--primary eyebrow">VIEW DETAILS ↗</span>
                  {exitingProject.live ? (
                    <span className="mdeck-btn mdeck-btn--ghost eyebrow">LIVE ↗</span>
                  ) : (
                    <span className="mdeck-card__pill eyebrow">{exitingProject.status}</span>
                  )}
                </div>
              </article>
            )}
          </div>

          {/* Thumb-friendly Prev / Interactive Dots / Next controls */}
          <div className="mdeck__controls">
            <button
              type="button"
              className="mdeck__nav"
              onClick={() => deal(1)}
              aria-label="Previous project"
            >
              <span aria-hidden="true">←</span>
            </button>

            <div className="mdeck__dots" role="tablist" aria-label="Jump to project">
              {projects.map((project, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={project.slug}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Show ${project.name} (${idx + 1} of ${total})`}
                    className={`mdeck__dot${isCurrent ? ' is-active' : ''}`}
                    onClick={() => jumpTo(idx)}
                  />
                );
              })}
            </div>

            <button
              type="button"
              className="mdeck__nav"
              onClick={() => deal(-1)}
              aria-label="Next project"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>

          {/* Swipe hint + horizontally scrollable quick-jump project pills */}
          <p className="mdeck__hint eyebrow" aria-hidden="true">
            <span>←</span> DRAG CARD LEFT OR RIGHT <span>→</span>
          </p>

          <div ref={chipsRef} className="mdeck__chips" role="navigation" aria-label="Quick select project">
            {projects.map((project, idx) => (
              <button
                key={project.slug}
                type="button"
                className={`mdeck__chip eyebrow${idx === activeIndex ? ' is-active' : ''}`}
                onClick={() => jumpTo(idx)}
              >
                <span>0{idx + 1}</span> {project.name}
              </button>
            ))}
          </div>
        </>
      ) : (
        /* Clean compact ALL projects grid/list view when toggled */
        <ol className="mdeck-all">
          {projects.map((project, idx) => (
            <li key={project.slug} className="mdeck-all__item">
              <button
                type="button"
                className="mdeck-all__card"
                onClick={e => onSelect(project, e.currentTarget)}
                aria-label={`Open ${project.name} case study`}
              >
                <div className="mdeck-all__thumb">
                  <ProjectImage project={project} />
                </div>
                <div className="mdeck-all__meta">
                  <span className="eyebrow mdeck-all__num">
                    0{idx + 1} · {project.status}
                  </span>
                  <h3 className="font-display">
                    {project.name}
                    <span className="project-card__period">.</span>
                  </h3>
                  <p className="font-serif">{project.descriptor}</p>
                </div>
                <span className="mdeck-all__arrow" aria-hidden="true">↗</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
