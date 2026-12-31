import {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {WebviewWindow} from '@tauri-apps/api/webviewWindow'
import {run, Client, GAMES} from './db'
import {useRows} from './ui'
import {Workspace, confirmTwice} from './Workspace'
import './style.css'
const pick = (id: number) => localStorage.setItem('client', String(id))
async function companion() {
  const w = await WebviewWindow.getByLabel('companion')
  if (w) return w.setFocus()
  new WebviewWindow('companion', {url: 'index.html?companion', title: 'LinJoki Companion', width: 360, height: 520, alwaysOnTop: true, transparent: true})
}
function Resources() {
  const [rows, load] = useRows<{id: number; game: string; title: string; url: string}>('SELECT * FROM bookmarks ORDER BY game,title')
  const [game, setGame] = useState(GAMES[0]), [title, setTitle] = useState(''), [url, setUrl] = useState('')
  const open = (u: string) => new WebviewWindow('res' + Date.now(), {url: u, title: u, width: 1100, height: 760})
  const valid = /^https?:\/\/\S+$/.test(url)
  const q = encodeURIComponent(game + ' guide')
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <select value={game} onChange={e => setGame(e.target.value)}>{GAMES.map(g => <option key={g}>{g}</option>)}</select>
      <button onClick={() => open('https://www.youtube.com/results?search_query=' + q)}>YouTube</button>
      <button onClick={() => open('https://www.reddit.com/search/?q=' + q)}>Reddit</button>
      <button onClick={() => open('https://tooltip.gg')}>Tooltip.gg</button>
    </div>
    <div className="flex gap-2"><input placeholder="Judul" value={title} onChange={e => setTitle(e.target.value)} />
      <input className="flex-1" placeholder="https://…" value={url} onChange={e => setUrl(e.target.value)} />
      <button disabled={!valid || !title} onClick={() => run('INSERT INTO bookmarks(game,title,url) VALUES($1,$2,$3)', [game, title, url]).then(() => { setTitle(''); setUrl(''); load() })}>Bookmark</button></div>
    {rows.filter(r => r.game === game).map(r => <div key={r.id} className="flex gap-2 border-b border-zinc-800 py-1">
      <button className="mr-auto" onClick={() => open(r.url)}>{r.title}</button>
      <button title="Klik dua kali" onClick={() => confirmTwice(`bm${r.id}`) && run('DELETE FROM bookmarks WHERE id=$1', [r.id]).then(load)}>✕</button></div>)}
  </div>
}
function App() {
  const mini = location.search.includes('companion')
  const [clients, load] = useRows<Client>('SELECT * FROM clients ORDER BY id DESC')
  const [active] = useRows<{client_id: number}>('SELECT client_id FROM sessions WHERE ended IS NULL')
  const [id, setId] = useState(Number(localStorage.getItem('client')))
  const [page, setPage] = useState('work'), [name, setName] = useState(''), [game, setGame] = useState(GAMES[0]), [find, setFind] = useState(''), [alpha, setAlpha] = useState(92)
  const c = clients.find(x => x.id === id) ?? clients[0]
  const go = (n: number) => { setId(n); pick(n); setPage('work') }
  const switcher = <select value={c?.id ?? ''} onChange={e => go(Number(e.target.value))}>{clients.map(x => <option key={x.id} value={x.id}>{x.name} · {x.game}</option>)}</select>
  if (mini) return <div className="min-h-screen p-3 space-y-3" style={{background: `rgb(9 9 11 / ${alpha}%)`}}>
    <div className="flex gap-2">{switcher}<input type="range" min="30" max="100" value={alpha} onChange={e => setAlpha(+e.target.value)} title="Transparansi" /></div>
    {c && <Workspace key={c.id} c={c} compact />}</div>
  const remove = async () => { if (!c || !confirmTwice(`c${c.id}`)) return
    for (const t of ['tasks', 'sessions']) await run(`DELETE FROM ${t} WHERE client_id=$1`, [c.id])
    await run('DELETE FROM clients WHERE id=$1', [c.id]); load() }
  return <div className="flex h-screen bg-zinc-950">
    <aside className="w-56 shrink-0 border-r border-zinc-800 p-3 flex flex-col gap-2 overflow-auto">
      <b>LinJoki Desk</b>
      <button onClick={() => setPage('work')}>Workspace</button><button onClick={() => setPage('res')}>Resource</button><button onClick={companion}>Floating Companion</button>
      <input placeholder="Cari klien…" value={find} onChange={e => setFind(e.target.value)} />
      {clients.filter(x => (x.name + x.game).toLowerCase().includes(find.toLowerCase())).map(x =>
        <button key={x.id} className={`text-left ${x.id === c?.id ? '!bg-teal-900' : '!bg-transparent'}`} onClick={() => go(x.id)}>
          {active.some(a => a.client_id === x.id) && '● '}{x.name}<div className="text-xs text-zinc-500">{x.game}</div></button>)}
      <form className="mt-auto flex flex-col gap-1" onSubmit={async e => { e.preventDefault(); if (!name.trim()) return
        const r = await run('INSERT INTO clients(name,game) VALUES($1,$2)', [name.trim(), game]); setName(''); load(); go(r.lastInsertId!) }}>
        <input placeholder="Nama klien" value={name} onChange={e => setName(e.target.value)} />
        <select value={game} onChange={e => setGame(e.target.value)}>{GAMES.map(g => <option key={g}>{g}</option>)}</select>
        <button>Tambah klien</button></form>
    </aside>
    <main className="flex-1 overflow-auto p-5">{page === 'res' ? <Resources /> : c ? <><Workspace key={c.id} c={c} /><button className="mt-4" onClick={remove}>Hapus klien (klik 2×)</button></> : <p>Tambahkan klien pertama di sidebar.</p>}</main>
  </div>
}
createRoot(document.getElementById('root')!).render(<App />)
