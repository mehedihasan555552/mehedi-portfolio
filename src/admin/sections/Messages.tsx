'use client'
import { useEffect } from 'react'
import { ask } from '../dialogs'
import { plural, When } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { go, To } from '../navigation'
import { useAdmin } from '../store'
import { attempt } from '../toast'
import type { Message } from '../types'

export default function Messages({ id }: { id?: string }) {
  const { state } = useAdmin()
  const { messages, services } = state
  const unread = messages.filter(m => !m.read).length
  const current = messages.find(m => String(m.id) === id)

  return (
    <div className="inbox" data-open={current ? '' : undefined}>
      <Head
        title="Messages"
        note={messages.length ? `${unread ? `${plural(unread, 'new one', 'new ones')} of ${messages.length}` : `${plural(messages.length, 'message')}, all read`}.` : undefined}
      />
      {!services.email ? (
        <div className="strip">
          <p>
            Messages are kept here, but nobody is told about them by email yet. Set <code>RESEND_API_KEY</code>,{' '}
            <code>RESEND_FROM_EMAIL</code> and <code>CONTACT_TO_EMAIL</code> in the backend for that.
          </p>
        </div>
      ) : (
        messages[0]?.emailProblem && (
          <div className="strip">
            <p>The latest message is here, but it could not be sent to you by email. The reason: {messages[0].emailProblem}</p>
          </div>
        )
      )}
      {messages.length ? (
        <div className="inbox-split">
          <ul className="inbox-list">
            {messages.map(m => (
              <li key={m.id}>
                <To href={`/admin/messages/${m.id}`} data-new={!m.read || undefined} aria-current={m === current ? 'true' : undefined}>
                  <b>{m.name}</b>
                  <When at={m.createdAt} />
                  <span>{m.subject || m.body}</span>
                </To>
              </li>
            ))}
          </ul>
          {current ? <Reading key={current.id} message={current} /> : <p className="nothing inbox-none">Choose a message to read it.</p>}
        </div>
      ) : (
        <p className="nothing">Nobody has written yet. Messages from the contact form on the site arrive here.</p>
      )}
    </div>
  )
}

function Reading({ message }: { message: Message }) {
  const { markMessage, removeMessage } = useAdmin()
  const { id, name, email, subject, body, createdAt, emailed, emailProblem } = message

  useEffect(() => {
    if (!message.read) markMessage(id, true)
    // Only when it opens. Marking it as new again must not be undone at once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const remove = async () => {
    const sure = await ask({
      title: `Delete the message from ${name}?`,
      text: <p>This cannot be undone.</p>,
      yes: 'Delete it',
    })
    if (sure && (await attempt(() => removeMessage(id)))) go('/admin/messages', { replace: true })
  }

  return (
    <article className="reading">
      <To href="/admin/messages" className="plain reading-back">
        <Icon name="arrow" size={18} /> All messages
      </To>
      <h2>{subject || `A message from ${name}`}</h2>
      <p className="reading-from">
        <b>{name}</b> <a href={`mailto:${email}`}>{email}</a>
        <span>
          <When at={createdAt} full />
          {emailed ? ', also sent to you by email' : emailProblem && ', not sent to you by email'}
        </span>
      </p>
      <p className="reading-body">{body}</p>
      <div className="actions">
        <a className="button" href={`mailto:${email}?subject=${encodeURIComponent(`Re: ${subject || 'Your message'}`)}`}>
          <Icon name="mail" /> Reply by email
        </a>
        <button
          type="button"
          className="plain"
          onClick={() => {
            go('/admin/messages')
            markMessage(id, false)
          }}
        >
          Mark as new
        </button>
        <button type="button" className="plain" onClick={remove}>
          <Icon name="trash" size={18} /> Delete
        </button>
      </div>
    </article>
  )
}
