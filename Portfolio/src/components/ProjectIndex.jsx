import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { projects } from '../data/projects';
import ProjectImage from './ProjectImage';

export default function ProjectIndex({ onSelect, enabled }) {
  const [hovered, setHovered] = useState(null);
  const previewPosition = useRef(null);
  const pointerPos = useRef({ x: -999, y: -999 });

  function move(event) {
    pointerPos.current = { x: event.clientX, y: event.clientY };
    const x = Math.max(16, Math.min(event.clientX + 26, window.innerWidth - 300));
    const y = Math.max(16, Math.min(event.clientY - 112, window.innerHeight - 235));
    // Position the fixed wrapper directly: one compositor transform per pointer
    // event, without a React re-render or layout measurement.
    if (previewPosition.current) previewPosition.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  // Clear or switch floating preview if the user scrolls while holding the mouse still.
  useEffect(() => {
    if (!hovered || !enabled) return undefined;
    let raf = 0;
    const sync = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const { x, y } = pointerPos.current;
        const under = document.elementFromPoint(x, y);
        const btn = under?.closest?.('[data-index-slug]');
        const slug = btn?.dataset.indexSlug;
        if (!slug) setHovered(null);
        else if (slug !== hovered.slug) {
          const match = projects.find(item => item.slug === slug) || null;
          setHovered(match);
        }
      });
    };
    const onBlur = () => setHovered(null);
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('portfolio:scroll', sync);
    window.addEventListener('blur', onBlur);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', sync);
      window.removeEventListener('portfolio:scroll', sync);
      window.removeEventListener('blur', onBlur);
    };
  }, [hovered, enabled]);

  return (
    <div className="project-index content-width">
      <div className="project-index__heading eyebrow"><span>THE COMPLETE INDEX</span><span>SELECT A PROJECT ↘</span></div>
      <ol>
        {projects.map((project, index) => (
          <li key={project.slug}>
            <button
              type="button"
              data-index-slug={project.slug}
              onClick={event => { setHovered(null); onSelect(project, event.currentTarget); }}
              onPointerEnter={event => { if (enabled) { move(event); setHovered(project); } }}
              onPointerMove={event => { if (enabled) move(event); }}
              onPointerLeave={() => setHovered(null)}
              data-cursor="VIEW"
            >
              <span className="project-index__number eyebrow">0{index + 1}</span>
              <span className="project-index__name font-display">{project.name}</span>
              <span className="project-index__category eyebrow">{project.category}</span>
              <span className="project-index__arrow" aria-hidden="true">↗</span>
            </button>
          </li>
        ))}
      </ol>
      {enabled && createPortal(
        <div ref={previewPosition} className="index-preview-anchor" aria-hidden="true">
          {hovered && (
            <div key={hovered.slug} className="index-preview">
              <ProjectImage project={hovered} />
              <span className="index-preview__label eyebrow">0{projects.indexOf(hovered) + 1} / {hovered.name.toUpperCase()}</span>
            </div>
          )}
        </div>, document.body,
      )}
    </div>
  );
}
