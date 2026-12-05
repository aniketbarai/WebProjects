import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { copyToClipboard } from '../utils/clipboard';

const EMAIL = 'aniketbarai678@gmail.com';
const PHONE_RAW = '917304414905';
const PHONE_DISPLAY = '+91 73044 14905';
const TOPICS = ['Internship', 'Freelance Project', 'Full-Stack Build', 'Collaboration', 'Quick Hello'];

// Interactive "Let's Talk" drawer so clicking the primary CTA always gives an
// immediate, working experience even without a configured desktop mail client.
export default function ContactModal({ onClose, reduced }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const closing = useRef(false);
  const closeTimer = useRef(null);
  const toastTimer = useRef(null);

  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState(TOPICS[1]);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copiedState, setCopiedState] = useState('');

  function requestClose() {
    if (closing.current) return;
    closing.current = true;
    setOpen(false);
    closeTimer.current = window.setTimeout(onClose, reduced ? 0 : 420);
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => setOpen(true));
    closeRef.current?.focus();
    const handleKey = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = [
        ...dialogRef.current.querySelectorAll('a[href], button:not([disabled]), input, textarea'),
      ];
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) {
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
      clearTimeout(closeTimer.current);
      clearTimeout(toastTimer.current);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  function buildSubject() {
    const cleanName = name.trim();
    return cleanName ? `${topic} inquiry from ${cleanName}` : `${topic} inquiry via portfolio`;
  }

  function buildBody() {
    const lines = [];
    lines.push('Hi Aniket,');
    lines.push('');
    lines.push(
      message.trim() ||
        `I visited your portfolio and would love to discuss a ${topic.toLowerCase()} opportunity.`,
    );
    if (name.trim() || senderEmail.trim()) {
      lines.push('');
      lines.push('—');
      if (name.trim()) lines.push(name.trim());
      if (senderEmail.trim()) lines.push(senderEmail.trim());
    }
    return lines.join('\n');
  }

  function flashCopy(label) {
    setCopiedState(label);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setCopiedState(''), 2400);
  }

  async function handleCopyEmail() {
    const ok = await copyToClipboard(EMAIL);
    flashCopy(ok ? 'email' : '');
  }

  async function handleCopyDraft() {
    const draft = `To: ${EMAIL}\nSubject: ${buildSubject()}\n\n${buildBody()}`;
    const ok = await copyToClipboard(draft);
    flashCopy(ok ? 'draft' : '');
  }

  const subjectEnc = encodeURIComponent(buildSubject());
  const bodyEnc = encodeURIComponent(buildBody());
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${subjectEnc}&body=${bodyEnc}`;
  const mailtoUrl = `mailto:${EMAIL}?subject=${subjectEnc}&body=${bodyEnc}`;
  const whatsappUrl = `https://wa.me/${PHONE_RAW}?text=${encodeURIComponent(`${buildSubject()}\n\n${buildBody()}`)}`;

  return createPortal(
    <motion.div
      className="contact-modal-backdrop"
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
      initial={{ opacity: 0 }}
      animate={{ opacity: open ? 1 : 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.32 }}
      onClick={event => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <motion.section
        ref={dialogRef}
        className="contact-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        initial={reduced ? false : { opacity: 0, y: 36, scale: 0.97 }}
        animate={open ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.98 }}
        transition={reduced ? { duration: 0 } : { duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      >
        <header className="contact-modal__top">
          <span className="eyebrow">
            <span className="availability__dot availability__dot--pulse" aria-hidden="true" />{' '}
            START A CONVERSATION
          </span>
          <button
            ref={closeRef}
            type="button"
            className="contact-modal__close eyebrow"
            onClick={requestClose}
            aria-label="Close contact dialog"
          >
            CLOSE ×
          </button>
        </header>

        <div className="contact-modal__body">
          <h2 id="contact-modal-title" className="contact-modal__title font-display">
            Let&apos;s build something <em className="font-serif">real.</em>
          </h2>
          <p className="contact-modal__sub">
            Draft a quick note below and send it through Gmail, WhatsApp, or your mail app — or
            copy my email in one click.
          </p>

          <div className="contact-modal__topics" role="group" aria-label="Conversation topic">
            {TOPICS.map(item => (
              <button
                key={item}
                type="button"
                className={`contact-topic eyebrow${topic === item ? ' is-active' : ''}`}
                aria-pressed={topic === item}
                onClick={() => setTopic(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <form
            className="contact-modal__form"
            onSubmit={event => {
              event.preventDefault();
              window.open(gmailUrl, '_blank', 'noopener,noreferrer');
            }}
          >
            <div className="contact-modal__row">
              <label className="contact-field">
                <span className="eyebrow">YOUR NAME</span>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Alex Sharma"
                  autoComplete="name"
                />
              </label>
              <label className="contact-field">
                <span className="eyebrow">YOUR EMAIL</span>
                <input
                  type="email"
                  value={senderEmail}
                  onChange={e => setSenderEmail(e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                />
              </label>
            </div>
            <label className="contact-field">
              <span className="eyebrow">MESSAGE / BRIEF</span>
              <textarea
                rows={4}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Tell me about the role, project scope, timeline, or idea..."
              />
            </label>

            <div className="contact-modal__actions">
              <a
                href={gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-action contact-action--primary eyebrow"
              >
                <span>SEND VIA GMAIL</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-action contact-action--whatsapp eyebrow"
              >
                <span>WHATSAPP</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a href={mailtoUrl} className="contact-action eyebrow">
                <span>MAIL APP</span>
                <span aria-hidden="true">↗</span>
              </a>
              <button
                type="button"
                onClick={handleCopyDraft}
                className={`contact-action eyebrow${copiedState === 'draft' ? ' is-copied' : ''}`}
                aria-live="polite"
              >
                <span>{copiedState === 'draft' ? 'DRAFT COPIED ✓' : 'COPY MESSAGE'}</span>
              </button>
            </div>
          </form>

          <div className="contact-modal__direct">
            <div>
              <span className="eyebrow">DIRECT EMAIL</span>
              <div className="contact-modal__direct-row">
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`contact-modal__mini eyebrow${copiedState === 'email' ? ' is-copied' : ''}`}
                  aria-live="polite"
                >
                  {copiedState === 'email' ? 'COPIED ✓' : 'COPY'}
                </button>
              </div>
            </div>
            <div>
              <span className="eyebrow">PHONE / MUMBAI</span>
              <a href={`tel:+${PHONE_RAW}`}>{PHONE_DISPLAY}</a>
            </div>
          </div>
        </div>
      </motion.section>
    </motion.div>,
    document.body,
  );
}
