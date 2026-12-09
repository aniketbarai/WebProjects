import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { projects } from './data/projects';
import { techBadges } from './data/content';
import { useMediaFlags } from './hooks/useMediaFlags';
import { useScrollExperience } from './hooks/useScrollExperience';
import Navbar from './components/Navbar';
import SceneLayer from './components/SceneLayer';
import AvailabilityIntro from './components/AvailabilityIntro';
import ProjectCard from './components/ProjectCard';
import ProjectIndex from './components/ProjectIndex';
import MobileProjectDeck from './components/MobileProjectDeck';
import MobileDock from './components/MobileDock';
import AskAiBar from './components/AskAiBar';
import ShowcaseMarquee from './components/ShowcaseMarquee';
import Odometer from './components/Odometer';
import RollingLabel from './components/RollingButton';
import AboutHub from './components/AboutHub';
import GamingPage from './components/GamingPage';
import RoadmapSection from './components/RoadmapSection';
import BenefitsGrid from './components/BenefitsGrid';
import FaqSection from './components/FaqSection';
import { TechGlyph } from './components/BrandIcons';
import { copyToClipboard } from './utils/clipboard';

const ProjectDetail = lazy(() => import('./components/ProjectDetail'));
const ContactModal = lazy(() => import('./components/ContactModal'));
const CustomCursor = lazy(() => import('./components/CustomCursor'));
const marqueeItems = ['Java', 'JavaScript', 'Python', 'React', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Tailwind', 'OpenCV'];
const skillGroups = [
  { number: '01', title: 'Frontend', skills: ['JavaScript', 'React', 'Next.js', 'Tailwind CSS'] },
  { number: '02', title: 'Backend & data', skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'REST APIs'] },
  { number: '03', title: 'Languages & exploration', skills: ['Java', 'Python', 'OpenCV', 'MediaPipe', 'AI tools'] },
];

function MaskLine({ children, hero = false }) {
  // The trailing space keeps adjacent visual lines readable as one sentence in
  // text extraction and screen readers; CSS collapses it visually.
  return <span className="mask-line"><span className={hero ? 'hero-line-inner' : 'line-inner'}>{children}</span>{' '}</span>;
}

function SectionTop({ number, label, right }) {
  return <div className="section-top eyebrow" data-reveal><span>{number} / {label}</span><span>{right}</span></div>;
}

