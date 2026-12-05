import { useEffect, useRef, useState } from 'react';

// 11 items so trailing zeros (e.g. 90%, 500+) can complete a full mechanical spin back to 0.
const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

// Mechanical vertical slot-machine digit roller inspired by zeeshanali.org's 00123456789 counter.
// Falls back cleanly to static accessible digits when reduced-motion is preferred.
export default function Odometer({ value, className = '', label, immediate = false }) {
  const rootRef = useRef(null);
  const [engaged, setEngaged] = useState(immediate);
  const formatted = String(value);

  useEffect(() => {
    if (immediate) {
      setEngaged(true);
      return undefined;
    }
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof window.IntersectionObserver !== 'function') {
      setEngaged(true);
      return undefined;
    }
    const node = rootRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setEngaged(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -4% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  let digitOrder = 0;
  let seenNonZero = false;

  return (
    <span ref={rootRef} className={`odometer${engaged ? ' is-engaged' : ''}${className ? ` ${className}` : ''}`} aria-label={label || formatted}>
      <span className="sr-only">{label || formatted}</span>
      <span className="odometer__visual" aria-hidden="true">
        {[...formatted].map((char, index) => {
          const isDigit = char >= '0' && char <= '9';
          if (!isDigit) {
            return (
              <span key={`${index}-${char}`} className="odometer__static">
                {char}
              </span>
            );
          }
          const num = Number(char);
          if (num > 0) seenNonZero = true;
          const stopIndex = num === 0 && seenNonZero ? 10 : num;
          const delayMs = digitOrder * 85;
          digitOrder += 1;
          return (
            <span key={`${index}-digit`} className="odometer__slot">
              <span
                className="odometer__reel"
                style={{
                  '--digit': engaged ? stopIndex : 0,
                  '--delay': `${delayMs}ms`,
                }}
              >
                {DIGITS.map((d, dIdx) => (
                  <span key={dIdx} className="odometer__digit">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
