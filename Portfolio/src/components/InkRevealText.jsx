import { useEffect, useRef, useState } from 'react';
import InkMask from './InkMask';
import { useInkTrail, useReducedMotion } from '../hooks/useInkTrail';

// SVG user units. The viewBox width follows the measured word; the rest is fixed.
const FONT_SIZE = 200;
const BASELINE = 200;
const CAP_LINE = BASELINE - FONT_SIZE * 0.7; // Poppins cap height is ~0.7em
const HEIGHT = 260;
const PAD_X = 12;
const TICK_GAP = 16;

const BRUSH_RADIUS = 92;
const MIN_RADIUS_PX = 34; // keeps the ink visible under a fingertip on phones
const GUIDE_PINK = '#E58FA3';

function rulerPath(width, y, direction) {
  let d = '';
  for (let i = 0, x = PAD_X; x <= width - PAD_X; i += 1, x += TICK_GAP) {
    const length = i % 10 === 0 ? 20 : i % 5 === 0 ? 14 : 8;
    d += `M${x} ${y}v${length * direction}`;
  }
  return d;
}

const pad3 = value => String(Math.max(0, Math.round(value))).padStart(3, '0');

export default function InkRevealText({
  text = 'YOUR BRAND',
  fillColor = '#D93D36',
  bgColor = '#F7F0DF',
  strokeColor = '#222',
}) {
  const label = text.toUpperCase();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(1400);

  const sectionRef = useRef(null);
  const svgRef = useRef(null);
  const textRef = useRef(null);
  const readoutRef = useRef(null);
  const ink = useInkTrail({
    hostRef: sectionRef,
    svgRef,
    disabled: reduced,
    radiusFor: scale => Math.max(BRUSH_RADIUS, MIN_RADIUS_PX / scale),
    onPointer: event => {
      const box = sectionRef.current.getBoundingClientRect();
      readoutRef.current.textContent = `X: ${pad3(event.clientX - box.left)} • Y: ${pad3(event.clientY - box.top)}`;
    },
  });

  // Fit the viewBox to the word, again once the webfont has arrived.
  useEffect(() => {
    let alive = true;
    const measure = () => {
      if (alive && textRef.current) setWidth(Math.ceil(textRef.current.getComputedTextLength()) + PAD_X * 2);
    };
    measure();
    document.fonts?.load(`800 ${FONT_SIZE}px Poppins`, label).then(measure, () => {});
    return () => { alive = false; };
  }, [label]);

  const textProps = {
    x: width / 2,
    y: BASELINE,
    textAnchor: 'middle',
    style: { fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: FONT_SIZE, letterSpacing: 0 },
  };
  const line = { fill: 'none', strokeWidth: 1, vectorEffect: 'non-scaling-stroke' };

  return (
    <section
      ref={sectionRef}
      aria-label={label}
      className="relative w-full touch-pan-y select-none overflow-hidden px-3 pb-5 pt-10 sm:px-6"
      style={{ backgroundColor: bgColor, color: strokeColor }}
    >
      <span ref={readoutRef} aria-hidden="true" className="pointer-events-none absolute right-3 top-3 font-mono text-[11px] tabular-nums sm:right-16">
        X: 000 • Y: 000
      </span>
      <svg ref={svgRef} viewBox={`0 0 ${width} ${HEIGHT}`} className="block h-auto w-full" aria-hidden="true" focusable="false">
        <InkMask ink={ink} />

        <path d={rulerPath(width, 4, 1)} stroke="currentColor" opacity="0.55" {...line} />
        <path d={rulerPath(width, HEIGHT - 4, -1)} stroke="currentColor" opacity="0.55" {...line} />
        {[CAP_LINE, BASELINE].map(y => (
          <line key={y} x1="0" x2={width} y1={y} y2={y} stroke={GUIDE_PINK} strokeDasharray="6 5" {...line} />
        ))}

        <text ref={textRef} {...textProps} fill="transparent" stroke={strokeColor} strokeWidth="1" vectorEffect="non-scaling-stroke">{label}</text>
        {!reduced && <text {...textProps} fill={fillColor} mask={`url(#${ink.maskId})`}>{label}</text>}
      </svg>
    </section>
  );
}
