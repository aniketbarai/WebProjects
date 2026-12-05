import { roadmapSteps } from '../data/content';
import Odometer from './Odometer';

// Opposing scroll-scrubbed kinetic "HOW I BUILD" marquee + stacked numbered Roadmap inspired by zeeshanali.org.
export default function RoadmapSection() {
  return (
    <section id="roadmap" className="roadmap-section section-space" aria-labelledby="roadmap-title">
      {/* Giant opposing dual-row kinetic typography banner (echoing zeeshanali.org's doubled HOW WE BUILD) */}
      <div className="kinetic-banner" aria-hidden="true">
        <div className="kinetic-banner__row kinetic-banner__row--left font-display">
          <span>HOW I BUILD <i>✦</i> HOW I BUILD <i>✦</i> HOW I BUILD <i>✦</i> HOW I BUILD <i>✦</i></span>
        </div>
        <div className="kinetic-banner__row kinetic-banner__row--right font-display">
          <span>HOW I BUILD <i>✳</i> HOW I BUILD <i>✳</i> HOW I BUILD <i>✳</i> HOW I BUILD <i>✳</i></span>
        </div>
      </div>

      <div className="content-width section-content roadmap-wrap">
        <div className="section-top eyebrow" data-reveal>
          <span>03B / ROADMAP</span>
          <span>FROM IDEAS TO PUBLIC RELEASE</span>
        </div>

        <div className="roadmap-layout">
          <div className="roadmap-sticky" data-reveal>
            <div className="roadmap-counter">
              <span className="eyebrow roadmap-counter__label">ACTIVE TRACKS</span>
              <div className="roadmap-counter__digits font-display">
                <Odometer value="04" label="04 active roadmap tracks" />
              </div>
            </div>
            <h2 id="roadmap-title" className="section-title font-display" data-reveal-lines>
              <span className="mask-line"><span className="line-inner">What I&apos;m</span>{' '}</span>
              <span className="mask-line"><span className="line-inner">building <em className="font-serif">toward.</em></span>{' '}</span>
            </h2>
            <p className="roadmap-sticky__copy">
              Always shipping client work while pushing forward in computer vision, applied AI,
              and cloud engineering.
            </p>
            <div className="roadmap-statement">
              <span className="eyebrow">PRIMECODESTUDIO</span>
              <p className="font-serif">
                <em>&ldquo;We don&apos;t just create pages — we ship complete full-stack solutions.&rdquo;</em>
              </p>
            </div>
          </div>

          <div className="roadmap-list-wrap">
            <div className="roadmap-rail" aria-hidden="true">
              <div className="roadmap-rail__fill" />
            </div>

            <ol className="roadmap-list">
              {roadmapSteps.map((step, index) => (
                <li
                  key={step.number}
                  className="roadmap-card"
                  style={{ '--stack-index': index }}
                  data-reveal
                >
                  <div className="roadmap-card__head">
                    <span className="roadmap-card__num font-display">
                      <Odometer value={step.number} label={`Phase ${step.number}`} />
                    </span>
                    <span className={`roadmap-status roadmap-status--${step.statusTone} eyebrow`}>
                      <span className="roadmap-status__dot" aria-hidden="true" />
                      <span>STATUS · {step.status}</span>
                    </span>
                  </div>

                  <p className="roadmap-card__kicker font-serif">
                    <em>{step.headline}</em>
                  </p>
                  <h3 className="roadmap-card__title font-display">{step.title}</h3>
                  <p className="roadmap-card__desc">{step.description}</p>

                  <ul className="roadmap-card__chips" aria-label="Focus areas">
                    {step.highlights.map(item => (
                      <li key={item} className="eyebrow">
                        {item}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
