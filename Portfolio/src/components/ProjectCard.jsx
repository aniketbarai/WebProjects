import { useEffect, useRef } from 'react';
import ProjectImage from './ProjectImage';
import { projects } from '../data/projects';

const TILT_PROPS = ['--tilt-x', '--tilt-y', '--lift-x', '--lift-y', '--spot-x', '--spot-y', '--spot-o'];

export default function ProjectCard({ project, index, onSelect, onFocus, interactive }) {
  const shellRef = useRef(null);
  const tiltedRef = useRef(false);

  function clearTilt() {
    if (!tiltedRef.current || !shellRef.current) return;
    tiltedRef.current = false;
    TILT_PROPS.forEach(property => shellRef.current.style.removeProperty(property));
  }

  useEffect(() => {
    if (!interactive) return undefined;
    window.addEventListener('scroll', clearTilt, { passive: true });
    window.addEventListener('portfolio:scroll', clearTilt);
    return () => {
      window.removeEventListener('scroll', clearTilt);
      window.removeEventListener('portfolio:scroll', clearTilt);
    };
  }, [interactive]);

  function tilt(event) {
    if (!interactive) return;
    const shell = event.currentTarget;
    const rect = shell.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const x = px - 0.5;
    const y = py - 0.5;
    tiltedRef.current = true;
    shell.style.setProperty('--tilt-y', `${x * 6.5}deg`);
    shell.style.setProperty('--tilt-x', `${-y * 4.5}deg`);
    shell.style.setProperty('--lift-x', `${x * 10}px`);
    shell.style.setProperty('--lift-y', `${y * 10}px`);
    shell.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`);
    shell.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`);
    shell.style.setProperty('--spot-o', '1');
  }

  return (
    <article className={`project-card${project.featured ? ' project-card--featured' : ''}`} data-project-index={index} onFocusCapture={event => {
      event.currentTarget.classList.remove('scroll-pending');
      onFocus(index);
    }}>
      <div ref={shellRef} className="project-card__shell" onPointerMove={tilt} onPointerLeave={clearTilt}>
        <div className="project-card__meta eyebrow"><span>0{index + 1} / 0{projects.length}</span><span>{project.category}</span></div>
        <button type="button" className="project-card__cover" onClick={event => onSelect(project, event.currentTarget)} aria-label={`${project.name} view project details`} data-cursor="VIEW">
          <div className="project-card__visual" data-unveil={project.featured ? '' : undefined}>
            <ProjectImage project={project} />
          </div>
          <span className="project-card__view" aria-hidden="true">VIEW PROJECT <span>↗</span></span>
        </button>
        <div className="project-card__info">
          <div>
            <h3 className="font-display">{project.name}<span className="project-card__period">.</span></h3>
            <p className="font-serif">{project.descriptor}</p>
          </div>
          <div className="project-card__links">
            {project.live
              ? <a href={project.live} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} live site, opens in a new tab`} data-cursor="OPEN">LIVE ↗</a>
              : <span className="eyebrow">{project.status}</span>}
          </div>
        </div>
      </div>
    </article>
  );
}
