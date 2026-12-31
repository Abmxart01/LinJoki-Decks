import Database from '@tauri-apps/plugin-sql'
const db = Database.load('sqlite:linjoki.db')
let queue: Promise<unknown> = Promise.resolve()
export const all = async <T,>(sql: string, p: unknown[] = []) => (await db).select<T[]>(sql, p)
export const run = (sql: string, p: unknown[] = []) => {
  const job = queue.then(async () => (await db).execute(sql, p))
  queue = job.catch(e => alert(`Gagal menyimpan: ${e}`))
  return job
}
export type Client = { id: number; name: string; game: string; notes: string }
export type Task = { id: number; title: string; done: number; target: number; status: string; note: string }
export type Session = { id: number; seconds: number; running_since: number | null; ended: number | null; note: string; started: number }
export const GAMES = ['Silver Palace', 'Wuthering Waves', 'Zenless Zone Zero', 'Neverness to Everness']
