import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import PuzzleArcade from './PuzzleArcade';

export default function GamingPage({ onClose }) {
  const pageRef = useRef(null);
  const backRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    backRef.current?.focus();
    function handleKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab' || !pageRef.current) return;
      const focusable = [...pageRef.current.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')];
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault();
        focusable.at(-1).focus();
      } else if (!event.shiftKey && document.activeElement === focusable.at(-1)) {
        event.preventDefault();
        focusable[0].focus();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  return createPortal(
    <div ref={pageRef} className="gaming-page" role="dialog" aria-modal="true" aria-labelledby="gaming-page-title" data-lenis-prevent>
      <header className="gaming-page__header">
        <button ref={backRef} type="button" className="gaming-page__back eyebrow" onClick={onClose}>
          <span aria-hidden="true">←</span> Back to portfolio
        </button>
        <span className="gaming-page__brand font-display">ANIKET BARAI<span>.</span></span>
      </header>
      <main className="gaming-page__content">
        <div className="gaming-page__intro">
          <div className="gaming-page__meta eyebrow"><span>THE PLAYGROUND</span><span>JUST FOR FUN / 01—03</span></div>
          <h1 id="gaming-page-title" className="font-display">A little time <em className="font-serif">to play.</em></h1>
          <p>Step away for a moment. Pick a game, challenge your brain, and enjoy a little break.</p>
        </div>
        <PuzzleArcade />
        <div className="gaming-page__footer eyebrow"><span>THREE LITTLE CHALLENGES</span><span>MADE FOR A QUICK BREAK ✳</span></div>
      </main>
    </div>,
    document.body,
  );
}
