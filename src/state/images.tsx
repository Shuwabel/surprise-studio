import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { uid } from '../lib/blocks'
import { allImages, deleteImage, getImage, putImage, StorageFullError } from '../lib/idb'
import { blobToDataUrl, ImageError, processImageFile } from '../lib/imageProcess'
import { problemMessage } from '../lib/imageMath'

export class AddImageError extends Error {}

interface ImageEntry {
  url: string
  size: number
}

interface ImagesApi {
  ready: boolean
  /** False when the browser blocks IndexedDB (private windows in some browsers). */
  available: boolean
  resolve: (id: string) => string | undefined
  add: (file: File) => Promise<string>
  /** Delete every stored picture that is not in `keep`. */
  prune: (keep: Set<string>) => void
  dataUrls: (ids: string[]) => Promise<Record<string, string>>
  usage: { bytes: number; count: number }
  quota: number | null
}

const Ctx = createContext<ImagesApi | null>(null)

export function ImagesProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Record<string, ImageEntry>>({})
  const [ready, setReady] = useState(false)
  const [available, setAvailable] = useState(true)
  const [quota, setQuota] = useState<number | null>(null)
  const entriesRef = useRef(entries)
  entriesRef.current = entries

  useEffect(() => {
    let alive = true
    allImages()
      .then((list) => {
        if (!alive) return
        const next: Record<string, ImageEntry> = {}
        for (const img of list) next[img.id] = { url: URL.createObjectURL(img.blob), size: img.size }
        setEntries(next)
        setReady(true)
      })
      .catch(() => {
        if (!alive) return
        setAvailable(false)
        setReady(true)
      })
    navigator.storage?.estimate?.().then((e) => alive && e.quota && setQuota(e.quota)).catch(() => undefined)
    return () => {
      alive = false
    }
  }, [])

  const add = useCallback(async (file: File) => {
    let blob: Blob
    try {
      blob = await processImageFile(file)
    } catch (e) {
      throw new AddImageError(problemMessage(e instanceof ImageError ? e.kind : 'decode'))
    }
    const id = uid('img')
    try {
      await putImage({ id, blob, size: blob.size, name: file.name.slice(0, 80) })
    } catch (e) {
      if (e instanceof StorageFullError) throw new AddImageError(problemMessage('storage'))
      throw new AddImageError('Your browser would not save the picture, so it cannot be stored on this device. Try another browser window.')
    }
    setEntries((prev) => ({ ...prev, [id]: { url: URL.createObjectURL(blob), size: blob.size } }))
    return id
  }, [])

  const prune = useCallback((keep: Set<string>) => {
    const stale = Object.keys(entriesRef.current).filter((id) => !keep.has(id))
    if (stale.length === 0) return
    for (const id of stale) URL.revokeObjectURL(entriesRef.current[id].url)
    setEntries((prev) => {
      const next = { ...prev }
      for (const id of stale) delete next[id]
      return next
    })
    for (const id of stale) deleteImage(id).catch(() => undefined)
  }, [])

  const resolve = useCallback((id: string) => entries[id]?.url, [entries])

  const dataUrls = useCallback(async (ids: string[]) => {
    const out: Record<string, string> = {}
    for (const id of ids) {
      const rec = await getImage(id).catch(() => undefined)
      if (rec) out[id] = await blobToDataUrl(rec.blob)
    }
    return out
  }, [])

  const usage = useMemo(() => {
    const list = Object.values(entries)
    return { bytes: list.reduce((n, e) => n + e.size, 0), count: list.length }
  }, [entries])

  const api = useMemo<ImagesApi>(
    () => ({ ready, available, resolve, add, prune, dataUrls, usage, quota }),
    [ready, available, resolve, add, prune, dataUrls, usage, quota],
  )
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useImages(): ImagesApi {
  const v = useContext(Ctx)
  if (!v) throw new Error('ImagesProvider missing')
  return v
}
