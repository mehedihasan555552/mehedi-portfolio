'use client'
import { useEffect, useState } from 'react'

/** Table of contents, built from the article's own headings so every link has a target. */
export default function Contents({ items }: { items: { id: string; text: string }[] }) {
  const [current, setCurrent] = useState('')

  useEffect(() => {
    const passed = new Set<string>()
    // The observed area reaches far above the screen, so headings skipped by a jump still count.
    const observer = new IntersectionObserver(
      entries => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) passed.add(target.id)
          else passed.delete(target.id)
        }
        setCurrent(items.findLast(i => passed.has(i.id))?.id ?? '')
      },
      { rootMargin: '100000px 0px -72% 0px' }
    )
    for (const { id } of items) {
      const heading = document.getElementById(id)
      if (heading) observer.observe(heading)
    }
    return () => observer.disconnect()
  }, [items])

  return (
    <nav className="contents" aria-labelledby="contents-title">
      <p id="contents-title">On this page</p>
      <ol>
        {items.map(i => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={current === i.id ? 'true' : undefined}>
              {i.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
