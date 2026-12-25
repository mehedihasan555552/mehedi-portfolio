'use client'
import { useDrafts } from '../drafts'
import { Editor, formName } from '../Editor'
import { Tags, Title } from '../fields'
import { plural } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { editHref, keyOf } from '../kinds'
import { To } from '../navigation'
import Sortable from '../Sortable'
import { useAdmin } from '../store'
import type { Lists } from '../types'

const EMPTY = { title: '', skills: [], tone: '', updatedAt: '' } as unknown as Lists['skillCategories']

export default function Skills({ id }: { id?: string }) {
  if (id) return <GroupEditor key={formName('skillCategories', id)} id={id} />
  return <GroupList />
}

function GroupList() {
  const { state, remove, reorder } = useAdmin()
  const drafts = useDrafts()
  const groups = state.content.skillCategories
  return (
    <>
      <Head title="Skills" note={`${plural(groups.length, 'group')} in the toolbox on the home page.`}>
        <To className="button" href="/admin/skills/new">
          <Icon name="plus" /> New group
        </To>
      </Head>
      <Sortable className="rows" rowClass="row" items={groups} keyOf={keyOf} nameOf={g => g.title} onChange={list => reorder('skillCategories', list)}>
        {(group, handle) => (
          <>
            {handle}
            <div className="row-main">
              <h2>
                <To href={editHref('skillCategories', group)}>{group.title}</To>
              </h2>
              <p>
                {group.skills.join(', ')}
                {drafts.includes(`skillCategories/${group.id}`) && <em>Changes not saved yet</em>}
              </p>
            </div>
            <div className="row-tools">
              <button type="button" className="tool" aria-label={`Delete “${group.title}”`} onClick={() => remove('skillCategories', group)}>
                <Icon name="trash" />
              </button>
            </div>
          </>
        )}
      </Sortable>
      {!groups.length && <p className="nothing">No skills yet.</p>}
    </>
  )
}

function GroupEditor({ id }: { id: string }) {
  return (
    <Editor
      kind="skillCategories"
      id={id}
      empty={EMPTY}
      back={{ href: '/admin/skills', label: 'Skills' }}
      check={g => ({ title: g.title.trim() ? '' : 'Name the group.' })}
    >
      {({ bind }) => (
        <div className="form-main">
          <Title {...bind('title')} label="Name of the group" large autoFocus={id === 'new'} />
          <Tags {...bind('skills')} label="Skills" />
        </div>
      )}
    </Editor>
  )
}
