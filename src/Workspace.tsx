import {Client} from './db'


export function Workspace({c, change}: {c: Client; change: (k: keyof Client, v: string) => void}) {
  const field = (k: keyof Client, label: string, rows = 0) => <label className="block space-y-1">
    <span className="text-zinc-400">{label}</span>
    {rows ? <textarea rows={rows} className="w-full" value={String(c[k])} onChange={e => change(k, e.target.value)} />
      : <input className="w-full" value={String(c[k])} onChange={e => change(k, e.target.value)} />}
  </label>
  return <div className="space-y-3 max-w-2xl">
    <div className="grid grid-cols-2 gap-3">{field('name', 'Nama klien')}{field('uid', 'UID akun')}{field('server', 'Server')}{field('target', 'Target order')}</div>
    {field('notes', 'Catatan', 5)}{field('build', 'Build akun ini', 5)}{field('explore', 'Progress explore akun ini', 5)}</div>
}