function Marquee() {
  return (
    <div className="skills-marquee-stack" aria-hidden="true">
      <div className="skills-marquee">
        <div className="marquee-track">
          {[0, 1].map(copy => (
            <div className="marquee-set" key={copy}>
              {marqueeItems.map(item => <span key={item}>{item}<i className="marquee-star">✳</i></span>)}
            </div>
          ))}
        </div>
      </div>
      {/* Opposing tech badge logo strip echoing zeeshanali.org's infinite SVG marquee */}
      <div className="tech-logo-marquee">
        <div className="tech-logo-track">
          {[0, 1].map(copy => (
            <div className="tech-logo-set" key={copy}>
              {techBadges.map(badge => (
                <span key={`${copy}-${badge.id}`} className="tech-badge eyebrow">
                  <TechGlyph id={badge.id} />
                  <span>{badge.name}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getMumbaiClock() {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'IST (UTC+5:30)';
  }
}

export default function App() {
  const [introOpen, setIntroOpen] = useState(true);
  const [introClosing, setIntroClosing] = useState(false);
  const closeIntro = useCallback(() => setIntroOpen(false), []);
  const beginIntroClose = useCallback(() => setIntroClosing(true), []);

  // A restored scroll position must not show a different section through the blur.
  useLayoutEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    if (introOpen) return undefined;
    const frame = requestAnimationFrame(() => document.getElementById('hero-title')?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [introOpen]);

  return (
    <>
      <div className={introOpen ? `site-surface site-surface--preview${introClosing ? ' site-surface--unveiling' : ''}` : 'site-surface site-surface--entered'} inert={introOpen} aria-hidden={introOpen ? 'true' : undefined}>
        <PortfolioSite introOpen={introOpen} />
      </div>
      {introOpen && <AvailabilityIntro onClose={closeIntro} onBeginClose={beginIntroClose} />}
    </>
  );
}

function PortfolioSite({ introOpen }) {
  const flags = useMediaFlags();
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const [active, setActive] = useState('hero');
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [gamingOpen, setGamingOpen] = useState(false);
  const gamingOpener = useRef(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [clock, setClock] = useState(getMumbaiClock);
  const copyTimerRef = useRef(null);
  const dragRef = useRef(null);
  const projectOpener = useRef(null);
  const contactOpener = useRef(null);
  const onSectionChange = useCallback(id => setActive(id), []);
  const openProject = useCallback((project, trigger) => {
    projectOpener.current = trigger || document.activeElement;
    setSelectedProject(project);
  }, []);
  const closeProject = useCallback(() => setSelectedProject(null), []);
  const openContact = useCallback((trigger) => {
    contactOpener.current = trigger || document.activeElement;
    setContactOpen(true);
  }, []);
  const closeContact = useCallback(() => setContactOpen(false), []);
  const { scrollTo, focusCard, dragTo, lenisRef } = useScrollExperience({
    suspended: introOpen,
    reduced: flags.reduced,
    compact: flags.compact,
    isDeckViewport: flags.isDeckViewport,
    lowPower: flags.lowPower,
    onSectionChange,
  });

  useEffect(() => {
    if (introOpen) return undefined;
    const id = window.setInterval(() => setClock(getMumbaiClock()), 1000);
    return () => clearInterval(id);
  }, [introOpen]);

  useEffect(() => () => clearTimeout(copyTimerRef.current), []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#171714' : '#F5F2EB');
    try { localStorage.setItem('portfolio-theme', theme); } catch { /* Storage can be disabled. */ }
  }, [theme]);

  useEffect(() => {
    const locked = introOpen || menuOpen || Boolean(selectedProject) || contactOpen || gamingOpen;
    const oldOverflow = document.body.style.overflow;
    const main = document.getElementById('site-main');
    const footer = document.getElementById('site-footer');
    const surface = document.querySelector('.site-surface');
    if (surface && gamingOpen) surface.inert = true;
    document.body.style.overflow = locked ? 'hidden' : '';
    if (main) main.inert = locked;
    if (footer) footer.inert = locked;
    if (locked) lenisRef.current?.stop();
    else lenisRef.current?.start();
    return () => {
      document.body.style.overflow = oldOverflow;
      if (main) main.inert = false;
      if (footer) footer.inert = false;
      if (surface && gamingOpen) surface.inert = false;
    };
  }, [introOpen, menuOpen, selectedProject, contactOpen, gamingOpen, lenisRef]);

  useEffect(() => {
    if (gamingOpen || !gamingOpener.current) return undefined;
    const opener = gamingOpener.current;
    gamingOpener.current = null;
    const frame = requestAnimationFrame(() => opener?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [gamingOpen]);

  // The opening button becomes inert behind the lazy dialog. Restore focus
  // only after the dialog unmounts and the background has been unlocked.
  useEffect(() => {
    if (selectedProject || !projectOpener.current) return undefined;
    const opener = projectOpener.current;
    projectOpener.current = null;
    const frame = requestAnimationFrame(() => { if (opener?.isConnected) opener.focus({ preventScroll: true }); });
    return () => cancelAnimationFrame(frame);
  }, [selectedProject]);

  useEffect(() => {
    if (contactOpen || !contactOpener.current) return undefined;
    const opener = contactOpener.current;
    contactOpener.current = null;
    const frame = requestAnimationFrame(() => { if (opener?.isConnected) opener.focus({ preventScroll: true }); });
    return () => cancelAnimationFrame(frame);
  }, [contactOpen]);

  function navigate(event, id) {
    event.preventDefault();
    scrollTo(id);
  }

  async function copyEmail() {
    const ok = await copyToClipboard('aniketbarai678@gmail.com');
    if (!ok) return;
    setEmailCopied(true);
    clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setEmailCopied(false), 2200);
  }

  function startDrag(event) {
    if (event.pointerType !== 'mouse') return;
    event.preventDefault();
    dragRef.current = { pointerId: event.pointerId, x: event.clientX, scroll: window.scrollY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveDrag(event) {
    if (dragRef.current?.pointerId === event.pointerId) dragTo(dragRef.current.scroll + dragRef.current.x - event.clientX);
  }
  function stopDrag(event) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = null;
  }

  return (
    <>
      <Navbar active={active} scrollTo={scrollTo} theme={theme} toggleTheme={() => setTheme(current => current === 'light' ? 'dark' : 'light')} menuOpen={menuOpen} setMenuOpen={setMenuOpen} reduced={flags.reduced} onOpenContact={openContact} />
      <SceneLayer reduced={flags.reduced} compact={flags.compact} lowPower={flags.lowPower} active={active} theme={theme} defer={introOpen} obscured={introOpen || menuOpen || Boolean(selectedProject) || contactOpen || gamingOpen} />
      {!introOpen && !flags.reduced && !flags.compact && !flags.lowPower && flags.finePointer && !menuOpen && !selectedProject && !contactOpen && !gamingOpen && (
        <Suspense fallback={null}><CustomCursor enabled /></Suspense>
      )}

      {!introOpen && !menuOpen && !selectedProject && !contactOpen && (
        <button
          ref={gamingOpener}
          type="button"
          className="gaming-tab eyebrow"
          onClick={() => setGamingOpen(true)}
          aria-label="Open the mini games playground"
        >
          <span aria-hidden="true">✳</span> PLAY GAMES <span aria-hidden="true">↗</span>
        </button>
      )}
      {gamingOpen && <GamingPage onClose={() => setGamingOpen(false)} />}

      <main id="site-main">
        {/* 00 / HERO */}
        <section id="hero" className="hero" aria-labelledby="hero-title">
          <div className="hero__top content-width eyebrow">
            <span>{flags.compact ? '00 / INTRO' : '00 / AN INTRODUCTION'}</span>
            <a
              href="#contact"
              onClick={event => navigate(event, 'contact')}
              className="hero-status-pill"
              data-cursor="HIRE"
              data-magnetic
            >
              <span className="availability__dot availability__dot--pulse" aria-hidden="true" />
              <em className="font-serif">{flags.compact ? 'Available for work' : 'Open for internships & freelance'}</em>
              <span className="hero-status-pill__arrow" aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="hero__body content-width">
            <div className="hero__lead">
              <p className="hero__overline eyebrow">ANIKET BARAI <span aria-hidden="true">/</span> MUMBAI, INDIA</p>
              <h1 id="hero-title" className="hero__title font-display" tabIndex={-1}>
                <MaskLine hero>Full-stack</MaskLine>
                <MaskLine hero>developer <em className="font-serif">&amp;</em></MaskLine>
                <MaskLine hero>founder<span className="accent-dot">.</span></MaskLine>
              </h1>
              <div className="hero__summary">
                <div className="hero__profile">
                  <p className="hero__studio"><span className="eyebrow">FOUNDER @</span><strong className="font-display">PrimeCodeStudio<span className="accent-dot">.</span></strong></p>
                  <dl className="hero__profile-list">
                    <div><dt>MERN SPECIALIST</dt><dd>React · MongoDB</dd></div>
                    <div><dt>UPSKILLING</dt><dd>AI/ML · DevOps</dd></div>
                  </dl>
                </div>
                <div className="hero__actions">
                  <a href="#projects" onClick={event => navigate(event, 'projects')} className="button button--primary button--roll" data-magnetic data-cursor="GO">
                    <RollingLabel arrow="↗">VIEW WORK</RollingLabel>
                  </a>
                  <a href="/Asset/Aniket_Barai_CV.pdf" download aria-label="Download Aniket Barai resume PDF" className="button button--text button--roll" data-magnetic data-cursor="GET">
                    <RollingLabel arrow="↘">{flags.compact ? 'RESUME' : 'DOWNLOAD RESUME'}</RollingLabel>
                  </a>
                </div>
              </div>
              <AskAiBar />
            </div>
            <figure className="hero__portrait">
              <div className="hero__portrait-frame">
                <picture>
                  <source srcSet="/Asset/Aniket_latest-sm.webp" media="(max-width: 640px)" type="image/webp" />
                  <source srcSet="/Asset/Aniket_latest.webp" type="image/webp" />
                  <img src="/Asset/Aniket_latest.jpg" alt="Aniket Barai holding an award outdoors" width="1592" height="1592" fetchPriority="high" />
                </picture>
                <span className="hero__portrait-live" aria-hidden="true" />
              </div>
              <figcaption className="eyebrow">
                <span className="hero__caption-desktop">FIG. 01 — THE PERSON BEHIND THE PIXELS</span>
                <span className="hero__caption-desktop">19° 04′ N / 72° 53′ E</span>
                <span className="hero__caption-mobile">
                  <strong className="font-display">Aniket Barai<em className="accent-dot">.</em></strong>
                  <small className="hero__caption-role">Founder @ PrimeCodeStudio</small>
                  <span className="hero__caption-loc">MUMBAI, IN · 19°04′N</span>
                </span>
              </figcaption>
            </figure>
          </div>
          <div className="hero__foot content-width eyebrow">
            <a href="#projects" onClick={event => navigate(event, 'projects')} data-cursor="GO" className="hero__scroll-link">SCROLL TO EXPLORE <span aria-hidden="true">↓</span></a>
            <a href="#roadmap" onClick={event => navigate(event, 'roadmap')} data-cursor="MAP" className="hero__roadmap-link">VIEW ROADMAP <span aria-hidden="true">↗</span></a>
            <span>DESIGN-MINDED. ENGINEERING-DRIVEN.</span>
          </div>
        </section>

        {!introOpen && (
          <>
            {/* Multi-row opposing infinite project showcase reel (zeeshanali.org signature) */}
            <ShowcaseMarquee onSelectProject={openProject} />

            {/* 01 / WORK — pinned horizontal rail on desktop (>=1024px); swipeable deck of cards on mobile/tablet (<1024px). */}
            <section id="projects" className={`work-section${flags.lowPower ? ' work-section--lite' : ''}${flags.isDeckViewport ? ' work-section--deck' : ''}`} aria-labelledby="work-title">
              <div className="projects-pin">
                <div className="work-section__head content-width">
                  <SectionTop number="01" label="SELECTED WORK" right={flags.isDeckViewport ? 'SWIPE DECK · 06 PROJECTS' : 'CLIENT WORK & INDEPENDENT IDEAS'} />
                  <div className="work-section__title-row">
                    <h2 id="work-title" className="section-title font-display" data-reveal-lines><MaskLine>Ideas made <em className="font-serif">real.</em></MaskLine></h2>
                    <p data-reveal>{flags.isDeckViewport ? 'Drag a card left or right to flip through shipped client work and experiments.' : 'From shipped client products to experiments in what comes next. Start with the work.'}</p>
                  </div>
                </div>
                {flags.isDeckViewport ? (
                  <MobileProjectDeck projects={projects} onSelect={openProject} reduced={flags.reduced} />
                ) : (
                  <>
                    <div className="project-viewport">
                      <div className="project-rail">
                        {projects.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} onSelect={openProject} onFocus={focusCard} interactive={flags.finePointer && !flags.reduced && !flags.compact && !flags.lowPower} />)}
                      </div>
                    </div>
                    <div className="work-section__foot content-width eyebrow">
                      <span>0{projects.length} PROJECTS / 02 CLIENT LAUNCHES</span>
                      <div className="work-progress" aria-hidden="true">
                        <span className="work-progress__current">01</span>
                        <span className="work-progress__track"><span className="work-progress__fill" /></span>
                        <span>0{projects.length}</span>
                      </div>
                      <div className="work-drag" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag} onLostPointerCapture={() => { dragRef.current = null; }} data-cursor="DRAG" aria-hidden="true">DRAG TO EXPLORE <span>↔</span></div>
                    </div>
                  </>
                )}
              </div>
              {!flags.isDeckViewport && (
                <ProjectIndex onSelect={openProject} enabled={flags.finePointer && !flags.reduced && !flags.compact && !flags.lowPower} />
              )}
            </section>

            {/* 02 / ABOUT */}
            <section id="about" className="about-section section-space" aria-labelledby="about-title">
              <div className="ghost-word font-display" data-parallax aria-hidden="true">ABOUT</div>
              <div className="content-width section-content">
                <SectionTop number="02" label="ABOUT" right="MORE THAN A JOB TITLE" />
                <div className="about-grid">
                  <div>
                    <h2 id="about-title" className="section-title font-display" data-reveal-lines>
                      <MaskLine>Built on</MaskLine><MaskLine><em className="font-serif">curiosity.</em></MaskLine>
                    </h2>
                    <blockquote className="about-quote font-serif" data-reveal>“Engineer who ships,<br /> not just studies<span className="accent-dot">.</span>”</blockquote>
                  </div>
                  <div className="about-copy" data-reveal>
                    <p>I&apos;m <strong className="about-highlight">Aniket Barai</strong>, a full-stack developer and founder of <strong className="about-highlight">PrimeCodeStudio</strong> in Mumbai. Since February 2026, I&apos;ve taken freelance projects from the first conversation through development, deployment, and handover.</p>
                    <p>Alongside client work, I&apos;m studying Computer Engineering at <strong className="about-highlight">Government Polytechnic Mumbai</strong> and exploring computer vision with <strong className="about-highlight">OpenCV and MediaPipe</strong>, plus new ways to build with AI tools.</p>
                    <div className="about-stats about-stats--quad">
                      <div>
                        <Odometer value="02" label="Two client projects delivered" className="about-stat-num" />
                        <small>CLIENT PROJECTS<br />DELIVERED</small>
                      </div>
                      <div>
                        <Odometer value="93.33%" label="93.33 percent diploma Sem 4" className="about-stat-num" />
                        <small>DIPLOMA<br />SEM 4</small>
                      </div>
                      <div>
                        <Odometer value="06" label="Six featured portfolio builds" className="about-stat-num" />
                        <small>FEATURED<br />BUILDS</small>
                      </div>
                      <div>
                        <Odometer value="500+" label="Over 500 products managed in admin dashboard" className="about-stat-num" />
                        <small>PRODUCTS<br />MANAGED</small>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Unified tabbed About hub: Story & Connect, Build Domains, Engineering Principles */}
                <AboutHub scrollTo={scrollTo} onOpenContact={openContact} />
              </div>
            </section>

            {/* 03 / SKILLS */}
            <section id="skills" className="skills-section section-space" aria-labelledby="skills-title">
              <Marquee />
              <div className="content-width section-content">
                <SectionTop number="03" label="EXPERTISE" right="TOOLS IN SERVICE OF IDEAS" />
                <div className="skills-section__intro">
                  <h2 id="skills-title" className="section-title font-display" data-reveal-lines><MaskLine>Good ideas need</MaskLine><MaskLine><em className="font-serif">good execution.</em></MaskLine></h2>
                  <p data-reveal>I choose the tools that serve the problem, then build the whole thing.</p>
                </div>
                <div className="skills-grid" data-stagger-group>
                  {skillGroups.map(group => (
                    <div className="skill-group" key={group.title} data-stagger-item>
                      <div className="skill-group__heading eyebrow"><span>{group.number}</span><h3>{group.title}</h3></div>
                      <ul>
                        {group.skills.map(skill => (
                          <li key={skill} className="skill-row">
                            <span className="skill-row__name">{skill}</span>
                            <span className="skill-row__arrow" aria-hidden="true">↗</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 03B / HOW I BUILD KINETIC BANNER + ROADMAP */}
            <RoadmapSection />

            {/* 04 / EXPERIENCE */}
            <section id="experience" className="experience-section section-space" aria-labelledby="experience-title">
              <div className="content-width section-content">
                <SectionTop number="04" label="EXPERIENCE" right="REAL WORK, REAL RESPONSIBILITY" />
                <div className="experience-grid">
                  <div className="experience-grid__intro">
                    <h2 id="experience-title" className="section-title font-display" data-reveal-lines><MaskLine>From brief</MaskLine><MaskLine>to <em className="font-serif">browser.</em></MaskLine></h2>
                    <p data-reveal>Not just what I know. What I&apos;ve been trusted to do.</p>
                  </div>
                  <div className="timeline timeline--tracked">
                    <div className="timeline__line" aria-hidden="true"><div className="timeline__line-fill" /></div>
                    <article className="timeline__item" data-reveal>
                      <span className="timeline__date eyebrow">FEB 2026 — PRESENT</span>
                      <div>
                        <h3>Freelance Full-Stack Developer</h3>
                        <p className="timeline__place">Self-employed · PrimeCodeStudio · Mumbai, India</p>
                        <p>Two client projects delivered end to end: requirements, development, deployment, and handover. Building storefronts, dashboards, and content experiences that work outside a demo.</p>
                        <div className="timeline__steps eyebrow">
                          <span className="timeline__step-chip">BRIEF</span><span>→</span>
                          <span className="timeline__step-chip">BUILD</span><span>→</span>
                          <span className="timeline__step-chip">DEPLOY</span><span>→</span>
                          <span className="timeline__step-chip">HANDOVER</span>
                        </div>
                      </div>
                    </article>
                    <article className="timeline__item" data-reveal>
                      <span className="timeline__date eyebrow">THREE SEMESTERS</span>
                      <div>
                        <h3>Class Representative</h3>
                        <p className="timeline__place">Government Polytechnic Mumbai</p>
                        <p>Coordinated academic activities and helped keep communication flowing between students and faculty across three consecutive semesters.</p>
                      </div>
                    </article>
                  </div>
                </div>

                {/* Dual-shadow floating SVG icon benefits grid */}
                <BenefitsGrid />
              </div>
            </section>

            {/* 05 / EDUCATION & ACHIEVEMENTS */}
            <section id="education" className="education-section section-space" aria-labelledby="education-title">
              <div className="content-width section-content">
                <SectionTop number="05" label="FOUNDATIONS" right="LEARNING BY DOING" />
                <h2 id="education-title" className="section-title font-display" data-reveal-lines><MaskLine>Always learning.</MaskLine><MaskLine><em className="font-serif">Always building.</em></MaskLine></h2>
                <div className="education-grid">
                  <div data-reveal>
                    <h3 className="eyebrow education-grid__label">EDUCATION / 01—02</h3>
                    <article className="education-entry">
                      <span className="eyebrow">SEP 2024 — PRESENT</span>
                      <h4>Diploma in Computer Engineering</h4>
                      <p>Government Polytechnic Mumbai</p>
                      <strong><Odometer value="93.33%" label="93.33 percent Sem 4" /> <span>SEM 4</span></strong>
                    </article>
                    <article className="education-entry">
                      <span className="eyebrow">MAR 2024</span>
                      <h4>SSC Board</h4>
                      <p>Guru Nanak High School, Mumbai</p>
                      <strong><Odometer value="90%" label="90 percent SSC score" /> <span>SSC SCORE</span></strong>
                    </article>
                  </div>
                  <div data-reveal>
                    <h3 className="eyebrow education-grid__label">NOTABLE MOMENTS / 01—02</h3>
                    <div className="achievement achievement--interactive">
                      <strong className="font-serif">1<sup>st</sup></strong>
                      <p>
                        Technical quiz winner<br />
                        <span>Government Polytechnic Thane · 2026 · Among 20 teams</span>
                      </p>
                    </div>
                    <div className="achievement achievement--interactive">
                      <strong className="font-serif">15<sup>+</sup></strong>
                      <p>
                        Participated in 15+ Tech Events<br />
                        <span>2024 — Present</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 05B / INTERACTIVE FAQ ACCORDION */}
            <FaqSection scrollTo={scrollTo} onOpenContact={openContact} />

            {/* 06 / CONTACT */}
            <section id="contact" className="contact-section section-space" aria-labelledby="contact-title">
              <div className="ghost-word font-display" data-parallax aria-hidden="true">HELLO</div>
              <div className="content-width section-content">
                <SectionTop number="06" label="CONTACT" right="THE NEXT PROJECT STARTS HERE" />
                <p className="contact-section__overline eyebrow" data-reveal><span className="availability__dot availability__dot--pulse" /> AVAILABLE FOR INTERNSHIPS &amp; FREELANCE</p>
                <h2 id="contact-title" className="contact-title font-display" data-reveal-lines><MaskLine>Have something</MaskLine><MaskLine><em className="font-serif">worth building?</em></MaskLine></h2>
                {/* Kinetic hover-marquee CTA opening interactive Let's Talk composer */}
                <button
                  type="button"
                  className="contact-section__cta contact-section__cta--marquee font-display"
                  onClick={event => openContact(event.currentTarget)}
                  data-magnetic
                  data-cursor="MAIL"
                >
                  <span className="cta-static">
                    <span>LET&apos;S TALK</span>
                    <span className="cta-static__arrow" aria-hidden="true">↗</span>
                  </span>
                  <span className="cta-ribbon" aria-hidden="true">
                    <span className="cta-ribbon__track">
                      <span>LET&apos;S TALK ↗ &nbsp;·&nbsp; START A PROJECT ↗ &nbsp;·&nbsp; HIRE ANIKET ↗ &nbsp;·&nbsp; </span>
                      <span>LET&apos;S TALK ↗ &nbsp;·&nbsp; START A PROJECT ↗ &nbsp;·&nbsp; HIRE ANIKET ↗ &nbsp;·&nbsp; </span>
                    </span>
                  </span>
                </button>
                <div className="contact-grid" data-reveal>
                  <div>
                    <span className="eyebrow">DROP ME A LINE</span>
                    <div className="contact-copy-row">
                      <a href="mailto:aniketbarai678@gmail.com">aniketbarai678@gmail.com</a>
                      <button
                        type="button"
                        className={`contact-copy-btn eyebrow${emailCopied ? ' is-copied' : ''}`}
                        onClick={copyEmail}
                        aria-live="polite"
                        data-cursor={emailCopied ? 'DONE' : 'COPY'}
                      >
                        {emailCopied ? 'COPIED ✓' : 'COPY'}
                      </button>
                    </div>
                    <a href="tel:+917304414905">+91 73044 14905</a>
                    <a href="https://wa.me/917304414905" target="_blank" rel="noopener noreferrer" data-cursor="CHAT">WHATSAPP DIRECT ↗</a>
                  </div>
                  <div>
                    <span className="eyebrow">FIND ME ELSEWHERE</span>
                    <a href="https://www.instagram.com/anikett.barai" target="_blank" rel="noopener noreferrer">INSTAGRAM ↗</a>
                    <a href="https://www.linkedin.com/in/aniketbarai/" target="_blank" rel="noopener noreferrer">LINKEDIN ↗</a>
                    <a href="https://github.com/aniketbarai" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
                    <a href="https://codolio.com/profile/aniketbarai" target="_blank" rel="noopener noreferrer">CODOLIO ↗</a>
                  </div>
                  <div>
                    <span className="eyebrow">BASED IN</span>
                    <p>Mumbai, India<br />Open to new opportunities.</p>
                    <span className="contact-clock eyebrow" aria-label="Current local time in Mumbai">
                      <span className="status-pulse" aria-hidden="true" /> {clock} IST
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {!introOpen && (
        <footer id="site-footer" className="site-footer content-width eyebrow">
          <span>© {new Date().getFullYear()} ANIKET BARAI · PRIMECODESTUDIO. BUILT WITH INTENTION.</span>
          <a href="#hero" onClick={event => navigate(event, 'hero')} className="site-footer__top" data-cursor="TOP">BACK TO TOP ↑</a>
        </footer>
      )}
      {flags.compact && (
        <MobileDock
          active={active}
          scrollTo={scrollTo}
          onOpenContact={openContact}
          hidden={introOpen || menuOpen || Boolean(selectedProject) || contactOpen}
        />
      )}
      {selectedProject && (
        <Suspense fallback={<div className="detail-loading eyebrow" role="status">OPENING {selectedProject.name.toUpperCase()}…</div>}>
          <ProjectDetail key={selectedProject.slug} project={selectedProject} onClose={closeProject} reduced={flags.reduced} />
        </Suspense>
      )}
      {contactOpen && (
        <Suspense fallback={<div className="detail-loading eyebrow" role="status">OPENING CONTACT…</div>}>
          <ContactModal onClose={closeContact} reduced={flags.reduced} />
        </Suspense>
      )}
    </>
  );
}
