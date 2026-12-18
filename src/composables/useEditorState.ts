import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import type { Editor } from '@tiptap/vue-3'

/** لقطة حالة المحرر التي يحتاجها شريط الأدوات والقائمة العائمة */
export interface EditorSnapshot {
  canUndo: boolean
  canRedo: boolean
  h1: boolean
  h2: boolean
  h3: boolean
  bold: boolean
  italic: boolean
  underline: boolean
  strike: boolean
  code: boolean
  blockquote: boolean
  bulletList: boolean
  orderedList: boolean
  alignLeft: boolean
  alignCenter: boolean
  alignRight: boolean
  link: boolean
  linkHref: string
  color: string
  highlight: boolean
  highlightColor: string
  table: boolean
}

const EMPTY_SNAPSHOT: EditorSnapshot = {
  canUndo: false,
  canRedo: false,
  h1: false,
  h2: false,
  h3: false,
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  code: false,
  blockquote: false,
  bulletList: false,
  orderedList: false,
  alignLeft: false,
  alignCenter: false,
  alignRight: false,
  link: false,
  linkHref: '',
  color: '',
  highlight: false,
  highlightColor: '',
  table: false,
}

/** بناء لقطة حالة من محرر نشط */
export function takeEditorSnapshot(editor: Editor): EditorSnapshot {
  return {
    canUndo: editor.can().undo(),
    canRedo: editor.can().redo(),
    h1: editor.isActive('heading', { level: 1 }),
    h2: editor.isActive('heading', { level: 2 }),
    h3: editor.isActive('heading', { level: 3 }),
    bold: editor.isActive('bold'),
    italic: editor.isActive('italic'),
    underline: editor.isActive('underline'),
    strike: editor.isActive('strike'),
    code: editor.isActive('code'),
    blockquote: editor.isActive('blockquote'),
    bulletList: editor.isActive('bulletList'),
    orderedList: editor.isActive('orderedList'),
    alignLeft: editor.isActive({ textAlign: 'left' }),
    alignCenter: editor.isActive({ textAlign: 'center' }),
    alignRight: editor.isActive({ textAlign: 'right' }),
    link: editor.isActive('link'),
    linkHref: String(editor.getAttributes('link').href ?? ''),
    color: String(editor.getAttributes('textStyle').color ?? ''),
    highlight: editor.isActive('highlight'),
    highlightColor: String(editor.getAttributes('highlight').color ?? ''),
    table: editor.isActive('table'),
  }
}

/**
 * إبقاء اللقطة محدثة عبر الاستماع لحدث transaction في المحرر.
 * تعيد Ref قابلًا للمراقبة تُستخدم في شريط الأدوات والقائمة العائمة.
 */
export function useEditorState(editor: Ref<Editor | undefined>): Ref<EditorSnapshot> {
  const snapshot = ref<EditorSnapshot>({ ...EMPTY_SNAPSHOT })

  let active: Editor | undefined
  const onTransaction = () => {
    if (active) snapshot.value = takeEditorSnapshot(active)
  }

  const bind = (next?: Editor) => {
    if (active && active !== next) active.off('transaction', onTransaction)
    active = next
    if (active) {
      active.on('transaction', onTransaction)
      snapshot.value = takeEditorSnapshot(active)
    }
  }

  watch(editor, bind, { immediate: true })

  onBeforeUnmount(() => {
    active?.off('transaction', onTransaction)
  })

  return snapshot
}
