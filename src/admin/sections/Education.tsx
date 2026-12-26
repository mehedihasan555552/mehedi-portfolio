'use client'
import { useDrafts } from '../drafts'
import { Editor, formName } from '../Editor'
import { Period, Text, Title } from '../fields'
import { plural } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { editHref, keyOf, titleOf } from '../kinds'
import { To } from '../navigation'
import Sortable from '../Sortable'
import { useAdmin } from '../store'
import type { Lists } from '../types'

const BACK = { href: '/admin/education', label: 'Education' }
const THIS_YEAR = new Date().getFullYear()

const DEGREE = {
  degree: '',
  field: '',
  institution: '',
  location: '',
  period: `${THIS_YEAR - 4} – ${THIS_YEAR}`,
  highlight: '',
  desc: '',
  tone: '',
  updatedAt: '',
} as unknown as Lists['education']

const CERTIFICATE = { name: '', issuer: '', year: String(THIS_YEAR), updatedAt: '' } as Lists['certifications']

export default function Education() {
  const { state } = useAdmin()
  const { education, certifications } = state.content
  return (
    <>
      <Head title="Education" note={`${plural(education.length, 'degree')} and ${plural(certifications.length, 'certificate')}.`}>
        <To className="button" href="/admin/degrees/new">
          <Icon name="plus" /> New degree
        </To>
        <To className="button button-quiet" href="/admin/certificates/new">
          New certificate
        </To>
      </Head>
      <h2 className="rows-title">Degrees</h2>
      <Rows kind="education" note={d => [d.institution, d.period].filter(Boolean).join(', ')} none="No degrees yet." />
      <h2 className="rows-title">Certificates</h2>
      <Rows kind="certifications" note={c => [c.issuer, c.year].filter(Boolean).join(', ')} none="No certificates yet." />
    </>
  )
}

interface RowsProps<K extends 'education' | 'certifications'> {
  kind: K
  note: (item: Lists[K]) => string
  none: string
}

function Rows<K extends 'education' | 'certifications'>({ kind, note, none }: RowsProps<K>) {
  const { state, remove, reorder } = useAdmin()
  const drafts = useDrafts()
  const items = state.content[kind] as Lists[K][]
  if (!items.length) return <p className="nothing">{none}</p>
  return (
    <Sortable className="rows" rowClass="row" items={items} keyOf={keyOf} nameOf={titleOf} onChange={list => reorder(kind, list)}>
      {(item, handle) => (
        <>
          {handle}
          <div className="row-main">
            <h3>
              <To href={editHref(kind, item)}>{titleOf(item)}</To>
            </h3>
            <p>
              {note(item)}
              {drafts.includes(`${kind}/${keyOf(item)}`) && <em>Changes not saved yet</em>}
            </p>
          </div>
          <div className="row-tools">
            <button type="button" className="tool" aria-label={`Delete “${titleOf(item)}”`} onClick={() => remove(kind, item)}>
              <Icon name="trash" />
            </button>
          </div>
        </>
      )}
    </Sortable>
  )
}

export function Degree({ id = 'new' }: { id?: string }) {
  return (
    <Editor
      key={formName('education', id)}
      kind="education"
      id={id}
      empty={DEGREE}
      back={BACK}
      check={d => ({
        degree: d.degree.trim() ? '' : 'Name the degree.',
        institution: d.institution.trim() ? '' : 'Name the school or university.',
      })}
    >
      {({ bind }) => (
        <div className="form-main">
          <Title {...bind('degree')} label="Degree" large autoFocus={id === 'new'} />
          <Text {...bind('field')} label="Subject" optional />
          <Text {...bind('institution')} label="School or university" />
          <Text {...bind('location')} label="Where" optional />
          <Period {...bind('period')} label="When" />
          <Title {...bind('highlight')} label="Worth a mention" hint="A result, a thesis or a scholarship, in one line." optional />
        </div>
      )}
    </Editor>
  )
}

export function Certificate({ id = 'new' }: { id?: string }) {
  return (
    <Editor
      key={formName('certifications', id)}
      kind="certifications"
      id={id}
      empty={CERTIFICATE}
      back={BACK}
      check={c => ({ name: c.name.trim() ? '' : 'Name the certificate.' })}
    >
      {({ bind }) => (
        <div className="form-main">
          <Title {...bind('name')} label="Certificate" large autoFocus={id === 'new'} />
          <Text {...bind('issuer')} label="Who gave it" optional />
          <Text {...bind('year')} label="Year" inputMode="numeric" optional />
        </div>
      )}
    </Editor>
  )
}
