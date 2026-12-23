import type { SkillCategory } from '@/data/defaultDb'

export default function Skills({ categories }: { categories: SkillCategory[] }) {
  return (
    <section id="skills" className="section panel" aria-labelledby="skills-title">
      <div className="wrap toolbox">
        <h2 id="skills-title">Toolbox</h2>
        <dl>
          {categories.map(c => (
            <div key={c.title}>
              <dt>{c.title}</dt>
              <dd>
                <ul>
                  {c.skills.map(s => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
