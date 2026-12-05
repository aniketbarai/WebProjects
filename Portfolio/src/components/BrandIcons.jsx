// Crisp inline SVG glyphs so zero external favicon/icon URLs can fail or clash with themes.

export function AiProviderIcon({ id }) {
  switch (id) {
    case 'chatgpt':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.2a4.2 4.2 0 0 1 3.9 2.65 4.2 4.2 0 0 1 3.72 5.45 4.2 4.2 0 0 1-1.72 6.08 4.2 4.2 0 0 1-5.9 2.42 4.2 4.2 0 0 1-3.9-2.65 4.2 4.2 0 0 1-3.72-5.45 4.2 4.2 0 0 1 1.72-6.08A4.2 4.2 0 0 1 12 3.2Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <polygon points="12,8.1 15.4,10.05 15.4,13.95 12,15.9 8.6,13.95 8.6,10.05" stroke="currentColor" strokeWidth="1.45" />
          <path d="M12 8.1V3.5M15.4 10.05l3.9-2.2M15.4 13.95l3.9 2.2M12 15.9v4.6M8.6 13.95l-3.9 2.2M8.6 10.05l-3.9-2.2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case 'claude':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5v19M2.5 12h19M5.1 5.1l13.8 13.8M18.9 5.1 5.1 18.9M8.3 3.3l7.4 17.4M20.7 8.3 3.3 15.7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'gemini':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2c.7 5.3 4.7 9.3 10 10-5.3.7-9.3 4.7-10 10-.7-5.3-4.7-9.3-10-10C7.3 11.3 11.3 7.3 12 2Z" />
        </svg>
      );
    case 'perplexity':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3v18M5.5 6.5 12 12l6.5-5.5M5.5 6.5v6.5L12 12m6.5-5.5v6.5L12 12m0 0-6.5 5.5v-4.5m13 0v4.5L12 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7.5 3.5V9M16.5 3.5V9M7.5 15v5.5M16.5 15v5.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      );
    case 'grok':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M6.2 17.8 18.8 5.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
  }
}

