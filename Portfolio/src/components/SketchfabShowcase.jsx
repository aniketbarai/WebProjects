import { useEffect, useRef, useState } from 'react';

const MODEL_ID = 'a43a8ba1f0bc404494468abea2523823';
const MODEL_URL = 'https://sketchfab.com/3d-models/rolls-royce-boattail-a43a8ba1f0bc404494468abea2523823';

export default function SketchfabShowcase({ theme = 'light' }) {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const uiTheme = theme === 'dark' ? 'dark' : 'dark';
  const embedUrl = `https://sketchfab.com/models/${MODEL_ID}/embed?autostart=1&autospin=0.25&ui_theme=${uiTheme}&ui_infos=0&ui_watermark=0&ui_watermark_link=0&ui_hint=0&dnt=1`;

  return (
    <section
      ref={sectionRef}
      id="showroom"
      className="showroom-section section-space"
      aria-labelledby="showroom-title"
    >
      <div className="content-width section-content">
        <div className="section-top eyebrow" data-reveal>
          <span>3D SHOWROOM / INTERACTIVE</span>
          <span>DRAG TO ORBIT · SCROLL TO ZOOM</span>
        </div>

        <div className="showroom-head">
          <h2 id="showroom-title" className="section-title font-display" data-reveal-lines>
            Rolls-Royce <em className="font-serif">Boattail</em><span className="accent-dot">.</span>
          </h2>
          <p className="showroom-sub" data-reveal>
            An interactive 3D showcase embedded straight into the portfolio — inspect every angle in real time.
          </p>
        </div>

        <div className={`showroom-frame${loaded ? ' is-loaded' : ''}${interactive ? ' is-interactive' : ''}`}>
          {inView ? (
            <iframe
              title="Rolls-Royce Boattail 3D Model"
              src={embedUrl}
              frameBorder="0"
              allow="autoplay; fullscreen; xr-spatial-tracking"
              allowFullScreen
              mozallowfullscreen="true"
              webkitallowfullscreen="true"
              loading="lazy"
              onLoad={() => setLoaded(true)}
              className="showroom-iframe"
            />
          ) : null}

          {!loaded && (
            <div className="showroom-loader" aria-hidden="true">
              <span className="showroom-loader__pulse" />
              <span className="eyebrow">LOADING 3D MODEL…</span>
            </div>
          )}

          {!interactive && (
            <button
              type="button"
              className="showroom-overlay"
              onClick={() => setInteractive(true)}
              aria-label="Enable interactive 3D controls for Rolls-Royce Boattail"
            >
              <span className="showroom-overlay__pill eyebrow">
                CLICK TO ORBIT 3D ↻
              </span>
            </button>
          )}
        </div>

        <div className="showroom-foot eyebrow">
          <span>MODEL · ROLLS-ROYCE BOATTAIL</span>
          <div className="showroom-foot__actions">
            {interactive && (
              <button
                type="button"
                className="showroom-link"
                onClick={() => setInteractive(false)}
              >
                LOCK SCROLL
              </button>
            )}
            <a
              href={MODEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="showroom-link"
            >
              OPEN ON SKETCHFAB ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
