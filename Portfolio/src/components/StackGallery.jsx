// Brand marks are self-hosted from Devicon and Simple Icons. REST APIs and AI
// tools are capabilities rather than individual brands, so they use symbols.
const skills = [
  { name: 'React', category: 'Frontend', icon: 'react', color: 'blue', size: 'tall' },
  { name: 'JavaScript', category: 'Frontend', icon: 'javascript', color: 'yellow' },
  { name: 'Next.js', category: 'Frontend', icon: 'nextjs', color: 'stone', size: 'short' },
  { name: 'Tailwind CSS', category: 'Frontend', icon: 'tailwindcss', color: 'aqua' },
  { name: 'Node.js', category: 'Backend & data', icon: 'nodejs', color: 'sage', size: 'tall' },
  { name: 'Express', category: 'Backend & data', icon: 'express', color: 'peach', size: 'short' },
  { name: 'MongoDB', category: 'Backend & data', icon: 'mongodb', color: 'sage' },
  { name: 'PostgreSQL', category: 'Backend & data', icon: 'postgresql', color: 'blue', size: 'tall' },
  { name: 'REST APIs', category: 'Backend & data', symbol: 'api', color: 'lavender', size: 'short' },
  { name: 'Java', category: 'Languages & exploration', icon: 'java', color: 'peach' },
  { name: 'Python', category: 'Languages & exploration', icon: 'python', color: 'yellow', size: 'tall' },
  { name: 'OpenCV', category: 'Languages & exploration', icon: 'opencv', color: 'stone' },
  { name: 'MediaPipe', category: 'Languages & exploration', icon: 'mediapipe', color: 'lavender', size: 'short' },
  { name: 'AI tools', category: 'Languages & exploration', symbol: 'ai', color: 'aqua' },
];

export default function StackGallery() {
  return (
    <ul className="stack-gallery" aria-label="Technology stack" data-reveal>
      {skills.map(skill => (
        <li key={skill.name} className={`stack-card stack-card--${skill.color} ${skill.size ? `stack-card--${skill.size}` : ''}`}>
          <div className="stack-card__art" aria-hidden="true">
            {skill.icon ? (
              <img src={`${import.meta.env.BASE_URL}stack-icons/${skill.icon}.svg`} alt="" loading="lazy" />
            ) : skill.symbol === 'api' ? (
              <span className="stack-card__symbol">{'</>'}</span>
            ) : (
              <span className="stack-card__symbol stack-card__symbol--spark">✳</span>
            )}
          </div>
          <div className="stack-card__label">
            <span className="stack-card__category eyebrow">{skill.category}</span>
            <h3 className="font-display">{skill.name}</h3>
          </div>
        </li>
      ))}
    </ul>
  );
}
