import { useEffect, useState } from 'react';

const DOCK_ITEMS = [
  { id: 'projects', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Stack' },
  { id: 'faq', label: 'FAQ' },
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
    case 'skills':
      return (
        <svg {...props}>
          <path d="m7 6-4 4 4 4M13 6l4 4-4 4M11.2 4.5l-2.4 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'faq':
    default:
      return (
        <svg {...props}>
          <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8.1 8a2 2 0 1 1 2.8 1.8c-.6.3-.9.7-.9 1.4v.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="10" cy="14" r=".85" fill="currentColor" />
        </svg>
      );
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

  const activeIdx = DOCK_ITEMS.findIndex(item =>
    active === item.id ||
    (item.id === 'skills' && active === 'roadmap') ||
    (item.id === 'about' && active === 'experience'),
  );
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
