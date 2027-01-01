import {useEffect, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {all, run, Client, GAMES} from './db'
import {Workspace} from './Workspace'
import {Guide} from './Guide'
import './style.css'

function App() {
  const [clients, setClients] = useState<Client[]>([])
  const [id, setId] = useState(0), [page, setPage] = useState(GAMES[0])
  const [name, setName] = useState(''), [game, setGame] = useState(GAMES[0]), [q, setQ] = useState(''), [armed, setArmed] = useState(0)
  const load = () => all<Client>('SELECT * FROM clients ORDER BY name').then(setClients)
  useEffect(() => { load() }, [])
  const c = clients.find(x => x.id === id) ?? clients[0]
  const change = (k: keyof Client, v: string) => {
    setClients(l => l.map(x => x.id === c.id ? {...x, [k]: v} : x))
    run(`UPDATE clients SET ${k}=$1 WHERE id=$2`, [v, c.id])
  }
  const remove = async () => {
    if (armed !== c.id) return setArmed(c.id)
    await run('DELETE FROM clients WHERE id=$1', [c.id]); setArmed(0); load()
  }
  return <div className="flex h-screen bg-zinc-950">
    <aside className="w-60 shrink-0 border-r border-zinc-800 p-3 flex flex-col gap-2">
      <b>LinJoki Desk</b>
      {GAMES.map(g => <button key={g} className={`text-left ${page === g ? '!bg-teal-800' : ''}`} onClick={() => setPage(g)}>{g}</button>)}
      <span className="mt-3 text-zinc-500">Data klien</span>
      <input placeholder="Cari klien…" value={q} onChange={e => setQ(e.target.value)} />
      <div className="flex-1 overflow-auto">{clients.filter(x => (x.name + x.game + x.uid).toLowerCase().includes(q.toLowerCase())).map(x =>
        <button key={x.id} className={`block w-full text-left ${page === '' && x.id === c?.id ? '!bg-teal-900' : '!bg-transparent'}`} onClick={() => { setId(x.id); setArmed(0); setPage('') }}>
          {x.name}<div className="text-xs text-zinc-500">{x.game}</div></button>)}</div>
      <form className="flex flex-col gap-1" onSubmit={async e => { e.preventDefault(); if (!name.trim()) return
        const r = await run('INSERT INTO clients(name,game) VALUES($1,$2)', [name.trim(), game]); setName(''); setId(r.lastInsertId!); setPage(''); load() }}>
        <input placeholder="Nama klien baru" value={name} onChange={e => setName(e.target.value)} />
        <select value={game} onChange={e => setGame(e.target.value)}>{GAMES.map(g => <option key={g}>{g}</option>)}</select>
        <button>Tambah klien</button></form>
    </aside>
    <main className="flex-1 overflow-auto p-5">{page ? <Guide key={page} game={page} /> : c ? <div className="space-y-4">
      <h1 className="text-lg font-semibold">{c.name} <span className="text-sm text-zinc-500">{c.game}</span></h1>
      <Workspace key={c.id} c={c} change={change} />
      <button className="text-red-400" onClick={remove}>{armed === c.id ? 'Klik lagi untuk menghapus' : 'Hapus klien'}</button>
    </div> : <p>Tambahkan klien di sidebar.</p>}</main>
  </div>
}
createRoot(document.getElementById('root')!).render(<App />)
