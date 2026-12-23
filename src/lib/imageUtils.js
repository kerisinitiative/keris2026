const SKIP_TYPES = new Set(['image/svg+xml', 'image/gif'])

function getExtension(filename = '') {
  const parts = filename.split('.')
  return parts.length > 1 ? parts.pop().toLowerCase() : 'jpg'
}

async function loadImageSource(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close?.(),
      }
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => resolve({
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => URL.revokeObjectURL(url),
    })
    img.onerror = (err) => {
      URL.revokeObjectURL(url)
      reject(err)
    }
    img.src = url
  })
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality)
  })
}

export async function compressImageToWebP(
  file,
  { maxWidth = 900, maxHeight = 1200, quality = 0.82 } = {}
) {
  const originalExt = getExtension(file?.name)
  const fallback = {
    blob: file,
    ext: originalExt,
    contentType: file?.type || 'application/octet-stream',
  }

  if (!file || !file.type?.startsWith('image/') || SKIP_TYPES.has(file.type)) {
    return fallback
  }

  let loaded = null
  try {
    loaded = await loadImageSource(file)
    const { source, width, height } = loaded
    if (!width || !height) return fallback

    const scale = Math.min(1, maxWidth / width, maxHeight / height)
    const targetW = Math.max(1, Math.round(width * scale))
    const targetH = Math.max(1, Math.round(height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d')
    if (!ctx) return fallback

    ctx.drawImage(source, 0, 0, targetW, targetH)

    let blob = await canvasToBlob(canvas, 'image/webp', quality)
    let ext = 'webp'
    let contentType = 'image/webp'

    if (!blob || blob.size >= file.size) {
      const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', quality)
      if (jpegBlob && jpegBlob.size < file.size) {
        blob = jpegBlob
        ext = 'jpg'
        contentType = 'image/jpeg'
      } else {
        return fallback
      }
    }

    return { blob, ext, contentType }
  } catch {
    return fallback
  } finally {
    loaded?.cleanup?.()
  }
}
