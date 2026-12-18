import { DOMParser as ProseMirrorDOMParser, type Schema } from '@tiptap/pm/model'

/**
 * تحويل HTML إلى JSON (ProseMirror) بناءً على مخطط المحرر الحالي.
 * يُستخدم لملء jsonByLang للغات غير النشطة، ويعمل في المتصفح فقط (يعيد null في SSR).
 */
export function htmlToJson(html: string, schema: Schema): Record<string, unknown> | null {
  if (!html) return null
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') return null
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const node = ProseMirrorDOMParser.fromSchema(schema).parse(doc.body)
    const json = node.toJSON()
    return typeof json === 'object' && json !== null ? (json as Record<string, unknown>) : null
  } catch {
    return null
  }
}
