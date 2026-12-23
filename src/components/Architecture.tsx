import { BLUEPRINTS } from '@/data/architecture'
import CodeBlock from './CodeBlock'
import { PathDrawing, PathDrawingTall } from './RequestPath'
import Unbroken from './Unbroken'

/**
 * Tabs without JavaScript: a radio group picks the panel through :has() in the stylesheet,
 * so the arrow keys work natively and all four systems are in the HTML for search engines.
 */
export default function Architecture() {
  return (
    <section id="architecture" className="section interior" aria-labelledby="architecture-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="architecture-title">How a request gets through</h2>
          <p>
            Four systems, drawn as the walls a request has to pass. It arrives scattered, and every layer removes a way
            to be wrong. Thicker walls take longer.
          </p>
        </div>

        <fieldset className="tabs">
          <legend className="sr-only">Choose a system</legend>
          {BLUEPRINTS.map((b, i) => (
            <label key={b.id}>
              <input type="radio" name="system" value={b.id} defaultChecked={i === 0} />
              <span>{b.tab}</span>
            </label>
          ))}
        </fieldset>

        {BLUEPRINTS.map(b => (
          <article key={b.id} className="system" data-system={b.id} aria-label={b.tab}>
            <div className="path">
              <PathDrawing layers={b.layers} />
              <PathDrawingTall layers={b.layers} />
              <ol className="path-layers">
                {b.layers.map(l => (
                  <li key={l.name}>
                    <strong>{l.name}</strong>
                    <span>{l.detail}</span>
                    <data value={l.latency}>{l.latency === 'CI' ? 'Runs in CI' : l.latency}</data>
                  </li>
                ))}
              </ol>
            </div>

            <div className="system-grid">
              <div>
                <h3>
                  <Unbroken>{b.title}</Unbroken>
                </h3>
                <p>{b.summary}</p>
              </div>
              <dl className="figures">
                {b.metrics.map(m => (
                  <div key={m.label}>
                    <dt>{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="example">
                <h4>Worked example</h4>
                <p className="example-in">{b.example.input}</p>
                <ol>
                  {b.example.steps.map(s => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                <p className="example-out">{b.example.output}</p>
              </div>
              <CodeBlock code={b.code} lang="python" name={b.file} />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
