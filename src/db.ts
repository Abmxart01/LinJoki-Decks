import Database from '@tauri-apps/plugin-sql'
const db = Database.load('sqlite:linjoki.db')
let queue: Promise<unknown> = Promise.resolve()
export const all = async <T,>(sql: string, p: unknown[] = []) => (await db).select<T[]>(sql, p)
export const run = (sql: string, p: unknown[] = []) => {
  const job = queue.then(async () => (await db).execute(sql, p))
  queue = job.catch(e => alert(`Gagal menyimpan: ${e}`))
  return job
}
export type Client = { id: number; name: string; game: string; notes: string; uid: string; server: string; target: string; build: string; explore: string }
export const GAMES = ['Wuthering Waves', 'Zenless Zone Zero', 'Neverness to Everness', 'Silver Palace']
