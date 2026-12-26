'use client'
import { Text, type Bound } from '../fields'

interface Props extends Bound<string> {
  /** The part of the address before it. */
  root: string
  /** What the title turns into. */
  from: string
  /** The address it has now. Null for a new entry. */
  saved: string | null
}

export default function Address({ root, from, saved, ...bound }: Props) {
  const changed = saved !== null && bound.value !== saved
  return (
    <Text
      {...bound}
      label="Address"
      placeholder={from}
      spellCheck={false}
      hint={
        changed ? (
          <>Links to the old address, {root + saved}, will stop working.</>
        ) : (
          <>
            {root}
            {bound.value || from || '…'}
          </>
        )
      }
      optional={saved === null}
    />
  )
}
