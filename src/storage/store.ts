import { validate, recover } from './schema'
import { timeText, uniqueId, type Save } from '../game/state'
export type Photo = {
  id: string
  date: string
  day: number
  time: string
  sky: string
  spot: string
  image: Blob
  thumb: Blob
}
export function metadata(s: Save, spot: string) {
  return {
    id: uniqueId(),
    date: new Date().toISOString(),
    day: s.clock.day,
    time: timeText(s.clock.minute),
    sky: s.sky.id,
    spot,
  }
}
function result<T>(req: IDBRequest<T>) {
  return new Promise<T>((yes, no) => {
    req.onsuccess = () => yes(req.result)
    req.onerror = () => no(req.error)
  })
}
export function download(blob: Blob, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1200)
}
export class Store {
  db?: IDBDatabase
  rev = 0
  raw: unknown
  backup?: Save
  corrupt = false
  conflict = false
  private writes: Promise<void> = Promise.resolve()
  async open() {
    const req = indexedDB.open('little-cabin', 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore('world')
      req.result.createObjectStore('album', { keyPath: 'id' })
    }
    const db = await result(req)
    this.db = db
    db.onversionchange = () => {
      db.close()
      this.db = undefined
    }
    const store = db.transaction('world').objectStore('world')
    const [rev, main, prior] = await Promise.all(
      ['revision', 'main', 'backup'].map((k) => result(store.get(k))),
    )
    this.rev = rev ?? 0
    this.raw = main
    const data = recover(main, prior)
    this.corrupt = !!data.corrupt
    this.backup = data.backup
    return data.save
  }
  save(value?: Save) {
    const copy = value ? structuredClone(value) : undefined
    this.writes = this.writes
      .catch(() => undefined)
      .then(
        () =>
          new Promise<void>((yes, no) => {
            if (!this.db) throw Error('storage')
            const next = copy ? validate(copy) : undefined
            const tx = this.db.transaction('world', 'readwrite')
            const store = tx.objectStore('world')
            tx.onabort = () => no(tx.error ?? Error('conflict'))
            tx.oncomplete = () => {
              this.rev++
              this.raw = next
              this.corrupt = false
              this.backup = undefined
              yes()
            }
            const revision = store.get('revision')
            revision.onsuccess = () => {
              if ((revision.result ?? 0) !== this.rev) {
                this.conflict = true
                tx.abort()
                return
              }
              store.put(this.rev + 1, 'revision')
              if (!next) {
                store.delete('main')
                store.delete('backup')
                return
              }
              if (this.raw && !this.corrupt) store.put(this.raw, 'backup')
              store.put(next, 'main')
            }
          }),
      )
    return this.writes
  }
  async photos(): Promise<Photo[]> {
    if (!this.db) throw Error('storage')
    return (await result<Photo[]>(this.db.transaction('album').objectStore('album').getAll())).sort(
      (a, b) => b.date.localeCompare(a.date),
    )
  }
  change(photo: Photo | string) {
    return new Promise<void>((yes, no) => {
      if (!this.db) throw Error('storage')
      const tx = this.db.transaction('album', 'readwrite'),
        album = tx.objectStore('album')
      tx.oncomplete = () => yes()
      tx.onabort = () => no(tx.error ?? Error('quota'))
      if (typeof photo === 'string') album.delete(photo)
      else {
        const count = album.count()
        count.onsuccess = () => {
          if (count.result >= 36 || photo.image.size > 6e6) tx.abort()
          else album.add(photo)
        }
      }
    })
  }
  close() {
    this.db?.close()
  }
}
// Group changes from the same input or simulation tick. Start writing
// before the next user event, including a fast reload after an unlock.
export class Debounce {
  private pending?: () => void
  queue(task: () => void) {
    if (!this.pending)
      queueMicrotask(() => {
        const next = this.pending
        this.pending = undefined
        next?.()
      })
    this.pending = task
  }
  cancel() {
    this.pending = undefined
  }
}
