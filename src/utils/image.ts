import type { EditorMessages, ImageUploadConfig, ImageUploadError } from '../types'

/**
 * التحقق المسبق من صيغة الملف وحجمه وفق إعدادات imageConfig.
 * يُرجع خطأً منسقًا أو null عند نجاح التحقق.
 */
export function validateImageFile(
  file: File,
  config: ImageUploadConfig | undefined,
  messages: EditorMessages,
): ImageUploadError | null {
  const cfg = config ?? {}
  const accept = cfg.accept ?? 'image/*'
  const patterns = accept
    .split(',')
    .map((pattern) => pattern.trim().toLowerCase())
    .filter(Boolean)

  const type = (file.type || '').toLowerCase()
  const okType = patterns.some((pattern) => {
    if (pattern === '*' || pattern === '*/*') return true
    if (pattern.endsWith('/*')) return type.startsWith(pattern.slice(0, -1))
    if (pattern.startsWith('.')) return file.name.toLowerCase().endsWith(pattern)
    return type === pattern
  })

  if (!okType) {
    return { code: 'type', message: messages.image.errors.type, file }
  }

  const maxMB = cfg.maxSizeMB
  if (typeof maxMB === 'number' && maxMB > 0 && file.size > maxMB * 1024 * 1024) {
    return { code: 'size', message: messages.image.errors.size, file }
  }

  return null
}

/** تحويل ملف إلى Data URL (يُستخدم عند عدم توفر دالة رفع مخصصة) */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

/** استخراج ملفات الصور من DataTransfer (اللصق أو السحب والإفلات) */
export function imageFilesFromDataTransfer(
  dataTransfer: DataTransfer | null | undefined,
): File[] {
  if (!dataTransfer) return []
  return Array.from(dataTransfer.files ?? []).filter((file) =>
    (file.type || '').startsWith('image/'),
  )
}

/** مفتاح بسيط لكشف الرفع المكرر لنفس الملف أثناء الجلسة */
export function uploadKeyOf(file: File): string {
  return `${file.name}|${file.size}|${file.lastModified}`
}
