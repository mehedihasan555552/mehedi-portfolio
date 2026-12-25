/** The top of a part: what it is, what is in it, and the main thing to do there. */
export default function Head({ title, note, children }: { title: string; note?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="head">
      <div>
        <h1 tabIndex={-1}>{title}</h1>
        {note && <p>{note}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </header>
  )
}
