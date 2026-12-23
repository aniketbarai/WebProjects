import { useRef, useState } from 'react';
import InkMask from './InkMask';
import { useInkTrail, useReducedMotion } from '../hooks/useInkTrail';

/* Ink for ordinary HTML text. Drop inside a positioned container and mark the
   text with data-ink: red copies of those words are laid exactly over the real
   ones and revealed around the pointer. The real text is never altered. */
function readWords(host) {
  const origin = host.getBoundingClientRect();
  const context = document.createElement('canvas').getContext('2d');
  const words = [];
  host.querySelectorAll('[data-ink]').forEach(root => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const css = getComputedStyle(node.parentElement);
      context.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = context.measureText('Hg');
      // Split after hyphens too, because the browser may wrap a line there.
      for (const match of node.data.matchAll(/[^\s-]+-?|-/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const box = range.getBoundingClientRect();
        if (!box.width) continue;
        words.push({
          text: css.textTransform === 'uppercase' ? match[0].toUpperCase() : match[0],
          x: box.left - origin.left,
          y: box.top - origin.top + (box.height - ascent - descent) / 2 + ascent,
          style: { fontFamily: css.fontFamily, fontSize: css.fontSize, fontWeight: css.fontWeight, fontStyle: css.fontStyle, letterSpacing: css.letterSpacing },
        });
      }
    }
  });
  return words;
}

export default function InkOverlay({ fillColor = '#D93D36', radius = 78 }) {
  const svgRef = useRef(null);
  const hostRef = useRef(null);
  const [words, setWords] = useState([]);
  const reduced = useReducedMotion();
  const ink = useInkTrail({
    hostRef,
    svgRef,
    disabled: reduced,
    radiusFor: () => (window.innerWidth < 640 ? radius * 0.62 : radius),
    // Measured on each hover, so entrance animations and resizes are settled.
    onEnter: () => setWords(readWords(hostRef.current)),
  });

  // Set during commit, before the trail's effect reads it.
  const attach = node => {
    svgRef.current = node;
    if (node) hostRef.current = node.parentElement;
  };

  if (reduced) return null;
  return (
    <svg ref={attach} aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible">
      <InkMask ink={ink} />
      {/* The hairline stroke hides subpixel fringes of the text underneath. */}
      <g mask={`url(#${ink.maskId})`} fill={fillColor} stroke={fillColor} strokeWidth="0.9">
        {words.map((word, i) => (
          <text key={i} x={word.x} y={word.y} style={word.style}>{word.text}</text>
        ))}
      </g>
    </svg>
  );
}
