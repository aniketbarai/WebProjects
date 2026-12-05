import { useMemo, useState } from 'react';
import { faqCategories, faqItems } from '../data/content';

// Smooth spring-animated FAQ accordion with italic serif questions (inspired by zeeshanali.org's FAQ).
export default function FaqSection({ scrollTo, onOpenContact }) {
  const [category, setCategory] = useState('All');
  const [openId, setOpenId] = useState(faqItems[0].id);

  const visibleItems = useMemo(
    () => (category === 'All' ? faqItems : faqItems.filter(item => item.category === category)),
    [category],
  );

  function scheduleRefresh() {
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('portfolio:refresh-scroll'));
    }, 380);
  }

  function handleCategory(next) {
    setCategory(next);
    const list = next === 'All' ? faqItems : faqItems.filter(item => item.category === next);
    if (!list.some(item => item.id === openId)) {
      setOpenId(list[0]?.id ?? null);
    }
    scheduleRefresh();
  }

  function toggleItem(id) {
    setOpenId(current => (current === id ? null : id));
    scheduleRefresh();
  }

  return (
    <section id="faq" className="faq-section section-space" aria-labelledby="faq-title">
      <div className="content-width section-content">
        <div className="section-top eyebrow" data-reveal>
          <span>05B / FAQ</span>
          <span>FREQUENTLY ASKED QUESTIONS</span>
        </div>

        <div className="faq-layout">
          <div className="faq-intro" data-reveal>
            <h2 id="faq-title" className="section-title font-display" data-reveal-lines>
              <span className="mask-line"><span className="line-inner">Common</span>{' '}</span>
              <span className="mask-line"><span className="line-inner"><em className="font-serif">questions.</em></span>{' '}</span>
            </h2>
            <p className="faq-intro__copy">
              Quick answers about hiring, internships, freelance workflow, and the tools behind the work.
            </p>

            <div className="faq-filters" role="tablist" aria-label="Filter questions by topic">
              {faqCategories.map(cat => {
                const active = cat === category;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`faq-filter eyebrow${active ? ' is-active' : ''}`}
                    onClick={() => handleCategory(cat)}
                    data-cursor="FILTER"
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="faq-prompt">
              <span className="eyebrow">HAVE MORE QUESTIONS?</span>
              <button
                type="button"
                onClick={event => {
                  if (onOpenContact) onOpenContact(event.currentTarget);
                  else scrollTo('contact');
                }}
                className="faq-prompt__link font-display"
                data-cursor="MAIL"
              >
                Ask me directly <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>

          <div className="faq-list" data-reveal>
            {visibleItems.map((item, idx) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const buttonId = `faq-btn-${item.id}`;
              return (
                <article key={item.id} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                  <h3 className="faq-item__heading">
                    <button
                      id={buttonId}
                      type="button"
                      className="faq-item__trigger"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      data-cursor={isOpen ? 'CLOSE' : 'READ'}
                    >
                      <span className="faq-item__num eyebrow">0{idx + 1}</span>
                      <span className="faq-item__question font-serif">
                        <em>{item.question}</em>
                      </span>
                      <span className="faq-item__icon" aria-hidden="true">
                        <span />
                        <span />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="faq-item__body"
                  >
                    <div className="faq-item__inner">
                      <span className="faq-item__cat eyebrow">{item.category}</span>
                      <p>{item.answer}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
