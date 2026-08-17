import type { Stool } from '../types'

const DB_NAME = 'taboudex'
const DB_VERSION = 1
const STORE = 'stools'

let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('createdAt', 'createdAt')
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE, mode)
        const req = run(transaction.objectStore(STORE))
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      }),
  )
}

export function getAllStools(): Promise<Stool[]> {
  return tx<Stool[]>('readonly', (store) => store.getAll())
}

export function putStool(stool: Stool): Promise<unknown> {
  return tx('readwrite', (store) => store.put(stool))
}

export function deleteStool(id: string): Promise<unknown> {
  return tx('readwrite', (store) => store.delete(id))
}

export function clearStools(): Promise<unknown> {
  return tx('readwrite', (store) => store.clear())
}
