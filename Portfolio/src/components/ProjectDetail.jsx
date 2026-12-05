import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import ProjectImage from './ProjectImage';
import { projects } from '../data/projects';

// Loaded on demand. The page is inert while this dialog animates open/closed.
export default function ProjectDetail({ project, onClose, reduced }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const timer = useRef();
  const closing = useRef(false);
  const [open, setOpen] = useState(false);

  function requestClose() {
    if (closing.current) return;
    closing.current = true;
    if (dialogRef.current && !reduced) dialogRef.current.style.clipPath = 'inset(0% 0% 0% 0%)';
    setOpen(false);
    timer.current = setTimeout(onClose, reduced ? 0 : 620);
  }

  useEffect(() => {
    if (dialogRef.current) dialogRef.current.scrollTop = 0;
    const frame = requestAnimationFrame(() => setOpen(true));
    closeRef.current?.focus({ preventScroll: true });
    const handleKey = event => {
      if (event.key === 'Escape') { event.preventDefault(); requestClose(); return; }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll('a[href], button:not([disabled])')];
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault(); focusable.at(-1).focus();
      } else if (!event.shiftKey && document.activeElement === focusable.at(-1)) {
        event.preventDefault(); focusable[0].focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer.current);
      document.removeEventListener('keydown', handleKey);
    };
  }, []); // A case study remains mounted until its close transition finishes.

  const index = projects.indexOf(project);

  return createPortal(
    <motion.div
      ref={dialogRef}
      className="detail-view"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
      tabIndex={-1}
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
      onWheel={event => event.stopPropagation()}
      onTouchMove={event => event.stopPropagation()}
      initial={{ clipPath: 'inset(100% 0 0 0)' }}
      animate={{ clipPath: open ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0 0 0)' }}
      transition={reduced ? { duration: 0 } : { duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (open && dialogRef.current) dialogRef.current.style.clipPath = 'none';
      }}
    >
      <div className="detail-view__top page-gutter">
        <span className="eyebrow">PROJECT / 0{index + 1}</span>
        {/* Repeating hover-marquee back pill echoing zeeshanali.org's project detail pages */}
        <button
          ref={closeRef}
          type="button"
          onClick={requestClose}
          className="detail-view__close detail-view__close--marquee"
          aria-label={`Close ${project.name} details`}
        >
          <span className="detail-close__static">← BACK TO WORK</span>
          <span className="detail-close__marquee" aria-hidden="true">
            <span>← BACK TO WORK &nbsp;·&nbsp; ← BACK TO WORK &nbsp;·&nbsp; ← BACK TO WORK &nbsp;·&nbsp;</span>
            <span>← BACK TO WORK &nbsp;·&nbsp; ← BACK TO WORK &nbsp;·&nbsp; ← BACK TO WORK &nbsp;·&nbsp;</span>
          </span>
        </button>
      </div>
      <div className="detail-view__body content-width">
        <div className="detail-view__intro">
          <span className="eyebrow">{project.category} <span className="accent-dot">●</span> {project.status}</span>
          <h2 id="detail-title" className="font-display">{project.name}<span className="accent-dot">.</span></h2>
          <p className="font-serif">{project.descriptor}</p>
        </div>
        <div className="detail-view__image"><ProjectImage project={project} eager /></div>
        <div className="detail-view__text">
          <div><span className="eyebrow">THE STORY / IN SHORT</span><p>{project.detail}</p></div>
          <div><span className="eyebrow">WHAT I BUILT</span><ul>{project.points.map(point => <li key={point}>{point}</li>)}</ul></div>
        </div>
        <div className="detail-view__bottom">
          <div className="detail-view__tags">{project.stack.map(tag => <span key={tag}>{tag}</span>)}</div>
          <div className="detail-view__links">
            {project.live && (
              <a href={project.live} target="_blank" rel="noopener noreferrer">
                VISIT LIVE SITE <span aria-hidden="true">↗</span>
              </a>
            )}
            <button type="button" onClick={requestClose} className="detail-view__back-btn">
              ← BACK TO PROJECTS
            </button>
          </div>
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}
