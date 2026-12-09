import { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';

// Self-hosted Devicon brand marks. REST APIs and AI tools are capabilities,
// rather than individual brands, so they use simple symbols instead.
const skills = [
  { name: 'React', icon: 'react', color: 'blue' },
  { name: 'JavaScript', icon: 'javascript', color: 'yellow' },
  { name: 'Next.js', icon: 'nextjs', color: 'stone' },
  { name: 'Tailwind CSS', icon: 'tailwindcss', color: 'aqua' },
  { name: 'WordPress', icon: 'wordpress', color: 'blue' },
  { name: 'Node.js', icon: 'nodejs', color: 'sage' },
  { name: 'Express', icon: 'express', color: 'peach' },
  { name: 'PHP', icon: 'php', color: 'lavender' },
  { name: 'MongoDB', icon: 'mongodb', color: 'sage' },
  { name: 'MySQL', icon: 'mysql', color: 'blue' },
  { name: 'PostgreSQL', icon: 'postgresql', color: 'blue' },
  { name: 'REST APIs', symbol: 'api', color: 'lavender' },
  { name: 'Java', icon: 'java', color: 'peach' },
  { name: 'Python', icon: 'python', color: 'yellow' },
  { name: 'Postman', icon: 'postman', color: 'peach' },
  { name: 'VS Code', icon: 'vscode', color: 'aqua' },
  { name: 'AI tools', symbol: 'ai', color: 'aqua' },
];

export default function StackGallery() {
  const fieldRef = useRef(null);
  const itemRefs = useRef([]);
  const simulationRef = useRef(null);
  const dragRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const field = fieldRef.current;
    if (!field || reducedMotion) return undefined;
    const { Engine, Bodies, Body, Composite, Sleeping } = Matter;
    let engine;
    let balls = [];
    let frame = 0;
    let previousTime = 0;
    let inView = false;
    let width = 0;
    let height = 0;
    let radius = 0;

    function draw() {
      balls.forEach((ball, index) => {
        const item = itemRefs.current[index];
        if (item) item.style.transform = `translate3d(${ball.position.x - radius}px, ${ball.position.y - radius}px, 0)`;
      });
    }

    function build() {
      const nextWidth = field.clientWidth;
      const nextHeight = field.clientHeight;
      if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height)) return;
      width = nextWidth;
      height = nextHeight;
      radius = Math.min(52, Math.max(34, Math.floor((width - 20) / 7)));
      const diameter = radius * 2;
      field.style.setProperty('--ball-size', `${diameter}px`);
      dragRef.current = null;
      if (engine) Engine.clear(engine);
      engine = Engine.create({ enableSleeping: true });
      engine.gravity.y = 1;
      const wall = 100;
      const boundaries = [
        Bodies.rectangle(width / 2, height + wall / 2, width + wall * 2, wall, { isStatic: true }),
        Bodies.rectangle(-wall / 2, height / 2, wall, height * 3, { isStatic: true }),
        Bodies.rectangle(width + wall / 2, height / 2, wall, height * 3, { isStatic: true }),
        Bodies.rectangle(width / 2, -wall / 2, width + wall * 2, wall, { isStatic: true }),
      ];
      const columns = Math.max(1, Math.floor((width - 4) / (diameter + 4)));
      const spacing = width / columns;
      balls = skills.map((skill, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = Math.min(width - radius - 2, Math.max(radius + 2, spacing * (column + 0.5)));
        const y = radius + 4 + row * (diameter + 4);
        return Bodies.circle(x, y, radius, {
          restitution: 0.38, friction: 0.2, frictionAir: 0.012, sleepThreshold: 90,
        });
      });
      Composite.add(engine.world, [...boundaries, ...balls]);
      simulationRef.current = { balls, Body, Sleeping, getBounds: () => ({ width, height, radius }) };
      field.classList.add('is-physics');
      draw();
    }

    function tick(time) {
      frame = 0;
      if (!inView || document.hidden) { previousTime = 0; return; }
      const delta = previousTime ? Math.min(time - previousTime, 1000 / 30) : 1000 / 60;
      previousTime = time;
      if (engine) { Engine.update(engine, delta); draw(); }
      frame = requestAnimationFrame(tick);
    }
    function syncAnimation() {
      if (inView && !document.hidden && !frame) frame = requestAnimationFrame(tick);
      else if ((!inView || document.hidden) && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
      }
    }

    build();
    const resizeObserver = new ResizeObserver(build);
    resizeObserver.observe(field);
    const observer = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncAnimation();
    }, { threshold: 0.05 });
    observer.observe(field);
    document.addEventListener('visibilitychange', syncAnimation);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', syncAnimation);
      if (engine) Engine.clear(engine);
      simulationRef.current = null;
      dragRef.current = null;
      field.classList.remove('is-physics');
      field.style.removeProperty('--ball-size');
      itemRefs.current.forEach(item => item?.style.removeProperty('transform'));
    };
  }, [reducedMotion]);

  function pointerDown(event, index) {
    const sim = simulationRef.current;
    if (!sim || dragRef.current || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const ball = sim.balls[index];
    sim.Sleeping.set(ball, false);
    sim.Body.setStatic(ball, true);
    dragRef.current = { index, pointerId: event.pointerId, x: event.clientX, y: event.clientY, vx: 0, vy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event) {
    const sim = simulationRef.current;
    const drag = dragRef.current;
    if (!sim || !drag || drag.pointerId !== event.pointerId) return;
    const bounds = fieldRef.current.getBoundingClientRect();
    const { width, height, radius } = sim.getBounds();
    const ball = sim.balls[drag.index];
    const x = Math.max(radius, Math.min(width - radius, event.clientX - bounds.left));
    const y = Math.max(radius, Math.min(height - radius, event.clientY - bounds.top));
    drag.vx = Math.max(-15, Math.min(15, event.clientX - drag.x));
    drag.vy = Math.max(-15, Math.min(15, event.clientY - drag.y));
    drag.x = event.clientX;
    drag.y = event.clientY;
    sim.Body.setPosition(ball, { x, y });
  }

  function pointerUp(event) {
    const sim = simulationRef.current;
    const drag = dragRef.current;
    if (!sim || !drag || drag.pointerId !== event.pointerId) return;
    const ball = sim.balls[drag.index];
    sim.Body.setStatic(ball, false);
    sim.Body.setVelocity(ball, event.type !== 'pointerup' ? { x: 0, y: 0 } : { x: drag.vx, y: drag.vy });
    dragRef.current = null;
  }

  function nudge(event, index) {
    const directions = { ArrowLeft: [-5, -2], ArrowRight: [5, -2], ArrowUp: [0, -8], ArrowDown: [0, 5] };
    const direction = directions[event.key];
    const sim = simulationRef.current;
    if (!direction || !sim) return;
    event.preventDefault();
    const ball = sim.balls[index];
    sim.Sleeping.set(ball, false);
    sim.Body.setVelocity(ball, { x: direction[0], y: direction[1] });
  }

  return (
    <div className="stack-basket" data-reveal>
      <div className="stack-basket__heading eyebrow">
        <span>THE TOOLBOX / {skills.length} SKILLS</span>
        <span>{reducedMotion ? 'MY STACK' : 'DRAG OR USE ARROW KEYS ↗'}</span>
      </div>
      <ul ref={fieldRef} className="stack-gallery" aria-label="Technology stack">
        {skills.map((skill, index) => (
          <li key={skill.name} ref={node => { itemRefs.current[index] = node; }} className={`stack-card stack-card--${skill.color}`}>
            <button type="button" className="stack-card__art" disabled={reducedMotion} aria-label={reducedMotion ? skill.name : `${skill.name}, drag or use arrow keys to move`} data-lenis-prevent
              onPointerDown={event => pointerDown(event, index)} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onLostPointerCapture={pointerUp} onKeyDown={event => nudge(event, index)}>
              {skill.icon ? (
                <img src={`${import.meta.env.BASE_URL}stack-icons/${skill.icon}.svg`} alt="" draggable="false" loading="lazy" />
              ) : skill.symbol === 'api' ? (
                <span className="stack-card__symbol" aria-hidden="true">{'</>'}</span>
              ) : (
                <span className="stack-card__symbol stack-card__symbol--spark" aria-hidden="true">✳</span>
              )}
              <span className="stack-card__name font-display">{skill.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
