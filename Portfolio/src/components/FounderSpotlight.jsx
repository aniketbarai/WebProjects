import { useEffect, useState } from 'react';
import { aboutPillars } from '../data/content';

function getMumbaiTime() {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'IST (UTC+5:30)';
  }
}

// Editorial hashtag pillar cards + Founder Quick-Connect profile card inspired by zeeshanali.org.
export default function FounderSpotlight({ scrollTo, onOpenContact }) {
  const [time, setTime] = useState(getMumbaiTime);

  useEffect(() => {
    const interval = window.setInterval(() => setTime(getMumbaiTime()), 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="spotlight-layout" data-reveal>
      <p className="mobile-swipe-hint eyebrow" aria-hidden="true">SWIPE PRINCIPLES <span>→</span></p>
      <div className="pillars-grid" data-stagger-group>
        {aboutPillars.map((pillar, index) => (
          <article key={pillar.title} className="pillar-card" data-stagger-item>
            <span className="pillar-card__index eyebrow">0{index + 1} / PRINCIPLE</span>
            <h3 className="font-display">{pillar.title}</h3>
            <p>{pillar.body}</p>
            <div className="pillar-card__tags" aria-label="Related themes">
              {pillar.tags.map((tag, tagIndex) => (
                <span
                  key={tag}
                  className="pillar-tag eyebrow"
                  style={{ '--tilt': `${(tagIndex % 2 === 0 ? -1 : 1) * (1.2 + tagIndex * 0.4)}deg` }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <aside className="founder-card" aria-label="Quick contact for Aniket Barai">
        <div className="founder-card__status eyebrow">
          <span className="status-pulse" aria-hidden="true" />
          <span>ON-SITE · REMOTE</span>
          <span className="founder-card__clock">{time} IST</span>
        </div>

        <div className="founder-card__avatar">
          <picture>
            <source srcSet="/Asset/Aniket_latest-sm.webp" media="(max-width: 640px)" type="image/webp" />
            <source srcSet="/Asset/Aniket_latest.webp" type="image/webp" />
            <img
              src="/Asset/Aniket_latest.jpg"
              alt="Aniket Barai, Founder of PrimeCodeStudio"
              width="1592"
              height="1592"
              loading="lazy"
              decoding="async"
            />
          </picture>
        </div>

        <div className="founder-card__id">
          <h3 className="font-display">
            Aniket Barai<span className="accent-dot">.</span>
          </h3>
          <p className="font-serif">
            <em>Founder @ PrimeCodeStudio</em>
          </p>
        </div>

        <div className="founder-card__actions">
          <a
            href="https://wa.me/917304414905"
            target="_blank"
            rel="noopener noreferrer"
            className="founder-btn founder-btn--accent eyebrow"
            data-cursor="CHAT"
            data-magnetic
          >
            WHATSAPP <span aria-hidden="true">↗</span>
          </a>
          <a
            href="tel:+917304414905"
            className="founder-btn eyebrow"
            data-cursor="CALL"
            data-magnetic
          >
            CALL <span aria-hidden="true">↗</span>
          </a>
        </div>

        <button
          type="button"
          onClick={event => {
            if (onOpenContact) onOpenContact(event.currentTarget);
            else scrollTo('contact');
          }}
          className="founder-card__more eyebrow"
          data-cursor="MAIL"
        >
          <span>START A CONVERSATION</span>
          <span aria-hidden="true">→</span>
        </button>
      </aside>
    </div>
  );
}
