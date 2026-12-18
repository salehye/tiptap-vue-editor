import './styles/editor.css'

// المكونات
export { default as RichTextEditor } from './components/RichTextEditor.vue'
export { default as EditorToolbar } from './components/EditorToolbar.vue'
export { default as ResponsiveImageModal } from './components/ResponsiveImageModal.vue'
export { default as ResponsivePictureView } from './components/ResponsivePictureView.vue'

// الإضافات
export { ResponsivePicture, type ResponsivePictureOptions } from './extensions/responsive-picture'

// الأنواع والسياق الداخلي
export type {
  EditorChangePayload,
  EditorDir,
  EditorLocaleKey,
  EditorMessages,
  ImageUploadConfig,
  ImageUploadError,
  ResponsiveImageData,
  ResponsivePictureAttrs,
  RichTextEditorExposed,
  TevEditorContext,
  ToolName,
} from './types'
export { TEV_EDITOR_CONTEXT } from './types'

// الترجمة واتجاهات اللغات
export {
  arMessages,
  builtinLocales,
  enMessages,
  getLangDirection,
  getLangName,
  mergeMessages,
  RTL_LANGUAGES,
} from './locales'
