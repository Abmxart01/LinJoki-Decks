import {useCallback, useEffect, useRef, useState} from 'react'
import {all} from './db'
export function useRows<T>(sql: string, p: unknown[] = []) {
  const [rows, set] = useState<T[]>([])
  const key = JSON.stringify(p)
  const load = useCallback(() => { all<T>(sql, JSON.parse(key)).then(set) }, [sql, key])
  useEffect(() => { load(); const t = setInterval(load, 1500); return () => clearInterval(t) }, [load])
  return [rows, load] as const
}
export function Field({value, save, area, ...p}: {value: string; save: (v: string) => void; area?: boolean; className?: string; placeholder?: string}) {
  const [v, set] = useState(value), focus = useRef(false)
  useEffect(() => { if (!focus.current) set(value) }, [value])
  const Tag: any = area ? 'textarea' : 'input'
  return <Tag {...p} value={v} onFocus={() => focus.current = true} onBlur={() => focus.current = false}
    onChange={(e: any) => { set(e.target.value); save(e.target.value) }} />
}
