import { BLOB_COUNT, DROP_COUNT } from '../hooks/useInkTrail';

const list = length => Array.from({ length }, (_, i) => i);

/* Circles are fused into one liquid shape (blur + alpha threshold), then
   warped by broad noise and frayed by fine noise for a wet-paper edge. */
export default function InkMask({ ink: { nodes, maskId, filterId } }) {
  const keep = (group, i) => node => { nodes[group][i] = node; };
  const name = key => node => { nodes[key] = node; };

  return (
    <defs>
      <filter ref={name('filter')} id={filterId} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
        <feGaussianBlur ref={name('blur')} in="SourceGraphic" stdDeviation="10" result="soft" />
        <feColorMatrix in="soft" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="liquid" />
        <feTurbulence ref={name('coarse')} type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="7" result="coarseNoise" />
        <feOffset ref={name('drift')} in="coarseNoise" result="movingNoise" />
        <feDisplacementMap ref={name('warp')} in="liquid" in2="movingNoise" scale="40" xChannelSelector="R" yChannelSelector="G" result="warped" />
        <feTurbulence ref={name('fine')} type="fractalNoise" baseFrequency="0.1" numOctaves="3" seed="3" result="fineNoise" />
        <feDisplacementMap ref={name('fray')} in="warped" in2="fineNoise" scale="10" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <mask id={maskId} maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">
        <g filter={`url(#${filterId})`} fill="#fff" stroke="#fff">
          {list(BLOB_COUNT).map(i => <line key={`link-${i}`} ref={keep('links', i)} strokeWidth="0" strokeLinecap="round" />)}
          {list(BLOB_COUNT).map(i => <circle key={i} ref={keep('blobs', i)} r="0" stroke="none" />)}
          {list(DROP_COUNT).map(i => <circle key={`drop-${i}`} ref={keep('drops', i)} r="0" stroke="none" />)}
        </g>
      </mask>
    </defs>
  );
}
