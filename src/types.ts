import type { InjectionKey, Ref } from 'vue'
import type { Editor } from '@tiptap/vue-3'

/** اتجاه واجهة المحرر أو المحتوى */
export type EditorDir = 'rtl' | 'ltr'

/** اللغات المدمجة لترجمة الواجهة */
export type EditorLocaleKey = 'ar' | 'en'

/** قاموس ترجمة واجهة المحرر والنصوص الإرشادية */
export interface EditorMessages {
  /** اتجاه واجهة المحرر */
  dir?: EditorDir
  /** أسماء عرض اللغات في تبويبات المحرر */
  langNames?: Record<string, string>
  /** النص الإرشادي الافتراضي عند فراغ المحرر */
  placeholder?: string
  toolbar: {
    undo: string
    redo: string
    heading1: string
    heading2: string
    heading3: string
    bold: string
    italic: string
    underline: string
    strike: string
    code: string
    blockquote: string
    bulletList: string
    orderedList: string
    alignLeft: string
    alignCenter: string
    alignRight: string
    link: string
    linkUrl: string
    linkInsert: string
    linkRemove: string
    color: string
    colorReset: string
    highlight: string
    highlightNone: string
    clearFormat: string
    image: string
    imageUrl: string
    imageUrlInsert: string
    responsiveImage: string
    table: string
    tableInsert: string
    tableRows: string
    tableColumns: string
    tableAddRow: string
    tableAddColumn: string
    tableDeleteRow: string
    tableDeleteColumn: string
    tableDelete: string
  }
  image: {
    uploading: string
    uploadButton: string
    dropHint: string
    errors: {
      type: string
      size: string
      duplicate: string
      upload: string
      unknown: string
    }
  }
  responsiveImage: {
    title: string
    edit: string
    mobileSrc: string
    desktopSrc: string
    alt: string
    altPlaceholder: string
    breakpoint: string
    breakpointHint: string
    previewMode: string
    previewAuto: string
    previewMobile: string
    previewDesktop: string
    save: string
    cancel: string
    remove: string
    empty: string
  }
}

/** أسماء أدوات شريط الأدوات (تُستخدم مع hiddenTools / allowedTools) */
export type ToolName =
  | 'undo'
  | 'redo'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'code'
  | 'blockquote'
  | 'bulletList'
  | 'orderedList'
  | 'alignLeft'
  | 'alignCenter'
  | 'alignRight'
  | 'link'
  | 'color'
  | 'highlight'
  | 'clearFormat'
  | 'image'
  | 'responsiveImage'
  | 'table'

/** خطأ أثناء معالجة أو رفع الصورة */
export interface ImageUploadError {
  code: 'type' | 'size' | 'duplicate' | 'upload' | 'unknown'
  message: string
  file?: File
}

/** إعدادات رفع وإدارة الصور */
export interface ImageUploadConfig {
  /**
   * دالة رفع مخصصة تُرجع رابط الصورة النهائي (على الخادم مثلًا).
   * عند عدم توفيرها تُدرج الصور الملتصقة أو المسحوبة كـ Data URL.
   */
  upload?: (file: File) => Promise<string>
  /** صيغ الملفات المسموحة (بنفس صيغة accept في input[type=file]) */
  accept?: string
  /** الحد الأقصى لحجم الملف بالميغابايت */
  maxSizeMB?: number
  /** خصائص افتراضية تُطبق على كل الصور المدرجة */
  defaultAttributes?: {
    class?: string
    loading?: 'lazy' | 'eager'
    alt?: string
  }
  /** يُستدعى عند أي خطأ في التحقق أو الرفع */
  onError?: (error: ImageUploadError) => void
}

/** بيانات صورة متجاوبة (جوال + شاشات كبيرة) */
export interface ResponsiveImageData {
  mobileSrc?: string | null
  desktopSrc?: string | null
  alt?: string | null
  breakpointPx?: number
}

/** خصائص عقدة الصورة المتجاوبة داخل المستند */
export interface ResponsivePictureAttrs {
  mobileSrc: string | null
  desktopSrc: string | null
  alt: string | null
  breakpointPx: number
  /** وضع المعاينة داخل المحرر فقط (لا يُسلسل إلى HTML) */
  previewMode?: 'auto' | 'mobile' | 'desktop'
}

/** حمولة حدث change: المحتوى مفصولاً حسب اللغة */
export interface EditorChangePayload {
  /** اللغة النشطة لحظة الانبعاث */
  activeLang: string
  /** HTML للغة النشطة */
  html: string
  /** HTML مفصولاً حسب اللغة */
  byLang: Record<string, string>
  /** محتوى JSON (ProseMirror) مفصولاً حسب اللغة */
  jsonByLang: Record<string, unknown>
}

/** سياق داخلي مشترك بين المحرر ومكوناته (NodeView، النافذة المنبثقة) */
export interface TevEditorContext {
  isEditable: Ref<boolean>
  messages: Ref<EditorMessages>
  imageConfig: Ref<ImageUploadConfig | undefined>
  openResponsiveImageEditor: (
    initial: ResponsiveImageData | null,
    onSave: ((data: ResponsiveImageData) => void) | null,
  ) => void
}

/** مفتاح تمرير السياق الداخلي عبر provide/inject */
export const TEV_EDITOR_CONTEXT: InjectionKey<TevEditorContext> = Symbol(
  'TiptapEditorVueContext',
)

/** الواجهة المكشوفة من مكوّن RichTextEditor عبر ref */
export interface RichTextEditorExposed {
  editor: Ref<Editor | undefined>
  focus: (position?: 'start' | 'end' | 'all' | number | null) => void
  blur: () => void
  clear: () => void
  reset: () => void
  getHTML: (lang?: string) => string
  getJSON: (lang?: string) => Record<string, unknown> | null
  setContent: (html: string, lang?: string) => void
  setActiveLang: (lang: string) => void
}
