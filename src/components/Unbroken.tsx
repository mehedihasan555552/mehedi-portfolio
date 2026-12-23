/** Keeps short hyphenated words such as "multi-agent" on one line. A break at the hyphen looks like a mistake. */
export default function Unbroken({ children }: { children: string }) {
  // The capture group puts every hyphenated word at an odd index.
  return children.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 && part.length <= 15 ? (
      <span key={i} className="unbroken">
        {part}
      </span>
    ) : (
      part
    )
  )
}
