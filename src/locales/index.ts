import type { EditorDir, EditorLocaleKey, EditorMessages } from '../types'

/** الترجمة الإنجليزية (الافتراضية) */
export const enMessages: EditorMessages = {
  dir: 'ltr',
  langNames: {
    ar: 'Arabic',
    en: 'English',
    fr: 'French',
    es: 'Spanish',
    de: 'German',
    tr: 'Turkish',
    ru: 'Russian',
    fa: 'Persian',
    ur: 'Urdu',
    he: 'Hebrew',
    it: 'Italian',
    pt: 'Portuguese',
    zh: 'Chinese',
    hi: 'Hindi',
    id: 'Indonesian',
  },
  placeholder: 'Start writing…',
  toolbar: {
    undo: 'Undo',
    redo: 'Redo',
    heading1: 'Heading 1',
    heading2: 'Heading 2',
    heading3: 'Heading 3',
    bold: 'Bold',
    italic: 'Italic',
    underline: 'Underline',
    strike: 'Strikethrough',
    code: 'Inline code',
    blockquote: 'Blockquote',
    bulletList: 'Bullet list',
    orderedList: 'Numbered list',
    alignLeft: 'Align left',
    alignCenter: 'Align center',
    alignRight: 'Align right',
    link: 'Link',
    linkUrl: 'Link URL',
    linkInsert: 'Apply',
    linkRemove: 'Remove link',
    color: 'Text color',
    colorReset: 'Default color',
    highlight: 'Highlight',
    highlightNone: 'No highlight',
    clearFormat: 'Clear formatting',
    image: 'Insert image',
    imageUrl: 'Image URL',
    imageUrlInsert: 'Insert',
    responsiveImage: 'Responsive image (mobile / desktop)',
    table: 'Table',
    tableInsert: 'Insert table',
    tableRows: 'Rows',
    tableColumns: 'Columns',
    tableAddRow: 'Add row',
    tableAddColumn: 'Add column',
    tableDeleteRow: 'Delete row',
    tableDeleteColumn: 'Delete column',
    tableDelete: 'Delete table',
  },
  image: {
    uploading: 'Uploading…',
    uploadButton: 'Upload',
    dropHint: 'You can also paste or drop images directly into the editor.',
    errors: {
      type: 'Unsupported file type.',
      size: 'File is larger than the allowed size.',
      duplicate: 'This file is already being uploaded.',
      upload: 'Image upload failed.',
      unknown: 'An unexpected error occurred while processing the image.',
    },
  },
  responsiveImage: {
    title: 'Responsive image',
    edit: 'Edit responsive image',
    mobileSrc: 'Mobile image URL',
    desktopSrc: 'Desktop image URL',
    alt: 'Alternative text (alt)',
    altPlaceholder: 'Describe the image…',
    breakpoint: 'Breakpoint (px)',
    breakpointHint:
      'On screens wider than this value the desktop image is shown; on smaller screens the mobile image is used.',
    previewMode: 'Preview mode',
    previewAuto: 'Auto',
    previewMobile: 'Mobile',
    previewDesktop: 'Desktop',
    save: 'Save',
    cancel: 'Cancel',
    remove: 'Remove image',
    empty: 'Responsive image',
  },
}

