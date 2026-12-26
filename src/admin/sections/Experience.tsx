'use client'
import { PAINTS, paintsOf, timeline } from '@/lib/career'
import { useDrafts } from '../drafts'
import { Editor, formName } from '../Editor'
import { Area, Lines, Period, Swatches, Tags, Text, Title } from '../fields'
import { plural } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { editHref } from '../kinds'
import { To } from '../navigation'
import { useAdmin } from '../store'
import type { Lists } from '../types'

const EMPTY = {
  role: '',
  company: '',
  companyUrl: '',
  period: `${new Date().getFullYear()} – Present`,
  type: '',
  location: '',
  description: '',
  highlights: [],
  stack: [],
  color: '',
  updatedAt: '',
} as unknown as Lists['experiences']

const NEW = -1

export default function Experience({ id }: { id?: string }) {
  return id ? <RoleEditor key={formName('experiences', id)} id={id} /> : <RoleList />
}

function RoleList() {
  const { state, remove } = useAdmin()
  const drafts = useDrafts()
  const { roles, years, yearWidth } = timeline(state.content.experiences)
  return (
    <>
      <Head title="Experience" note={`${plural(roles.length, 'role')}. The site sorts them by date, with current ones first and lit.`}>
        <To className="button" href="/admin/experience/new">
          <Icon name="plus" /> New role
        </To>
      </Head>

      {roles.length ? (
        <div className="years" style={{ '--year': yearWidth } as React.CSSProperties}>
          <div className="years-axis" aria-hidden="true">
            {years.map(({ year, left }) => (
              <span key={year} style={{ left }}>
                {year}
              </span>
            ))}
          </div>
          <ol className="rows">
            {roles.map(({ role, current, paint, slot }) => (
              <li key={role.id} className="row" data-paint={paint}>
                <div className="row-main">
                  <h2>
                    <To href={editHref('experiences', role)}>{role.role}</To>
                  </h2>
                  <p>
                    {role.company}, {role.period}
                    {drafts.includes(`experiences/${role.id}`) && <em>Changes not saved yet</em>}
                  </p>
                </div>
                <div className="years-track" aria-hidden="true">
                  <span className={current ? 'pane pane-lit' : 'pane'} style={slot} />
                </div>
                <div className="row-tools">
                  <button type="button" className="tool" aria-label={`Delete “${role.role}” at ${role.company}`} onClick={() => remove('experiences', role)}>
                    <Icon name="trash" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p className="nothing">No roles yet. Without any, the site leaves the whole section out.</p>
      )}
    </>
  )
}

function RoleEditor({ id }: { id: string }) {
  const { experiences } = useAdmin().state.content
  return (
    <Editor
      kind="experiences"
      id={id}
      empty={EMPTY}
      back={{ href: '/admin/experience', label: 'Experience' }}
      check={e => ({
        role: e.role.trim() ? '' : 'Name the role.',
        company: e.company.trim() ? '' : 'Name the company.',
      })}
    >
      {({ draft, bind }) => (
        <div className="form-split">
          <div className="form-main">
            <Title {...bind('role')} label="Role" large autoFocus={id === 'new'} />
            <Area {...bind('description')} label="Summary" rows={4} optional />
            <Lines
              {...bind('highlights')}
              label="What you did"
              hint="Start with a few words and a colon, and the site makes them bold. For example: “Faster search: …”"
              add="Add a point"
              optional
            />
          </div>
          <div className="form-side">
            <Text {...bind('company')} label="Company" />
            <Text {...bind('companyUrl')} label="Company’s website" type="url" inputMode="url" placeholder="https://" optional />
            <Period {...bind('period')} label="When" />
            <Swatches
              {...bind('color')}
              // Shows the one that the site would take.
              value={draft.color || paintsOf(draft.id ? experiences : [...experiences, { id: NEW }]).get(draft.id ?? NEW)!}
              label="Color"
              choices={PAINTS}
            />
            <Text {...bind('location')} label="Where" placeholder="Dhaka, BD · Hybrid" optional />
            <Text
              {...bind('type')}
              label="Kind of work"
              choices={['Full-time', 'Part-time', 'Freelance', 'Contract', 'Founder', 'Internship']}
              hint="Only shown when “Where” is empty."
              optional
            />
            <Tags {...bind('stack')} label="Tools" optional />
          </div>
        </div>
      )}
    </Editor>
  )
}
