'use client'
import { useState } from 'react'
import { call, messageOf } from '../api'
import { ask } from '../dialogs'
import { When } from '../format'
import Head from '../Head'
import { attempt, toast } from '../toast'
import type { Notifications as Settings, Topic } from '../types'
import { useLoaded } from '../useLoaded'

const TOPICS: [topic: Topic, title: string, text: string][] = [
  ['visits', 'Visits', 'One message for each visit. It changes while somebody looks around: where they came from, which pages they read, for how long, and what they clicked.'],
  ['sign_ins', 'Sign-ins', 'Every time somebody signs in to the admin, types a wrong password, or starts guessing.'],
  ['messages', 'Messages', 'What people write to you with the contact form.'],
  ['changes', 'Changes of the site', 'Whenever an article, a project or anything else is saved or deleted.'],
  ['summary', 'The day before', 'The numbers of each day in a few lines. It comes with the first visit of the next day.'],
]

/** Live updates in the owner's own channel of Discord. */
export default function Notifications() {
  const { value, setValue, problem } = useLoaded<Settings>('/notifications')
  const [isBusy, setBusy] = useState(false)
  const [refused, setRefused] = useState('')
  const [isChanging, setChanging] = useState(false)

  if (!value) {
    return (
      <>
        <Head title="Notifications" note="Live updates about your site, in Discord." />
        <p className="nothing" role="status">
          {problem || 'Loading…'}
        </p>
      </>
    )
  }

  const change = (body: { webhook?: string; topics?: Partial<Record<Topic, boolean>> }) => call<Settings>('PUT', '/notifications', body)

  const connect = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const webhook = String(new FormData(e.currentTarget).get('webhook'))
    setBusy(true)
    setRefused('')
    try {
      const now = await change({ webhook })
      setValue(now)
      setChanging(false)
      toast(`Connected. A first message is waiting for you in Discord.`)
    } catch (error) {
      setRefused(messageOf(error))
    }
    setBusy(false)
  }

  const turn = (topic: Topic, isOn: boolean) => {
    const before = value
    setValue({ ...value, topics: { ...value.topics, [topic]: isOn } })
    attempt(async () => setValue(await change({ topics: { [topic]: isOn } }))).then(done => done || setValue(before))
  }

  const test = async () => {
    setBusy(true)
    await attempt(async () => {
      const now = await call<Settings>('POST', '/notifications/test')
      setValue(now)
      if (!now.problem) toast('Sent. Look into your channel.')
    })
    setBusy(false)
  }

  const disconnect = async () => {
    const sure = await ask({
      title: 'Disconnect Discord?',
      text: <p>No more messages are sent. Those that are in your channel stay there.</p>,
      yes: 'Disconnect',
    })
    if (sure) await attempt(async () => setValue(await change({ webhook: '' })))
  }

  return (
    <>
      <Head title="Notifications" note="Live updates about your site, in Discord.">
        {value.connected && (
          <button type="button" className="button button-quiet" disabled={isBusy} onClick={test}>
            {isBusy ? 'Sending…' : 'Send a test'}
          </button>
        )}
      </Head>

      {value.connected && (
        <div className="strip" data-bad={value.problem ? '' : undefined}>
          <p>
            {value.problem ? (
              <>
                <b>The latest message did not arrive.</b> {value.problem}
              </>
            ) : (
              <>
                <span className="here-mark">Connected</span>
                to “{value.channel}”{value.sentAt && <>, latest message <When at={value.sentAt} /></>}.
              </>
            )}
          </p>
          <div className="actions">
            <button type="button" className="plain" aria-expanded={isChanging} onClick={() => setChanging(!isChanging)}>
              Use another channel
            </button>
            <button type="button" className="plain" onClick={disconnect}>
              Disconnect
            </button>
          </div>
        </div>
      )}

      {(!value.connected || isChanging) && (
        <form className="connect" onSubmit={connect}>
          <div>
            <h2>Connect a channel</h2>
            <ol>
              <li>
                In Discord, move the mouse over a channel, press the gear and open <b>Integrations</b>, then <b>Webhooks</b>.
              </li>
              <li>
                Press <b>New Webhook</b>, open the new entry and press <b>Copy Webhook URL</b>.
              </li>
              <li>Paste it here.</li>
            </ol>
            <p className="hint">
              No server of your own yet? Press the plus at the left edge of Discord and choose “Create My Own”. It is free, and nobody
              else has to be in it.
            </p>
          </div>
          <div className="control">
            <label htmlFor="webhook">Webhook address</label>
            <input
              id="webhook"
              name="webhook"
              type="password"
              autoComplete="off"
              spellCheck={false}
              placeholder="https://discord.com/api/webhooks/…"
              aria-invalid={Boolean(refused)}
              aria-describedby="webhook-note"
              required
            />
            <p id="webhook-note" className={refused ? 'problem' : 'hint'} role={refused ? 'alert' : undefined}>
              {refused || 'Whoever knows it can write into your channel, so it is never shown again.'}
            </p>
            <div className="actions">
              <button className="button" disabled={isBusy}>
                {isBusy ? 'Connecting…' : 'Connect'}
              </button>
            </div>
          </div>
        </form>
      )}

      <section className="topics" aria-labelledby="topics">
        <h2 id="topics">What you want to hear about</h2>
        <ul>
          {TOPICS.map(([topic, title, text]) => (
            <li key={topic}>
              <label>
                <input type="checkbox" checked={value.topics[topic]} onChange={e => turn(topic, e.target.checked)} />
                <span>
                  <b>{title}</b>
                  <span>{text}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <p className="hint">
          Your own visits and those of robots are left out. To see one arrive, open the site in a private window, or on a device where you
          never signed in.
        </p>
      </section>
    </>
  )
}
