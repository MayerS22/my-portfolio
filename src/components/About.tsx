import Chapter from './stage/Chapter'

const stats = [
  { value: '1+', label: 'Years experience' },
  { value: '9+', label: 'Projects built' },
  { value: '3', label: 'Live products' },
  { value: '100%', label: 'Client satisfaction' },
]

/** The desk: the dots settle into a laptop and a coffee while the bio is read. */
export default function About() {
  return (
    <section id="about" className="relative">
      <Chapter shape="laptop" side="left">
        <h2 className="chapter-title">About me</h2>
        <p className="mt-6 text-lg leading-relaxed sm:text-xl" style={{ color: 'var(--text-primary)' }}>
          I&apos;m a passionate Full-Stack Developer based in Cairo, Egypt who thrives on continuous learning and
          creative problem-solving. I specialize in building complete web applications — from responsive frontend
          interfaces to robust backend systems.
        </p>
        <p className="mt-5 text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Currently building production apps at <strong style={{ color: 'var(--text-primary)' }}>QueenSoft</strong> with
          Next.js &amp; Nest.js, and freelancing for <strong style={{ color: 'var(--text-primary)' }}>SafetyZone</strong>. When I&apos;m not coding, you&apos;ll find me exploring new technologies, contributing to
          open-source, or sharing knowledge with the developer community.
        </p>
        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 pt-6 sm:grid-cols-4" style={{ borderTop: '1px solid var(--border-hair)' }}>
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl" style={{ color: 'var(--text-primary)' }}>{s.value}</dt>
              <dd className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>{s.label}</dd>
            </div>
          ))}
        </dl>
      </Chapter>
    </section>
  )
}
