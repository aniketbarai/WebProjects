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
    const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
    let engine;
    let balls = [];
    let frame = 0;
    let previousTime = 0;
    let accumulator = 0;
    let inView = false;
    let hasStarted = false;
    let width = 0;
    let height = 0;
    let radius = 0;
    let previousPositions = [];
    let renderedPositions = [];
    let quietSteps = 0;

    function draw(alpha = 1) {
      balls.forEach((ball, index) => {
        const item = itemRefs.current[index];
        if (!item) return;
        const previous = previousPositions[index];
        const x = previous.x + (ball.position.x - previous.x) * alpha - radius;
        const y = previous.y + (ball.position.y - previous.y) * alpha - radius;
        const last = renderedPositions[index];
        // Sleeping and nearly stationary balls do not need DOM writes.
        if (last && Math.abs(x - last.x) < 0.05 && Math.abs(y - last.y) < 0.05) return;
        item.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        renderedPositions[index] = { x, y };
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
      engine = Engine.create({ enableSleeping: true, positionIterations: 6, velocityIterations: 4 });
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
          restitution: 0.55, friction: 0.18, frictionStatic: 0.35, frictionAir: 0.004, sleepThreshold: 75,
        }, 16);
      });
      Composite.add(engine.world, [...boundaries, ...balls]);
      previousPositions = balls.map(ball => ({ ...ball.position }));
      renderedPositions = [];
      quietSteps = 0;
      // A small sideways drift breaks the perfectly aligned grid and lets the
      // balls tumble into a natural pile instead of falling in rigid columns.
      balls.forEach((ball, index) => Body.setVelocity(ball, { x: Math.sin(index * 2.4) * 1.1, y: 0 }));
      simulationRef.current = {
        balls, Body, Sleeping, Composite, Constraint, world: engine.world,
        wake: () => { quietSteps = 0; syncAnimation(); },
        reset: () => {
          width = 0;
          height = 0;
          previousTime = 0;
          accumulator = 0;
          build();
          hasStarted = true;
          syncAnimation();
        },
      };
      field.classList.add('is-physics');
      draw();
      syncAnimation();
    }

    function tick(time) {
      frame = 0;
      if (!inView || !hasStarted || document.hidden || !engine) {
        previousTime = 0;
        accumulator = 0;
        field.classList.remove('is-moving');
        return;
      }
      // Simulate at a stable 60 Hz and interpolate between steps, so a 120 Hz
      // display doesn't see every other frame freeze.
      const step = 1000 / 60;
      accumulator += previousTime ? Math.min(time - previousTime, 50) : step;
      previousTime = time;
      while (accumulator >= step) {
        balls.forEach((ball, index) => {
          previousPositions[index].x = ball.position.x;
          previousPositions[index].y = ball.position.y;
        });
        Engine.update(engine, step);
        accumulator -= step;
        const quiet = !dragRef.current && balls.every(ball => ball.isSleeping || (ball.speed < 0.14 && ball.angularSpeed < 0.015));
        quietSteps = quiet ? quietSteps + 1 : 0;
        // A resting pile can jitter just enough to prevent Matter's own sleep.
        if (quietSteps >= 90) balls.forEach(ball => Sleeping.set(ball, true));
      }
      if (!dragRef.current && balls.every(ball => ball.isSleeping)) {
        draw(1);
        field.classList.remove('is-moving');
        previousTime = 0;
        accumulator = 0;
        return;
      }
      draw(accumulator / step);
      frame = requestAnimationFrame(tick);
    }
    function syncAnimation() {
      if (inView && hasStarted && !document.hidden && engine && !frame) {
        field.classList.add('is-moving');
        frame = requestAnimationFrame(tick);
      } else if ((!inView || !hasStarted || document.hidden) && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
        accumulator = 0;
        field.classList.remove('is-moving');
      }
    }

    build();
    const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(build) : null;
    resizeObserver?.observe(field);
    if (!resizeObserver) window.addEventListener('resize', build);
    const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
      const entry = entries[0];
      inView = entry.isIntersecting;
      // Wait until a meaningful part of the basket is on screen before the
      // first drop, rather than letting it finish while the user scrolls in.
      const visibleHeight = entry.intersectionRect.height;
      if (visibleHeight >= Math.min(height * 0.35, window.innerHeight * 0.4)) hasStarted = true;
      syncAnimation();
    }, { threshold: [0, 0.05, 0.1, 0.2, 0.35, 0.5] }) : null;
    if (observer) observer.observe(field);
    else { inView = true; hasStarted = true; syncAnimation(); }
    document.addEventListener('visibilitychange', syncAnimation);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      resizeObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener('resize', build);
      document.removeEventListener('visibilitychange', syncAnimation);
      if (engine) Engine.clear(engine);
      simulationRef.current = null;
      dragRef.current = null;
      field.classList.remove('is-physics', 'is-moving');
      field.style.removeProperty('--ball-size');
      itemRefs.current.forEach(item => item?.style.removeProperty('transform'));
    };
  }, [reducedMotion]);

  function fieldPoint(event) {
    const field = fieldRef.current;
    const rect = field.getBoundingClientRect();
    return { x: event.clientX - rect.left - field.clientLeft, y: event.clientY - rect.top - field.clientTop };
  }

  function pointerDown(event, index) {
    const sim = simulationRef.current;
    if (!sim || dragRef.current || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const ball = sim.balls[index];
    const point = fieldPoint(event);
    const dx = point.x - ball.position.x;
    const dy = point.y - ball.position.y;
    sim.Sleeping.set(ball, false);
    // A spring keeps the ball dynamic while dragging, so it can push and be
    // pushed by its neighbours instead of teleporting through them.
    const constraint = sim.Constraint.create({
      pointA: point,
      bodyB: ball,
      pointB: { x: dx, y: dy },
      stiffness: 0.16,
      damping: 0.18,
      length: 0,
    });
    sim.Composite.add(sim.world, constraint);
    sim.wake();
    dragRef.current = { pointerId: event.pointerId, constraint };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const point = fieldPoint(event);
    drag.constraint.pointA.x = point.x;
    drag.constraint.pointA.y = point.y;
  }

  function pointerUp(event) {
    const sim = simulationRef.current;
    const drag = dragRef.current;
    if (!sim || !drag || drag.pointerId !== event.pointerId) return;
    sim.Composite.remove(sim.world, drag.constraint);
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
    sim.wake();
  }

  return (
    <div className="stack-basket" data-reveal>
      <div className="stack-basket__heading eyebrow">
        <span>THE TOOLBOX / {skills.length} SKILLS</span>
        {!reducedMotion && <div className="stack-basket__controls"><span>DRAG OR USE ARROW KEYS</span><button type="button" className="stack-basket__reset" onClick={() => simulationRef.current?.reset()}>DROP AGAIN ↻</button></div>}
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
