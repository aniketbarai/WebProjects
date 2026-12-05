import { projects } from '../data/projects';
import { showcaseRowBottom, showcaseRowTop } from '../data/content';
import ProjectImage from './ProjectImage';

const projectMap = Object.fromEntries(projects.map(project => [project.slug, project]));

function ShowcaseTile({ item, onSelectProject, duplicate }) {
  if (item.type === 'metric') {
    return (
      <div className="showcase-tile showcase-tile--metric" aria-hidden={duplicate || undefined}>
        <span className="eyebrow showcase-tile__eyebrow">{item.eyebrow}</span>
        <strong className="font-display showcase-tile__value">
          {item.value}
          <em className="font-serif">{item.accent}</em>
        </strong>
        <span className="showcase-tile__note">{item.note}</span>
      </div>
    );
  }

  const project = projectMap[item.slug];
  if (!project) return null;

  return (
    <button
      type="button"
      className="showcase-tile showcase-tile--project"
      onClick={event => onSelectProject(project, event.currentTarget)}
      tabIndex={duplicate ? -1 : 0}
      aria-hidden={duplicate || undefined}
      aria-label={duplicate ? undefined : `Inspect ${project.name} case study`}
      data-cursor="VIEW"
    >
      <div className="showcase-tile__media">
        <ProjectImage project={project} />
      </div>
      <div className="showcase-tile__overlay">
        <span className="eyebrow">{item.tag}</span>
        <span className="showcase-tile__title font-display">
          {project.name} <span aria-hidden="true">↗</span>
        </span>
      </div>
    </button>
  );
}

// Opposing multi-row infinite showcase strip inspired by zeeshanali.org's hero gallery.
// Clicking any project card opens its full case-study modal.
export default function ShowcaseMarquee({ onSelectProject }) {
  return (
    <section className="showcase-wall" aria-label="Selected highlights reel">
      <div className="showcase-wall__header content-width eyebrow">
        <span>VISUAL REEL / CLICK ANY FRAME TO INSPECT</span>
        <span className="showcase-wall__hint">HOVER TO PAUSE</span>
      </div>
      <div className="showcase-wall__stage">
        <div className="showcase-row showcase-row--left">
          <div className="showcase-row__track">
            {[0, 1].map(copy => (
              <div className="showcase-row__set" key={copy}>
                {showcaseRowTop.map((item, idx) => (
                  <ShowcaseTile
                    key={`top-${copy}-${idx}`}
                    item={item}
                    duplicate={copy === 1}
                    onSelectProject={onSelectProject}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="showcase-row showcase-row--right">
          <div className="showcase-row__track">
            {[0, 1].map(copy => (
              <div className="showcase-row__set" key={copy}>
                {showcaseRowBottom.map((item, idx) => (
                  <ShowcaseTile
                    key={`bot-${copy}-${idx}`}
                    item={item}
                    duplicate={copy === 1}
                    onSelectProject={onSelectProject}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
