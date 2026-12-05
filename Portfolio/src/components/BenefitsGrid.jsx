import { benefits } from '../data/content';
import { BenefitIcon } from './BrandIcons';

// Dual-shadow floating SVG icon benefit cards inspired by zeeshanali.org's "Benefits of Working With Us".
export default function BenefitsGrid() {
  return (
    <div className="benefits-block" data-reveal>
      <div className="benefits-block__head">
        <div>
          <span className="eyebrow benefits-block__eyebrow">WHY WORK WITH ME</span>
          <h3 className="benefits-block__title font-display">
            Craft that holds up <em className="font-serif">after launch.</em>
          </h3>
        </div>
        <p className="benefits-block__sub">
          Whether joining your engineering team as an intern or building your next product at{' '}
          <strong>PrimeCodeStudio</strong>, here is what you can expect.
        </p>
      </div>

      <p className="mobile-swipe-hint eyebrow" aria-hidden="true">SWIPE CARDS <span>→</span></p>
      <ul className="benefits-grid" data-stagger-group>
        {benefits.map((item, index) => (
          <li key={item.id} className="benefit-card" data-stagger-item>
            <div className="benefit-card__top">
              <span className="benefit-icon" aria-hidden="true">
                <span className="benefit-icon__shadow">
                  <BenefitIcon id={item.id} />
                </span>
                <span className="benefit-icon__front">
                  <BenefitIcon id={item.id} />
                </span>
              </span>
              <span className="eyebrow benefit-card__num">0{index + 1}</span>
            </div>
            <h4 className="font-display">{item.title}</h4>
            <p>{item.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
