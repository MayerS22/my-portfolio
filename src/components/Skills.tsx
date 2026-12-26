import Chapter from './stage/Chapter'
import type { ShapeName } from './stage/shapes'

const skillCategories: { title: string; shape: ShapeName; side: 'left' | 'right'; skills: string[] }[] = [
  { title: 'Frontend', shape: 'browser', side: 'right', skills: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Redux'] },
  { title: 'Backend', shape: 'servers', side: 'left', skills: ['Node.js', 'Nest.js', 'Express.js', 'Python', 'REST APIs', 'GraphQL', 'Socket.io', 'Firebase'] },
  { title: 'Data, Cloud & AI', shape: 'database', side: 'right', skills: ['PostgreSQL', 'MongoDB', 'Redis', 'Google Cloud', 'Docker', 'OpenAI API', 'Gemini API', 'CI/CD'] },
]

/** Three scenes, one per layer of the stack: a browser, a server rack, a database with its network. */
export default function Skills() {
  return (
    <section id="skills" className="relative" aria-labelledby="skills-title">
      <h2 id="skills-title" className="sr-only">My skills</h2>
      {skillCategories.map((category) => (
        <Chapter key={category.title} shape={category.shape} side={category.side}>
          <p className="mb-4 text-base" style={{ color: 'var(--text-muted)' }}>What I work with</p>
          <h3 className="chapter-title">{category.title}</h3>
          <ul className="mt-8 grid grid-cols-2 gap-x-8">
            {category.skills.map((skill) => (
              <li
                key={skill}
                className="py-3 text-lg font-medium sm:text-2xl"
                style={{ color: 'var(--text-primary)', borderTop: '1px solid var(--border-hair)' }}
              >
                {skill}
              </li>
            ))}
          </ul>
        </Chapter>
      ))}
    </section>
  )
}
