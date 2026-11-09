import { checkFile, fitWithin, JPEG_QUALITY, keepPng, MAX_DIMENSION } from './imageMath'

export type ImageErrorKind = 'unsupported' | 'too-large' | 'decode'

export class ImageError extends Error {
  kind: ImageErrorKind
  constructor(kind: ImageErrorKind) {
    super(kind)
    this.name = 'ImageError'
    this.kind = kind
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(file)
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() }
    } catch {
      /* fall back to an img element */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => undefined }
  } catch {
    throw new ImageError('decode')
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

/** Resize to at most 1400px on the longest edge. JPEG at 0.82, or a small PNG to keep transparency. */
export async function processImageFile(file: File): Promise<Blob> {
  const problem = checkFile(file.type, file.size)
  if (problem) throw new ImageError(problem)
  const d = await decode(file)
  try {
    const { width, height } = fitWithin(d.width, d.height, MAX_DIMENSION)
    if (!width || !height) throw new ImageError('decode')
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new ImageError('decode')
    ctx.imageSmoothingQuality = 'high'
    if (file.type === 'image/png') {
      ctx.drawImage(d.source, 0, 0, width, height)
      const png = await toBlob(canvas, 'image/png')
      if (png && keepPng(file.type, png.size)) return png
      ctx.clearRect(0, 0, width, height)
    }
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(d.source, 0, 0, width, height)
    const jpeg = await toBlob(canvas, 'image/jpeg', JPEG_QUALITY)
    if (!jpeg) throw new ImageError('decode')
    return jpeg
  } finally {
    d.close()
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })
}
