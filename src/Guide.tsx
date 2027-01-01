import {useEffect, useState} from 'react'
import {invoke} from '@tauri-apps/api/core'
import {all, run} from './db'

const find = (q: string) => 'https://duckduckgo.com/?q=' + encodeURIComponent(q)
const P = 'https://www.prydwen.gg/', G = 'https://game8.co/games/'
type Src = [string, string]
const SOURCES: Record<string, Src[][]> = { // Build, Map, Info
  'Wuthering Waves': [
    [['Prydwen karakter', P + 'wuthering-waves/characters']],
    [['th.gl map', 'https://wuthering.th.gl/'], ['Game8 map', G + 'Wuthering-Waves/archives/453476']],
    [['Prydwen', P + 'wuthering-waves/']]],
  'Zenless Zone Zero': [
    [['Prydwen karakter', P + 'zenless/characters']],
    [['Waifei Peninsula', G + 'Zenless-Zone-Zero/archives/487766'], ['Aerospace City', G + 'Zenless-Zone-Zero/archives/494575']],
    [['Game8', G + 'Zenless-Zone-Zero'], ['Prydwen', P + 'zenless/']]],
  'Neverness to Everness': [
    [['Icy Veins', 'https://www.icy-veins.com/neverness-to-everness/'], ['Console tool', 'https://www.icy-veins.com/neverness-to-everness/console-tool']],
    [['GenshinBuilds (map)', 'https://genshin-builds.com/es/neverness-to-everness'], ['ActuGaming (Prancis)', 'https://www.actugaming.net/carte-interactive-neverness-to-everness-map-nte-798018/']],
    [['Panduan pemula', P + 'neverness-to-everness/guides/beginner-guide']]],
  'Silver Palace': [
    [['Cari build', find('Silver Palace character build')]],
    [['Raider King map', 'https://raiderking.com/interactive-maps/silver-palace-interactive-map/'], ['Tooltip.gg', 'https://tooltip.gg']],
    [['Cari panduan', find('Silver Palace guide')]]],
}
export const TABS = ['Build', 'Map', 'Info']

export function Guide({game}: {game: string}) {
  const [tab, setTab] = useState(0), [q, setQ] = useState('')
  const [links, setLinks] = useState<{id: number; url: string; label: string}[]>([])
  const [label, setLabel] = useState(''), [url, setUrl] = useState(''), [note, setNote] = useState('')
  const key = TABS[tab]
  const [clean, setClean] = useState(true)
  const view = (u: string) => invoke('view', {url: u, clean: clean && tab !== 1}).catch(e => alert(`Gagal membuka: ${e}`))
  const load = () => all<{id: number; url: string; label: string}>('SELECT id,url,label FROM bookmarks WHERE game=$1 AND title=$2 ORDER BY id', [game, key]).then(setLinks)
  useEffect(() => { load(); all<{text: string}>('SELECT text FROM guide_notes WHERE game=$1 AND tab=$2', [game, key]).then(r => setNote(r[0]?.text ?? '')) }, [tab])
  return <div className="space-y-4 max-w-3xl">
    <h1 className="text-lg font-semibold">{game}</h1>
    <nav className="flex gap-1 border-b border-zinc-800 pb-2">{TABS.map((t, i) => <button key={t} className={i === tab ? '!bg-teal-800' : '!bg-transparent'} onClick={() => { setNote(''); setTab(i) }}>{t}</button>)}</nav>
    <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (q.trim()) view(find(`${game} ${q} ${['build', 'location map', 'guide'][tab]}`)) }}>
      <input className="flex-1" placeholder={['Nama karakter, lalu Enter', 'Cari item, chest, atau area, lalu Enter', 'Cari event, kode, boss, lalu Enter'][tab]} value={q} onChange={e => setQ(e.target.value)} />
      <button>Cari</button></form>
    {tab !== 1 && <label className="flex gap-2"><input type="checkbox" checked={clean} onChange={e => setClean(e.target.checked)} />Mode bersih (sembunyikan header, footer, sidebar situs)</label>}
    <div className="flex flex-wrap gap-2">
      {SOURCES[game][tab].map(([n, u]) => <button key={u} className="!bg-teal-900" onClick={() => view(u)}>{n}</button>)}
      {links.map(l => <span key={l.id} className="flex">
        <button onClick={() => view(l.url)}>★ {l.label || 'Link saya'}</button>
        <button title="Hapus link" onClick={() => run('DELETE FROM bookmarks WHERE id=$1', [l.id]).then(load)}>✕</button></span>)}
    </div>
    <div className="flex gap-2">
      <input placeholder="Nama link" value={label} onChange={e => setLabel(e.target.value)} />
      <input className="flex-1" placeholder="https://…" value={url} onChange={e => setUrl(e.target.value)} />
      <button disabled={!label || !/^https:\/\/\S+$/.test(url)} onClick={() => run('INSERT INTO bookmarks(game,title,url,label) VALUES($1,$2,$3,$4)', [game, key, url, label]).then(() => { setLabel(''); setUrl(''); load() })}>Simpan</button>
    </div>
    <textarea rows={10} className="w-full" placeholder={`Catatan ${key} (tersimpan otomatis)`} value={note} onChange={e => { setNote(e.target.value)
      run('INSERT INTO guide_notes(game,tab,text) VALUES($1,$2,$3) ON CONFLICT(game,tab) DO UPDATE SET text=$3', [game, key, e.target.value]) }} />
  </div>
}
