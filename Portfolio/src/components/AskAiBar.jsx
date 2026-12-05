import { useEffect, useRef, useState } from 'react';
import { AI_BRIEF_PROMPT, askAiProviders } from '../data/content';
import { AiProviderIcon } from './BrandIcons';
import { copyToClipboard } from '../utils/clipboard';

// Inspired by zeeshanali.org's hero "Ask AI about ..." quick-launch bar.
export default function AskAiBar() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  async function copyBrief() {
    const ok = await copyToClipboard(AI_BRIEF_PROMPT);
    if (!ok) return;
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <div className="ask-ai" role="region" aria-label="Ask AI about Aniket Barai">
      <div className="ask-ai__label eyebrow">
        <span className="ask-ai__spark" aria-hidden="true">✦</span>
        <span>ASK AI ABOUT ANIKET</span>
      </div>
      <div className="ask-ai__list">
        {askAiProviders.map((provider, index) => (
          <a
            key={provider.id}
            href={provider.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ask-ai__btn"
            style={{ '--i': index }}
            aria-label={`Ask ${provider.name} about Aniket Barai, opens in a new tab`}
            data-cursor="ASK"
            data-magnetic
          >
            <AiProviderIcon id={provider.id} />
            <span className="ask-ai__tip" aria-hidden="true">{provider.name}</span>
          </a>
        ))}
        <button
          type="button"
          className={`ask-ai__copy eyebrow${copied ? ' is-copied' : ''}`}
          onClick={copyBrief}
          aria-live="polite"
          data-cursor={copied ? 'DONE' : 'COPY'}
        >
          {copied ? 'COPIED ✓' : 'COPY PROMPT'}
        </button>
      </div>
    </div>
  );
}
