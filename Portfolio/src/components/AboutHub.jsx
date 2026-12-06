import { useState } from 'react';
import FounderSpotlight from './FounderSpotlight';
import DomainsGrid from './DomainsGrid';
import PrinciplesBento from './PrinciplesBento';

const TABS = [
  { id: 'story', index: '01', label: 'Story & Connect', short: 'Story' },
  { id: 'domains', index: '02', label: 'Domains', count: '09', short: 'Domains' },
  { id: 'principles', index: '03', label: 'Principles', count: '06', short: 'Principles' },
];

// Organizes all About sub-topics (Founder spotlight & pillars, 9 build domains,
// and 6 kinetic engineering principles) into one clean, compact tabbed hub.
export default function AboutHub({ scrollTo, onOpenContact }) {
  const [activeTab, setActiveTab] = useState('story');

  function selectTab(nextId) {
    if (nextId === activeTab) return;
    setActiveTab(nextId);
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('portfolio:refresh-scroll'));
    }, 80);
  }

  function handleKeyDown(event) {
    const idx = TABS.findIndex(t => t.id === activeTab);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectTab(TABS[(idx + 1) % TABS.length].id);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
    }
  }

  return (
    <div id="principles" className="about-hub">
      <div className="about-hub__bar">
        <div className="about-hub__intro">
          <span className="eyebrow about-hub__kicker">EXPLORE MORE ABOUT ME</span>
        </div>
        <div
          className="about-hub__tabs"
          role="tablist"
          aria-label="About sections"
          onKeyDown={handleKeyDown}
        >
          {TABS.map(tab => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`about-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`about-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                className={`about-hub__tab eyebrow${selected ? ' is-active' : ''}`}
                onClick={() => selectTab(tab.id)}
              >
                <span className="about-hub__tab-num">{tab.index}</span>
                <span className="about-hub__tab-label">{tab.label}</span>
                {tab.count && <span className="about-hub__tab-count">{tab.count}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div
        key={activeTab}
        id={`about-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`about-tab-${activeTab}`}
        className="about-hub__panel"
      >
        {activeTab === 'story' && (
          <FounderSpotlight scrollTo={scrollTo} onOpenContact={onOpenContact} />
        )}
        {activeTab === 'domains' && <DomainsGrid />}
        {activeTab === 'principles' && <PrinciplesBento embedded />}
      </div>
    </div>
  );
}
