import {useState} from 'react'
import {run, Client, Task, Session} from './db'
import {Field, useRows} from './ui'
const now = () => Math.floor(Date.now() / 1000)
const elapsed = (s: Session) => s.seconds + (s.running_since ? now() - s.running_since : 0)
const clock = (n: number) => [n / 3600, n / 60 % 60, n % 60].map(x => String(Math.floor(x)).padStart(2, '0')).join(':')

export function Timer({id}: {id: number}) {
  const [rows, load] = useRows<Session>('SELECT * FROM sessions WHERE client_id=$1 ORDER BY id DESC', [id])
  const s = rows.find(r => !r.ended)
  const act = (sql: string, p: unknown[]) => run(sql, p).then(load)
  return <section className="space-y-2">
    <div className="flex items-center gap-2">
      <b className="text-2xl tabular-nums mr-auto">{clock(s ? elapsed(s) : 0)}</b>
      {!s && <button onClick={() => act('INSERT INTO sessions(client_id,started,running_since) SELECT $1,$2,$2 WHERE NOT EXISTS(SELECT 1 FROM sessions WHERE client_id=$1 AND ended IS NULL)', [id, now()])}>Start</button>}
      {s && <button onClick={() => s.running_since
        ? act('UPDATE sessions SET seconds=$1,running_since=NULL WHERE id=$2', [elapsed(s), s.id])
        : act('UPDATE sessions SET running_since=$1 WHERE id=$2', [now(), s.id])}>{s.running_since ? 'Pause' : 'Resume'}</button>}
      {s && <button onClick={() => act('UPDATE sessions SET seconds=$1,running_since=NULL,ended=$2 WHERE id=$3', [elapsed(s), now(), s.id])}>Stop</button>}
    </div>
    {s && <Field key={s.id} className="w-full" placeholder="Catatan sesi" value={s.note} save={v => run('UPDATE sessions SET note=$1 WHERE id=$2', [v, s.id])} />}
    <details><summary>Riwayat sesi</summary>{rows.filter(r => r.ended).map(r =>
      <div key={r.id} className="flex gap-3 py-1 text-zinc-400"><span>{new Date(r.started * 1000).toLocaleString('id-ID')}</span><span>{clock(r.seconds)}</span><span>{r.note}</span></div>)}</details>
  </section>
}

export function Workspace({c, compact}: {c: Client; compact?: boolean}) {
  const [tasks, load] = useRows<Task>('SELECT * FROM tasks WHERE client_id=$1 ORDER BY id', [c.id])
  const [templates, loadT] = useRows<{id: number; name: string; items: string}>('SELECT * FROM templates ORDER BY name')
  const [title, setTitle] = useState(''), [tpl, setTpl] = useState('')
  const set = (t: Task, col: 'done' | 'target' | 'status' | 'note', v: unknown) => run(`UPDATE tasks SET ${col}=$1 WHERE id=$2`, [v, t.id]).then(load)
  const add = (name: string, target = 1) => run('INSERT INTO tasks(client_id,title,target) VALUES($1,$2,$3)', [c.id, name, target])
  const pct = tasks.length ? Math.round(tasks.reduce((a, t) => a + (t.status === 'completed' ? 1 : Math.min(t.done / t.target, 1)), 0) / tasks.length * 100) : 0
  return <div key={c.id} className="space-y-4">
    <h1 className="text-lg font-semibold">{c.name} <span className="text-zinc-500 text-sm">{c.game} · {pct}%</span></h1>
    <div className="h-1 bg-zinc-800"><div className="h-1 bg-teal-500 transition-all" style={{width: pct + '%'}} /></div>
    <Timer id={c.id} />
    <div>{tasks.map(t => <div key={t.id} className="border-b border-zinc-800 py-2 space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <input type="checkbox" checked={t.status === 'completed'} onChange={e => run('UPDATE tasks SET status=$1,done=$2 WHERE id=$3', [e.target.checked ? 'completed' : 'pending', e.target.checked ? t.target : 0, t.id]).then(load)} />
        <span className="mr-auto">{t.title}</span>
        <Field className="w-16" value={String(t.done)} save={v => set(t, 'done', Math.max(0, Number(v) || 0))} />/
        <Field className="w-16" value={String(t.target)} save={v => set(t, 'target', Math.max(1, Number(v) || 1))} />
        <select value={t.status} onChange={e => set(t, 'status', e.target.value)}>{['pending', 'processing', 'completed'].map(x => <option key={x}>{x}</option>)}</select>
        <button onClick={() => confirmTwice(`task${t.id}`) && run('DELETE FROM tasks WHERE id=$1', [t.id]).then(load)} title="Klik dua kali">✕</button>
      </div>
      {!compact && <Field className="w-full" placeholder="Catatan aktivitas" value={t.note} save={v => set(t, 'note', v)} />}
    </div>)}</div>
    <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (title.trim()) add(title.trim()).then(load); setTitle('') }}>
      <input className="flex-1" placeholder="Aktivitas baru, lalu Enter" value={title} onChange={e => setTitle(e.target.value)} />
    </form>
    {!compact && <div className="flex flex-wrap gap-2">
      <select value={tpl} onChange={async e => { const t = templates.find(x => String(x.id) === e.target.value); if (!t) return; for (const [n, q] of JSON.parse(t.items)) await add(n, q); load() }}>
        <option value="">Terapkan template…</option>{templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
      <input placeholder="Nama template" value={tpl} onChange={e => setTpl(e.target.value)} />
      <button disabled={!tpl.trim() || !tasks.length} onClick={() => run('INSERT INTO templates(name,items) VALUES($1,$2)', [tpl.trim(), JSON.stringify(tasks.map(t => [t.title, t.target]))]).then(() => { setTpl(''); loadT() })}>Simpan sebagai template</button>
    </div>}
    <Field area className="w-full h-32" placeholder="Quick notes (tersimpan otomatis)" value={c.notes} save={v => run('UPDATE clients SET notes=$1 WHERE id=$2', [v, c.id])} />
  </div>
}
let armed = ''
export function confirmTwice(k: string) { if (armed === k) { armed = ''; return true } armed = k; setTimeout(() => armed = '', 2000); return false }
