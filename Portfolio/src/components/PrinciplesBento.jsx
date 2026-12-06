import { principleCards } from '../data/content';

function ProblemVisual() {
  return (
    <div className="bento-viz bento-viz--problems" aria-hidden="true">
      <svg viewBox="0 0 220 90" fill="none">
        <path className="circuit-track" d="M24 62 H74 L94 28 H146 L166 52 H198" stroke="currentColor" strokeWidth="1.5" opacity=".28" />
        <path className="circuit-pulse" d="M24 62 H74 L94 28 H146 L166 52 H198" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="34 190" />
        <g className="circuit-node circuit-node--1">
          <circle cx="24" cy="62" r="8" fill="var(--paper)" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="24" cy="62" r="3" fill="var(--accent)" />
        </g>
        <g className="circuit-node circuit-node--2">
          <circle cx="94" cy="28" r="9" fill="var(--paper)" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="94" cy="28" r="3.4" fill="var(--accent)" />
        </g>
        <g className="circuit-node circuit-node--3">
          <circle cx="146" cy="28" r="8" fill="var(--paper)" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="146" cy="28" r="3" fill="currentColor" />
        </g>
        <g className="circuit-node circuit-node--4">
          <circle cx="198" cy="52" r="10" fill="var(--accent)" />
          <path d="m194 52 2.7 2.8 5.2-5.4" stroke="#171714" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
}

function UsersVisual() {
  return (
    <div className="bento-viz bento-viz--users" aria-hidden="true">
      {[0, 1, 2].map(idx => (
        <span key={idx} className={`user-bubble user-bubble--${idx}`}>
          <svg viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="11.5" r="4.5" stroke="currentColor" strokeWidth="1.8" />
            <path d="M8.5 25c.9-4.5 3.7-6.8 7.5-6.8s6.6 2.3 7.5 6.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </span>
      ))}
    </div>
  );
}

function AccessibleVisual() {
  return (
    <div className="bento-viz bento-viz--aa" aria-hidden="true">
      <div className="aa-frame">
        <span className="aa-glyph aa-glyph--serif font-serif">Aa</span>
        <span className="aa-chip eyebrow">WCAG · KEYBOARD</span>
      </div>
    </div>
  );
}

function DeckConveyorVisual() {
  const decks = ['UI / UX', 'API', 'AUTH', 'DB', 'CDN', 'LIVE'];
  return (
    <div className="bento-viz bento-viz--deck" aria-hidden="true">
      <div className="deck-badge eyebrow">
        <svg viewBox="0 0 18 18" fill="currentColor">
          <path d="M9 15.2s-5.7-3.6-6.9-7.1C1.3 5.7 2.8 3.2 5.4 3.2c1.5 0 2.8.8 3.6 2 .8-1.2 2.1-2 3.6-2 2.6 0 4.1 2.5 3.3 4.9-1.2 3.5-6.9 7.1-6.9 7.1Z" />
        </svg>
        <span>SHIPPED</span>
      </div>
      <div className="deck-marquee">
        <div className="deck-marquee__track">
          {[0, 1].map(copy => (
            <div className="deck-marquee__set" key={copy}>
              {decks.map((label, idx) => (
                <div key={`${copy}-${label}`} className={`deck-card deck-card--${idx % 3}`}>
                  <span className="deck-card__dot" />
                  <span className="deck-card__bar" />
                  <span className="deck-card__bar deck-card__bar--short" />
                  <span className="deck-card__tag eyebrow">{label}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ArchitectureCarouselVisual() {
  const tiles = [
    { key: 'ui', code: 'JSX' },
    { key: 'api', code: 'API' },
    { key: 'jwt', code: 'JWT' },
    { key: 'db', code: 'DB' },
    { key: 'cdn', code: 'CDN' },
    { key: 'ci', code: 'SSL' },
  ];
  return (
    <div className="bento-viz bento-viz--arch" aria-hidden="true">
      <div className="arch-marquee">
        <div className="arch-marquee__track">
          {[0, 1].map(copy => (
            <div className="arch-marquee__set" key={copy}>
              {tiles.map((tile, i) => (
                <div key={`${copy}-${tile.key}`} className={`arch-tile${i % 2 === 1 ? ' arch-tile--accent' : ''}`}>
                  <span className="arch-tile__shadow" />
                  <span className="arch-tile__face eyebrow">{tile.code}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OrbitVisual() {
  return (
    <div className="bento-viz bento-viz--orbit" aria-hidden="true">
      <div className="orbit-ring orbit-ring--outer">
        <span className="orbit-sat orbit-sat--1">
          <svg viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="5.5" r="2.2" /><path d="M4.2 13c.5-2.3 1.9-3.5 3.8-3.5s3.3 1.2 3.8 3.5" /></svg>
        </span>
        <span className="orbit-sat orbit-sat--2">
          <svg viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="5.5" r="2.2" /><path d="M4.2 13c.5-2.3 1.9-3.5 3.8-3.5s3.3 1.2 3.8 3.5" /></svg>
        </span>
        <span className="orbit-sat orbit-sat--3">
          <svg viewBox="0 0 16 16" fill="currentColor"><circle cx="8" cy="5.5" r="2.2" /><path d="M4.2 13c.5-2.3 1.9-3.5 3.8-3.5s3.3 1.2 3.8 3.5" /></svg>
        </span>
      </div>
      <div className="orbit-ring orbit-ring--inner">
        <span className="orbit-dot orbit-dot--1" />
        <span className="orbit-dot orbit-dot--2" />
      </div>
      <span className="orbit-core font-display">A<span className="accent-dot">.</span></span>
    </div>
  );
}

function renderVisual(id) {
  switch (id) {
    case 'problems': return <ProblemVisual />;
    case 'users': return <UsersVisual />;
    case 'accessible': return <AccessibleVisual />;
    case 'deck': return <DeckConveyorVisual />;
    case 'architecture': return <ArchitectureCarouselVisual />;
    case 'orbit':
    default: return <OrbitVisual />;
  }
}

// 6 animated mission/engineering-principles bento cards directly echoing zeeshanali.org's kinetic card suite.
export default function PrinciplesBento({ embedded = false }) {
  const inner = (
    <>
      {!embedded && (
        <div className="section-top eyebrow" data-reveal>
          <span>02B / OUR MISSION &amp; CRAFT</span>
          <span>HOW EVERY PRODUCT IS SHAPED</span>
        </div>
      )}

      <div className={`principles-head${embedded ? ' principles-head--embedded' : ''}`}>
        {embedded ? (
          <h3 id="principles-title" className="principles-embedded__title font-display">
            Engineering with <em className="font-serif">intention.</em>
          </h3>
        ) : (
          <h2 id="principles-title" className="section-title font-display" data-reveal-lines>
            <span className="mask-line"><span className="line-inner">Engineering with</span>{' '}</span>
            <span className="mask-line"><span className="line-inner"><em className="font-serif">intention.</em></span>{' '}</span>
          </h2>
        )}
        <p>
          Every idea starts as a real-world bottleneck. The goal is simple: turn it into fast,
          clean, accessible software people genuinely enjoy using.
        </p>
      </div>

      <div className="principles-grid">
        {principleCards.map(card => (
          <article
            key={card.id}
            className={`bento-card${card.span === 'wide' ? ' bento-card--wide' : ''}`}
          >
            <div className="bento-card__top eyebrow">
              <span>{card.tag}</span>
              <span className="bento-card__dot" aria-hidden="true" />
            </div>
            {renderVisual(card.id)}
            <div className="bento-card__foot">
              <h3 className="font-display">{card.title}</h3>
              <p>{card.subtitle}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );

  if (embedded) {
    return <div className="principles-embedded">{inner}</div>;
  }

  return (
    <section id="principles" className="principles-section section-space" aria-labelledby="principles-title">
      <div className="content-width section-content">{inner}</div>
    </section>
  );
}
