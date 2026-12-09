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
  return (
    <ul className="stack-gallery" aria-label="Technology stack" data-reveal>
      {skills.map(skill => (
        <li key={skill.name} className={`stack-card stack-card--${skill.color}`}>
          <div className="stack-card__art" aria-hidden="true">
            {skill.icon ? (
              <img src={`${import.meta.env.BASE_URL}stack-icons/${skill.icon}.svg`} alt="" loading="lazy" />
            ) : skill.symbol === 'api' ? (
              <span className="stack-card__symbol">{'</>'}</span>
            ) : (
              <span className="stack-card__symbol stack-card__symbol--spark">✳</span>
            )}
          </div>
          <span className="stack-card__name font-display">{skill.name}</span>
        </li>
      ))}
    </ul>
  );
}
