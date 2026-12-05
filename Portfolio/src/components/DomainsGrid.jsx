import { domains } from '../data/content';
import { DomainIcon } from './BrandIcons';

// Interactive domain/sector cards inspired by zeeshanali.org's "Hello there" sector strip.
export default function DomainsGrid() {
  function handleMove(event) {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }

  return (
    <div className="domains-block" data-reveal>
      <div className="domains-block__intro">
        <p className="domains-block__kicker font-serif">
          <em>Hello there,</em>
        </p>
        <h3 className="domains-block__heading font-display">
          Building digital products, platforms, and full-stack tools across{' '}
          <em className="font-serif">multiple domains.</em>
        </h3>
      </div>

      <ul className="domains-grid" data-stagger-group>
        {domains.map(domain => (
          <li
            key={domain.id}
            className="domain-pill"
            data-stagger-item
            onPointerMove={handleMove}
            data-cursor="BUILD"
          >
            <span className="domain-pill__icon" aria-hidden="true">
              <span className="domain-pill__icon-shadow">
                <DomainIcon id={domain.id} />
              </span>
              <span className="domain-pill__icon-front">
                <DomainIcon id={domain.id} />
              </span>
            </span>
            <span className="domain-pill__copy">
              <strong className="font-display">{domain.label}</strong>
              <small>{domain.detail}</small>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
