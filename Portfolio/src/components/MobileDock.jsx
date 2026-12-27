import { useEffect, useState } from 'react';

const DOCK_ITEMS = [
  { id: 'projects', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
];

function DockIcon({ id }) {
  const props = { viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': 'true' };
  switch (id) {
    case 'projects':
      return (
        <svg {...props}>
          <rect x="3" y="4.5" width="14" height="11" rx="2.2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M5.5 2.5h9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity=".6" />
        </svg>
      );
    case 'about':
      return (
        <svg {...props}>
          <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.6" />
          <path d="M4.5 16.5c.8-3 2.9-4.5 5.5-4.5s4.7 1.5 5.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'experience':
      return (
        <svg {...props}>
          <circle cx="6" cy="5" r="1.8" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="6" cy="15" r="1.8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6 7v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M9.5 15h6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M16 12.5l1.5-1.5 1.5 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

// Dynamic Island-inspired frosted floating navigation dock with a sliding spring active pill.
// Mounted only on mobile viewports (<= 800px) once the visitor scrolls past the hero fold.
export default function MobileDock({ active, scrollTo, onOpenContact, hidden }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      setVisible(window.scrollY > 200);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const activeIdx = DOCK_ITEMS.findIndex(item => active === item.id);
  const isShown = visible && !hidden;

  return (
    <nav
      className={`mobile-dock${isShown ? ' is-shown' : ''}`}
      aria-label="Quick mobile navigation"
      aria-hidden={!isShown || undefined}
    >
      <div className="mobile-dock__track">
        {activeIdx >= 0 && (
          <span
            className="mobile-dock__indicator"
            style={{ transform: `translate3d(${activeIdx * 100}%, 0, 0)` }}
            aria-hidden="true"
          />
        )}
        {DOCK_ITEMS.map((item, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              tabIndex={isShown ? 0 : -1}
              className={`mobile-dock__item${isCurrent ? ' is-active' : ''}`}
              aria-current={active === item.id ? 'location' : undefined}
              onClick={event => {
                event.preventDefault();
                scrollTo(item.id);
              }}
            >
              <DockIcon id={item.id} />
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
      <button
        type="button"
        tabIndex={isShown ? 0 : -1}
        className="mobile-dock__cta"
        onClick={event => onOpenContact(event.currentTarget)}
        aria-label="Open Let's Talk contact dialog"
      >
        <span>Talk</span>
        <span aria-hidden="true">↗</span>
      </button>
    </nav>
  );
}
