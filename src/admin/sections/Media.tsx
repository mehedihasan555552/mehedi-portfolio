'use client'
import { useState } from 'react'
import CopyButton from '@/components/CopyButton'
import { MEDIA_ROOT } from '@/lib/sanitize'
import { messageOf } from '../api'
import { ask, Sheet } from '../dialogs'
import { Area, Text } from '../fields'
import { bytes, plural, When } from '../format'
import Head from '../Head'
import Icon from '../Icon'
import { MediaGrid, Thumb, UploadRow, usesOf, useUploads } from '../media'
import { To } from '../navigation'
import { useAdmin } from '../store'
import { attempt, toast } from '../toast'
import type { Media as File } from '../types'

export default function Media() {
  const { state } = useAdmin()
  const { uploads, add, drop, dismiss } = useUploads()
  const [open, setOpen] = useState<number | null>(null)
  const images = state.media.filter(m => m.kind === 'image')
  const files = state.media.filter(m => m.kind === 'file')
  const current = state.media.find(m => m.id === open)
  // The site only shows images from the address it was built with.
  const foreign = images.some(m => m.url.startsWith('http') && !(MEDIA_ROOT && m.url.startsWith(MEDIA_ROOT)))

  return (
    <div className="media" {...drop}>
      <Head title="Media" note={state.media.length ? `${plural(images.length, 'image')} and ${plural(files.length, 'file')}. Drop more anywhere on this page.` : undefined}>
        <label className="button">
          <Icon name="upload" /> Upload
          <input type="file" multiple className="sr-only" onChange={e => add(e.target.files)} />
        </label>
      </Head>

      {foreign && (
        <div className="strip" data-bad="">
          <p>
            The site cannot show these images yet. Set <code>SUPABASE_URL</code> in its environment to the same address as in the
            backend, and publish it again.
          </p>
        </div>
      )}

      {uploads.length > 0 && (
        <div className="uploads" role="status">
          {uploads.map(u => (
            <UploadRow key={u.id} upload={u} onDismiss={() => dismiss(u.id)} />
          ))}
        </div>
      )}

      {images.length > 0 && <MediaGrid images={images} onOpen={m => setOpen(m.id)} />}

      {files.length > 0 && (
        <>
          <h2 className="rows-title">Files</h2>
          <ul className="rows">
            {files.map(file => (
              <li key={file.id} className="row">
                <Icon name="file" />
                <div className="row-main">
                  <h3>
                    <button type="button" className="row-link" onClick={() => setOpen(file.id)}>
                      {file.name}
                    </button>
                  </h3>
                  <p>
                    {bytes(file.size)} <span aria-hidden="true">·</span> <When at={file.createdAt} />
                  </p>
                </div>
                <div className="row-tools">
                  <a className="tool" href={file.url} target="_blank" rel="noopener" aria-label={`Open ${file.name}`}>
                    <Icon name="out" />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {!state.media.length && !uploads.length && (
        <div className="drop-hint">
          <p>
            <b>Drop images and files here.</b> Images are made smaller and saved in a fast format, without the place and camera
            details that phones add. PDF, Word, Excel, PowerPoint, ZIP, video and audio files work too, up to 50 MB.
          </p>
        </div>
      )}

      {current && <Details key={current.id} file={current} onClose={() => setOpen(null)} />}
    </div>
  )
}

function Details({ file, onClose }: { file: File; onClose: () => void }) {
  const { state, changeMedia, removeMedia } = useAdmin()
  const [name, setName] = useState(file.name)
  const [alt, setAlt] = useState(file.alt)
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const uses = usesOf(file.url, state.content)
  const address = new URL(file.url, location.href).href
  const isImage = file.kind === 'image'

  const save = async () => {
    setBusy(true)
    try {
      await changeMedia(file.id, { name, alt })
      toast('Saved.')
      onClose()
    } catch (error) {
      setProblem(messageOf(error))
      setBusy(false)
    }
  }

  const remove = async () => {
    onClose()
    const sure = await ask({
      title: `Delete ${file.name}?`,
      text: uses.length ? (
        <p>
          It is still shown in {uses.map(u => `“${u.title}”`).join(', ')}, and will be missing there. This cannot be undone.
        </p>
      ) : (
        <p>Nothing on the site uses it. This cannot be undone.</p>
      ),
      yes: 'Delete it',
    })
    if (sure) await attempt(() => removeMedia(file.id).then(() => toast(`Deleted ${file.name}.`)))
  }

  return (
    <Sheet label={file.name} wide onClose={onClose}>
      <form
        className="details"
        onSubmit={e => {
          e.preventDefault()
          save()
        }}
      >
        {isImage && (
          <div className="details-image">
            <Thumb src={file.url} width={1080} eager />
          </div>
        )}
        <div className="details-fields">
          {isImage && (
            <Area name="alt" value={alt} onChange={setAlt} label="What it shows" hint="Read aloud to people who cannot see it, and used by search engines." rows={2} />
          )}
          <Text name="name" value={name} onChange={setName} label="Name" problem={problem} />
          <dl className="facts">
            {file.width && (
              <div>
                <dt>Size</dt>
                <dd>
                  {file.width} × {file.height}, {bytes(file.size)}
                </dd>
              </div>
            )}
            {!file.width && (
              <div>
                <dt>Size</dt>
                <dd>{bytes(file.size)}</dd>
              </div>
            )}
            <div>
              <dt>Uploaded</dt>
              <dd>
                <When at={file.createdAt} />
              </dd>
            </div>
            <div>
              <dt>Used in</dt>
              <dd>
                {uses.length
                  ? uses.map(u => (
                      <To key={u.href} href={u.href} onClick={onClose}>
                        {u.title}
                      </To>
                    ))
                  : 'Nothing yet'}
              </dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>
                <CopyButton text={address} label="Copy" icon="link" />
              </dd>
            </div>
          </dl>
          <div className="actions">
            <button className="button" disabled={busy || (name === file.name && alt === file.alt)}>
              {busy ? 'Saving…' : 'Save'}
            </button>
            <button type="button" className="plain" onClick={remove}>
              <Icon name="trash" size={18} /> Delete
            </button>
          </div>
        </div>
      </form>
    </Sheet>
  )
}