export function DomainIcon({ id }) {
  const props = { viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' };
  switch (id) {
    case 'ecommerce':
      return (
        <svg {...props}>
          <path d="M5 7h14l-1.3 11H6.3L5 7Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M9 7V5.5a3 3 0 0 1 6 0V7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'portfolios':
      return (
        <svg {...props}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="m7 15.5 3.2-3.5 2.8 2.6 2.5-3 1.8 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="8.5" cy="8.7" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'ai':
      return (
        <svg {...props}>
          <path d="M12 3.5c.6 4.1 3.9 7.4 8 8-4.1.6-7.4 3.9-8 8-.6-4.1-3.9-7.4-8-8 4.1-.6 7.4-3.9 8-8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="18.2" cy="5.8" r="1.3" fill="currentColor" />
        </svg>
      );
    case 'vision':
      return (
        <svg {...props}>
          <path d="M3 12s3.4-5.5 9-5.5S21 12 21 12s-3.4 5.5-9 5.5S3 12 3 12Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case 'security':
      return (
        <svg {...props}>
          <path d="M12 3.2 19 6v5.7c0 4.5-3 7.7-7 9.1-4-1.4-7-4.6-7-9.1V6l7-2.8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="m9.2 12.2 1.9 1.9 3.8-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'dashboards':
      return (
        <svg {...props}>
          <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.6" stroke="currentColor" strokeWidth="1.7" />
          <rect x="13" y="3.5" width="7.5" height="4.5" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
          <rect x="13" y="10" width="7.5" height="10.5" rx="1.6" stroke="currentColor" strokeWidth="1.7" />
          <rect x="3.5" y="13" width="7.5" height="7.5" rx="1.6" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case 'apis':
      return (
        <svg {...props}>
          <path d="M8.5 8 4.5 12l4 4M15.5 8l4 4-4 4M13.3 5.5l-2.6 13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'media':
      return (
        <svg {...props}>
          <polygon points="9.5,7.5 17,12 9.5,16.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case 'devops':
    default:
      return (
        <svg {...props}>
          <path d="M7.5 17.5h9.2a3.8 3.8 0 0 0 .5-7.57A5.3 5.3 0 0 0 7 8.4a4.2 4.2 0 0 0 .5 9.1Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="m12 10.5 0 4.5m-1.8-1.8L12 15l1.8-1.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function BenefitIcon({ id }) {
  const props = { viewBox: '0 0 28 28', fill: 'none', 'aria-hidden': 'true' };
  switch (id) {
    case 'ownership':
      return (
        <svg {...props}>
          <path d="M14 3.5 23 8.5v11l-9 5-9-5v-11l9-5Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M14 13.5 23 8.5M14 13.5 5 8.5M14 13.5v11" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'timing':
      return (
        <svg {...props}>
          <circle cx="14" cy="15" r="8.8" stroke="currentColor" strokeWidth="1.9" />
          <path d="M14 10.5V15l3.3 2.2M11 3.8h6M14 3.8v2.4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'production':
      return (
        <svg {...props}>
          <path d="M14 4c4.5 2.2 7.5 6.8 7.5 11.8l-3.5 1.8L14 23l-4-5.4-3.5-1.8C6.5 10.8 9.5 6.2 14 4Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="14" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'motion':
      return (
        <svg {...props}>
          <path d="M4.5 19.5c4.5-11 6.8-11 9.5-3.5s5 7.5 9.5-7.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="4.5" cy="19.5" r="2.1" fill="currentColor" />
          <circle cx="23.5" cy="8.5" r="2.1" fill="currentColor" />
        </svg>
      );
    case 'learning':
      return (
        <svg {...props}>
          <path d="M5 19.5 11 13.5l4 4 8-8.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17.5 9H23v5.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'team':
    default:
      return (
        <svg {...props}>
          <circle cx="10.2" cy="10.2" r="3.4" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="18.6" cy="11.4" r="2.6" stroke="currentColor" strokeWidth="1.9" />
          <path d="M4.5 22.2c.6-3.7 3-5.8 5.7-5.8s5.1 2.1 5.7 5.8M16.5 17.1c2.5.1 4.9 1.6 5.5 5.1" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
  }
}

export function TechGlyph({ id }) {
  const props = { viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': 'true' };
  switch (id) {
    case 'react':
      return (
        <svg {...props}>
          <circle cx="10" cy="10" r="1.7" fill="currentColor" />
          <ellipse cx="10" cy="10" rx="7.2" ry="2.9" stroke="currentColor" strokeWidth="1.35" />
          <ellipse cx="10" cy="10" rx="7.2" ry="2.9" stroke="currentColor" strokeWidth="1.35" transform="rotate(60 10 10)" />
          <ellipse cx="10" cy="10" rx="7.2" ry="2.9" stroke="currentColor" strokeWidth="1.35" transform="rotate(120 10 10)" />
        </svg>
      );
    case 'nextjs':
      return (
        <svg {...props}>
          <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M7.2 13.5V6.7l6.2 8.2M13 6.7v4.1" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'node':
      return (
        <svg {...props}>
          <polygon points="10,2.5 16.5,6.2 16.5,13.8 10,17.5 3.5,13.8 3.5,6.2" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
          <circle cx="10" cy="10" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'mongodb':
      return (
        <svg {...props}>
          <path d="M10 2.5C13.8 6.4 14.4 11.4 10 16.2 5.6 11.4 6.2 6.4 10 2.5Z" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
          <path d="M10 10v7.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      );
    case 'postgres':
      return (
        <svg {...props}>
          <ellipse cx="10" cy="5.5" rx="5.8" ry="2.4" stroke="currentColor" strokeWidth="1.4" />
          <path d="M4.2 5.5v9c0 1.3 2.6 2.4 5.8 2.4s5.8-1.1 5.8-2.4v-9M4.2 10c0 1.3 2.6 2.4 5.8 2.4s5.8-1.1 5.8-2.4" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'vercel':
      return (
        <svg {...props}>
          <polygon points="10,3.5 17,15.8 3,15.8" fill="currentColor" />
        </svg>
      );
    case 'tailwind':
      return (
        <svg {...props}>
          <path d="M4 9c1-2.6 3.5-3.2 5.6-1.4 1.6 1.3 3.6 1.4 4.8-1M5.6 13.4c1-2.6 3.5-3.2 5.6-1.4 1.6 1.3 3.6 1.4 4.8-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'opencv':
      return (
        <svg {...props}>
          <circle cx="10" cy="5.8" r="2.3" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="6.2" cy="13.2" r="2.3" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="13.8" cy="13.2" r="2.3" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <path d="M7 6.5 3.5 10 7 13.5M13 6.5l3.5 3.5-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="10" cy="10" r="1.2" fill="currentColor" />
        </svg>
      );
  }
}
