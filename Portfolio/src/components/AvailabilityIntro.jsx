import { useCallback, useEffect, useRef, useState } from 'react';

const EXIT_DURATION = 700;
const AUTO_CLOSE_DELAY = 5_000;

// The site is visible but inert behind the frosted overlay until dismissal.
export default function AvailabilityIntro({ onClose, onBeginClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const exitTimer = useRef(null);
  const autoCloseTimer = useRef(null);
  const closingRef = useRef(false);
  const swipeRef = useRef(null);
  const [closing, setClosing] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil(AUTO_CLOSE_DELAY / 1000));
  const [swipeY, setSwipeY] = useState(0);

  const dismiss = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    clearTimeout(autoCloseTimer.current);
    setSwipeY(0);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose();
      return;
    }
    setClosing(true);
    onBeginClose();
    // Keep focus on the closing control until the new page is ready to receive it.
    closeRef.current?.focus({ preventScroll: true });
    exitTimer.current = window.setTimeout(onClose, EXIT_DURATION);
  }, [onClose, onBeginClose]);

  useEffect(() => {
    autoCloseTimer.current = window.setTimeout(dismiss, AUTO_CLOSE_DELAY);
    const countdown = window.setInterval(() => {
      setSecondsLeft(prev => (prev > 1 ? prev - 1 : 1));
    }, 1000);
    return () => {
      clearTimeout(autoCloseTimer.current);
      clearInterval(countdown);
    };
  }, [dismiss]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => closeRef.current?.focus());
    const handleKey = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        dismiss();
        return;
      }
      if (closingRef.current && event.key === 'Tab') {
        event.preventDefault();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll('button:not([disabled]), a[href]')];
      if (!focusable.length) return;
      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        focusable[0].focus();
      } else if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault();
        focusable.at(-1).focus();
      } else if (!event.shiftKey && document.activeElement === focusable.at(-1)) {
        event.preventDefault();
        focusable[0].focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(exitTimer.current);
      document.removeEventListener('keydown', handleKey);
    };
  }, [dismiss]);

  function handlePointerDown(event) {
    if (closingRef.current || event.pointerType === 'mouse') return;
    if (event.target.closest('a[href], button')) return;
    swipeRef.current = { id: event.pointerId, startY: event.clientY, startX: event.clientX };
  }

  function handlePointerMove(event) {
    if (closingRef.current) return;
    if (event.pointerType === 'mouse') {
      const card = dialogRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty('--intro-rx', `${(-y * 4.5).toFixed(2)}deg`);
      card.style.setProperty('--intro-ry', `${(x * 5.5).toFixed(2)}deg`);
      card.style.setProperty('--intro-sx', `${((x + 0.5) * 100).toFixed(1)}%`);
      card.style.setProperty('--intro-sy', `${((y + 0.5) * 100).toFixed(1)}%`);
      return;
    }
    const s = swipeRef.current;
    if (!s || s.id !== event.pointerId) return;
    const dy = event.clientY - s.startY;
    const dx = event.clientX - s.startX;
    if (dy < -8 && Math.abs(dy) > Math.abs(dx)) {
      setSwipeY(Math.max(-140, dy * 0.72));
    }
  }

  function handlePointerUp(event) {
    const s = swipeRef.current;
    if (!s || s.id !== event.pointerId) return;
    swipeRef.current = null;
    if (event.clientY - s.startY < -64) {
      dismiss();
    } else {
      setSwipeY(0);
    }
  }

  function resetTilt() {
    const card = dialogRef.current;
    if (!card) return;
    ['--intro-rx', '--intro-ry', '--intro-sx', '--intro-sy'].forEach(p => card.style.removeProperty(p));
  }

  const swipeStyle = !closing && swipeY < 0
    ? { transform: `translate3d(0, ${swipeY.toFixed(1)}px, 0) scale(${(1 + swipeY * 0.0006).toFixed(3)})`, transition: 'none' }
    : undefined;

  return (
    <div
      className={`intro-screen${closing ? ' intro-screen--closing' : ''}`}
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
    >
      <section
        ref={dialogRef}
        className={`intro-card${closing ? ' intro-card--closing' : ''}`}
        style={swipeStyle}
        role="dialog"
        aria-modal="true"
        aria-labelledby="intro-title"
        aria-describedby="intro-copy intro-timing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={resetTilt}
      >
        <div className="intro-card__timer" aria-hidden="true">
          <span />
        </div>
        <header className="intro-card__top">
          <span className="intro-card__brand font-display">ANIKET BARAI<span className="accent-dot">.</span></span>
          <button ref={closeRef} className={`intro-card__close${closing ? ' intro-card__close--closing' : ''}`} type="button" onClick={dismiss} aria-label="Close introduction and view portfolio"><span>CLOSE</span></button>
        </header>
        <div className="intro-card__body">
          {/* Mobile-only compact founder badge (hidden on desktop >= 641px) */}
          <div className="intro-card__mobile-id" aria-hidden="true">
            <span className="intro-card__mobile-avatar">
              <picture>
                <source srcSet="/Asset/Aniket_latest-sm.webp" type="image/webp" />
                <img src="/Asset/Aniket_latest.jpg" alt="" width="96" height="96" />
              </picture>
              <i />
            </span>
            <div className="intro-card__mobile-meta">
              <strong className="font-display">Founder @ PrimeCodeStudio</strong>
              <span className="eyebrow">MUMBAI, INDIA · MERN &amp; AI</span>
            </div>
          </div>

          <p id="intro-timing" className="intro-card__eyebrow eyebrow"><span className="availability__dot availability__dot--pulse" aria-hidden="true" /> AUTO-CLOSES IN {secondsLeft}S</p>
          <h1 id="intro-title" className="intro-card__title font-display">Open to <em className="font-serif">internships</em><br />{' '}&amp; freelance projects<span className="accent-dot">.</span></h1>
          <p id="intro-copy" className="intro-card__copy">Thank you for visiting my portfolio. If you have an opportunity or a project in mind, I would be glad to connect.</p>
          <dl className="intro-card__details">
            <div><dt>NAME</dt><dd>Aniket Barai</dd></div>
            <div><dt>PHONE</dt><dd><a href="tel:+917304414905">+91 73044 14905</a></dd></div>
            <div className="intro-card__detail--wide"><dt>EMAIL</dt><dd><a href="mailto:aniketbarai678@gmail.com">aniketbarai678@gmail.com</a></dd></div>
            <div><dt>LINKEDIN</dt><dd><a href="https://www.linkedin.com/in/aniketbarai/" target="_blank" rel="noopener noreferrer" aria-label="Aniket Barai on LinkedIn, opens in a new tab">aniketbarai <span aria-hidden="true">↗</span></a></dd></div>
          </dl>

          {/* Mobile-only thumb-friendly enter button & swipe-up cue (hidden on desktop >= 641px) */}
          <div className="intro-card__mobile-foot">
            <button type="button" className="intro-card__enter eyebrow" onClick={dismiss}>
              <span>ENTER PORTFOLIO</span>
              <span aria-hidden="true">↗</span>
            </button>
            <span className="intro-card__swipe-cue eyebrow" aria-hidden="true">↑ SWIPE UP TO SKIP</span>
          </div>
        </div>
      </section>
    </div>
  );
}
