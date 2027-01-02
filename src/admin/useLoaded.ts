'use client'
import { useCallback, useEffect, useState } from 'react'
import { call, messageOf } from './api'

/** What only one page of the admin needs, loaded when that page opens. */
export function useLoaded<T>(path: string) {
  const [value, setValue] = useState<T | null>(null)
  const [problem, setProblem] = useState('')
  const load = useCallback(async () => {
    try {
      setValue(await call<T>('GET', path))
      setProblem('')
    } catch (error) {
      setProblem(messageOf(error))
    }
  }, [path])
  useEffect(() => void load(), [load])
  return { value, setValue, problem, load }
}
