/** A tiny IndexedDB wrapper for picture blobs. No dependencies. */
const DB_NAME = 'surprise-studio'
const STORE = 'images'

export class StorageFullError extends Error {
  constructor() {
    super('storage full')
    this.name = 'StorageFullError'
  }
}

let dbPromise: Promise<IDBDatabase> | null = null

function open(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is not available'))
        return
      }
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => {
        req.result.createObjectStore(STORE, { keyPath: 'id' })
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error ?? new Error('Could not open storage'))
    })
    dbPromise.catch(() => {
      dbPromise = null
    })
  }
  return dbPromise
}

function run<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode)
        const req = fn(tx.objectStore(STORE))
        let result: T
        req.onsuccess = () => {
          result = req.result
        }
        tx.oncomplete = () => resolve(result)
        const fail = () => {
          const err = tx.error ?? req.error
          if (err && err.name === 'QuotaExceededError') reject(new StorageFullError())
          else reject(err ?? new Error('Storage error'))
        }
        tx.onerror = fail
        tx.onabort = fail
      }),
  )
}

export interface StoredImage {
  id: string
  blob: Blob
  size: number
  name: string
}

export const putImage = (img: StoredImage) => run('readwrite', (s) => s.put(img))
export const deleteImage = (id: string) => run('readwrite', (s) => s.delete(id))
export const getImage = (id: string) => run<StoredImage | undefined>('readonly', (s) => s.get(id))
export const allImages = () => run<StoredImage[]>('readonly', (s) => s.getAll())
export const clearImages = () => run('readwrite', (s) => s.clear())