/** الترجمة العربية */
export const arMessages: EditorMessages = {
  dir: 'rtl',
  langNames: {
    ar: 'العربية',
    en: 'الإنجليزية',
    fr: 'الفرنسية',
    es: 'الإسبانية',
    de: 'الألمانية',
    tr: 'التركية',
    ru: 'الروسية',
    fa: 'الفارسية',
    ur: 'الأردية',
    he: 'العبرية',
    it: 'الإيطالية',
    pt: 'البرتغالية',
    zh: 'الصينية',
    hi: 'الهندية',
    id: 'الإندونيسية',
  },
  placeholder: 'ابدأ الكتابة…',
  toolbar: {
    undo: 'تراجع',
    redo: 'إعادة',
    heading1: 'عنوان 1',
    heading2: 'عنوان 2',
    heading3: 'عنوان 3',
    bold: 'عريض',
    italic: 'مائل',
    underline: 'تسطير',
    strike: 'يتوسطه خط',
    code: 'كود مضمّن',
    blockquote: 'اقتباس',
    bulletList: 'قائمة نقطية',
    orderedList: 'قائمة مرقمة',
    alignLeft: 'محاذاة لليسار',
    alignCenter: 'توسيط',
    alignRight: 'محاذاة لليمين',
    link: 'رابط',
    linkUrl: 'رابط URL',
    linkInsert: 'تطبيق',
    linkRemove: 'إزالة الرابط',
    color: 'لون النص',
    colorReset: 'اللون الافتراضي',
    highlight: 'تمييز',
    highlightNone: 'بدون تمييز',
    clearFormat: 'إزالة التنسيق',
    image: 'إدراج صورة',
    imageUrl: 'رابط الصورة',
    imageUrlInsert: 'إدراج',
    responsiveImage: 'صورة متجاوبة (جوال / شاشات كبيرة)',
    table: 'جدول',
    tableInsert: 'إدراج جدول',
    tableRows: 'الصفوف',
    tableColumns: 'الأعمدة',
    tableAddRow: 'إضافة صف',
    tableAddColumn: 'إضافة عمود',
    tableDeleteRow: 'حذف الصف',
    tableDeleteColumn: 'حذف العمود',
    tableDelete: 'حذف الجدول',
  },
  image: {
    uploading: 'جارٍ الرفع…',
    uploadButton: 'رفع',
    dropHint: 'يمكنك أيضًا لصق الصور أو سحبها وإفلاتها داخل المحرر مباشرة.',
    errors: {
      type: 'نوع الملف غير مدعوم.',
      size: 'حجم الملف أكبر من الحد المسموح.',
      duplicate: 'هذا الملف قيد الرفع بالفعل.',
      upload: 'فشل رفع الصورة.',
      unknown: 'حدث خطأ غير متوقع أثناء معالجة الصورة.',
    },
  },
  responsiveImage: {
    title: 'صورة متجاوبة',
    edit: 'تعديل الصورة المتجاوبة',
    mobileSrc: 'رابط صورة الجوال',
    desktopSrc: 'رابط صورة الشاشات الكبيرة',
    alt: 'النص البديل (alt)',
    altPlaceholder: 'وصف الصورة…',
    breakpoint: 'نقطة الكسر (px)',
    breakpointHint:
      'على الشاشات الأعرض من هذه القيمة تُعرض صورة الشاشات الكبيرة، وعلى الشاشات الأصغر تُستخدم صورة الجوال.',
    previewMode: 'وضع المعاينة',
    previewAuto: 'تلقائي',
    previewMobile: 'جوال',
    previewDesktop: 'شاشات كبيرة',
    save: 'حفظ',
    cancel: 'إلغاء',
    remove: 'إزالة الصورة',
    empty: 'صورة متجاوبة',
  },
}

/** الترجمات المدمجة */
export const builtinLocales: Record<EditorLocaleKey, EditorMessages> = {
  ar: arMessages,
  en: enMessages,
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function deepMerge(base: unknown, patch: unknown): unknown {
  if (isPlainObject(base) && isPlainObject(patch)) {
    const out: Record<string, unknown> = { ...base }
    for (const key of Object.keys(patch)) {
      out[key] = deepMerge(base[key], patch[key])
    }
    return out
  }
  return patch === undefined ? base : patch
}

/**
 * تحويل قيمة خاصية locale إلى قاموس ترجمة كامل.
 * - 'ar' أو 'en': ترجمة مدمجة.
 * - كائن جزئي: يُدمج فوق الترجمة الإنجليزية الافتراضية.
 */
export function mergeMessages(
  custom?: EditorLocaleKey | Partial<EditorMessages> | null,
): EditorMessages {
  if (!custom) return enMessages
  if (typeof custom === 'string') return builtinLocales[custom] ?? enMessages
  return deepMerge(enMessages, custom) as EditorMessages
}

/** اللغات المكتوبة من اليمين إلى اليسار */
export const RTL_LANGUAGES = ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'ckb', 'yi']

/** استنتاج اتجاه لغة المحتوى من رمزها */
export function getLangDirection(lang: string): EditorDir {
  const base = lang.toLowerCase().split('-')[0] ?? lang.toLowerCase()
  return RTL_LANGUAGES.includes(base) ? 'rtl' : 'ltr'
}

/** اسم عرض اللغة مع التراجع إلى رمزها */
export function getLangName(lang: string, langNames?: Record<string, string>): string {
  return langNames?.[lang] ?? enMessages.langNames?.[lang] ?? lang
}
