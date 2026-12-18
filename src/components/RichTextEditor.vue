<script setup lang="ts">
import { computed, onBeforeUnmount, provide, ref, watch } from 'vue'
import { BubbleMenu, EditorContent, useEditor } from '@tiptap/vue-3'
import type { Editor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import TextStyle from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableHeader from '@tiptap/extension-table-header'
import TableCell from '@tiptap/extension-table-cell'
import type { Extensions } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { ResponsivePicture } from '../extensions/responsive-picture'
import EditorToolbar from './EditorToolbar.vue'
import ResponsiveImageModal from './ResponsiveImageModal.vue'
import { useEditorState } from '../composables/useEditorState'
import {
  fileToDataUrl,
  imageFilesFromDataTransfer,
  uploadKeyOf,
  validateImageFile,
} from '../utils/image'
import { htmlToJson } from '../utils/html'
import { getLangDirection, getLangName, mergeMessages } from '../locales'
import {
  TEV_EDITOR_CONTEXT,
  type EditorChangePayload,
  type EditorDir,
  type EditorLocaleKey,
  type EditorMessages,
  type ImageUploadConfig,
  type ImageUploadError,
  type ResponsiveImageData,
  type RichTextEditorExposed,
  type ToolName,
  type TevEditorContext,
} from '../types'
import {
  BoldIcon,
  CodeIcon,
  EraserIcon,
  HighlighterIcon,
  ItalicIcon,
  StrikeIcon,
  UnderlineIcon,
  type EditorIcon,
} from './icons'

interface Props {
  /** HTML واحد، أو كائن محتوى لكل لغة مثل { ar: '...', en: '...' } */
  modelValue?: string | Record<string, string>
  /** قائمة اللغات؛ أكثر من لغة تفعّل وضع المحتوى متعدد اللغات وتبويباته */
  langs?: string[]
  /** اللغة النشطة ابتداءً (افتراضيًا أول لغة في langs) */
  defaultLang?: string
  /** أسماء عرض اللغات في التبويبات (تتجاوز قاموس الترجمة) */
  langNames?: Record<string, string>
  /** فرض اتجاه المحتوى؛ افتراضيًا يُستنتج من اللغة النشطة */
  dir?: EditorDir
  /** ترجمة الواجهة: 'ar' أو 'en' أو قاموس مخصص يُدمج فوق الإنجليزية */
  locale?: EditorLocaleKey | Partial<EditorMessages>
  /** نص إرشادي واحد أو نص لكل لغة */
  placeholder?: string | Record<string, string>
  /** وضع القراءة فقط */
  editable?: boolean
  showToolbar?: boolean
  showBubbleMenu?: boolean
  /** إظهار تبويبات اللغات؛ افتراضيًا تظهر تلقائيًا عند تعدد اللغات */
  showLangTabs?: boolean
  /** أدوات تُخفى من شريط الأدوات */
  hiddenTools?: ToolName[]
  /** عند تمريرها تظهر هذه الأدوات فقط في شريط الأدوات */
  allowedTools?: ToolName[]
  enableTextAlign?: boolean
  enableColor?: boolean
  enableHighlight?: boolean
  enableTables?: boolean
  enableImages?: boolean
  /** إظهار زر الصورة المتجاوبة (العقدة نفسها تبقى مدعومة في المحتوى) */
  enableResponsiveImage?: boolean
  /** إعدادات رفع وإدارة الصور */
  imageConfig?: ImageUploadConfig
  /** إضافات Tiptap مخصصة تُضاف إلى الإضافات المدمجة */
  extraExtensions?: Extensions
  /** نقطة الكسر الافتراضية للصورة المتجاوبة (px) */
  defaultBreakpointPx?: number
  minHeight?: string
  maxHeight?: string
  id?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  langs: () => ['en'],
  defaultLang: undefined,
  langNames: undefined,
  dir: undefined,
  locale: undefined,
  placeholder: undefined,
  editable: true,
  showToolbar: true,
  showBubbleMenu: true,
  showLangTabs: undefined,
  hiddenTools: () => [],
  allowedTools: () => [],
  enableTextAlign: true,
  enableColor: true,
  enableHighlight: true,
  enableTables: true,
  enableImages: true,
  enableResponsiveImage: true,
  imageConfig: undefined,
  extraExtensions: undefined,
  defaultBreakpointPx: 768,
  minHeight: '180px',
  maxHeight: undefined,
  id: undefined,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | Record<string, string>): void
  (e: 'change', payload: EditorChangePayload): void
  (e: 'image-error', error: ImageUploadError): void
  (e: 'image-upload-start', payload: { file: File }): void
  (e: 'image-uploaded', payload: { file: File; src: string }): void
}>()

/* ------- الحالة العامة ------- */

const multiLang = computed(() => props.langs.length > 1)

const activeLang = ref<string>(
  props.defaultLang && props.langs.includes(props.defaultLang)
    ? props.defaultLang
    : (props.langs[0] ?? 'en'),
)

/** HTML لكل لغة */
const contentByLang = ref<Record<string, string>>({})
/** JSON لكل لغة (يُملأ عند التهيئة وعند تبديل اللغات) */
const jsonByLang = ref<Record<string, unknown>>({})

const messages = computed<EditorMessages>(() => mergeMessages(props.locale))
const uiDir = computed<EditorDir>(() => messages.value.dir ?? 'ltr')
const contentDir = computed<EditorDir>(() => props.dir ?? getLangDirection(activeLang.value))
const editableRef = ref(props.editable)

const showLangTabsBar = computed(() => multiLang.value && (props.showLangTabs ?? true))

function langLabel(lang: string): string {
  return props.langNames?.[lang] ?? getLangName(lang, messages.value.langNames)
}

function placeholderFor(lang: string): string {
  const p = props.placeholder
  if (typeof p === 'string') return p
  if (p && typeof p === 'object') return p[lang] ?? (messages.value.placeholder ?? '')
  return messages.value.placeholder ?? ''
}

function normalizeRecordInput(val: string | Record<string, string> | undefined): Record<string, string> {
  const rec: Record<string, string> = {}
  for (const lang of props.langs) rec[lang] = ''
  if (typeof val === 'string') {
    rec[activeLang.value] = val
  } else if (val && typeof val === 'object') {
    for (const lang of props.langs) rec[lang] = typeof val[lang] === 'string' ? val[lang] : ''
  }
  return rec
}

/* ------- الإضافات ------- */

function buildImageExtension(defaults?: ImageUploadConfig['defaultAttributes']) {
  return Image.extend({
    addAttributes() {
      return {
        ...(this.parent?.() ?? {}),
        loading: {
          default: defaults?.loading ?? null,
          parseHTML: (element) => element.getAttribute('loading'),
          renderHTML: (attributes) => (attributes.loading ? { loading: attributes.loading } : {}),
        },
        class: {
          default: defaults?.class ?? null,
          parseHTML: (element) => element.getAttribute('class'),
          renderHTML: (attributes) => (attributes.class ? { class: attributes.class } : {}),
        },
        dataUploading: {
          default: null,
          parseHTML: () => null,
          rendered: false,
        },
      }
    },
    /**
     * إضافة سمة data-uploading إلى عنصر الصورة في DOM أثناء الرفع فقط،
     * عبر Node Decoration بدل renderHTML حتى تبقى HTML المحفوظة نظيفة.
     */
    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: new PluginKey('tevImageUploading'),
          props: {
            decorations(state) {
              const decorations: Decoration[] = []
              state.doc.descendants((node, pos) => {
                if (node.type.name === 'image' && node.attrs.dataUploading) {
                  decorations.push(
                    Decoration.node(pos, pos + node.nodeSize, { 'data-uploading': '' }),
                  )
                }
              })
              return DecorationSet.create(state.doc, decorations)
            },
          },
        }),
      ]
    },
  }).configure({ inline: false, allowBase64: true })
}

function buildExtensions(): Extensions {
  const exts: Extensions = []
  exts.push(StarterKit.configure({ heading: { levels: [1, 2, 3] } }))
  exts.push(Underline)
  if (props.enableTextAlign) {
    exts.push(TextAlign.configure({ types: ['heading', 'paragraph'] }))
  }
  if (props.enableColor) {
    exts.push(TextStyle)
    exts.push(Color)
  }
  if (props.enableHighlight) {
    exts.push(Highlight.configure({ multicolor: true }))
  }
  exts.push(
    Link.configure({
      openOnClick: false,
      autolink: true,
      HTMLAttributes: { rel: 'noopener noreferrer nofollow' },
    }),
  )
  if (props.enableTables) {
    exts.push(Table.configure({ resizable: true }), TableRow, TableHeader, TableCell)
  }
  if (props.enableImages) {
    exts.push(buildImageExtension(props.imageConfig?.defaultAttributes))
  }
  exts.push(ResponsivePicture)
  exts.push(Placeholder.configure({ placeholder: () => placeholderFor(activeLang.value) }))
  if (props.extraExtensions && props.extraExtensions.length > 0) {
    exts.push(...props.extraExtensions)
  }
  return exts
}

/* ------- إنشاء المحرر ------- */

contentByLang.value = normalizeRecordInput(props.modelValue)
const initialHtml = contentByLang.value[activeLang.value] ?? ''

const editor = useEditor({
  content: initialHtml,
  editable: props.editable,
  extensions: buildExtensions(),
  editorProps: {
    attributes: {
      class: 'tev-content',
      'aria-multiline': 'true',
    },
    handlePaste: (_view, event) => {
      if (!props.enableImages) return false
      const files = imageFilesFromDataTransfer(event.clipboardData)
      if (files.length === 0) return false
      void processImageFiles(files)
      return true
    },
    handleDrop: (view, event, _slice, moved) => {
      if (moved || !props.enableImages) return false
      const files = imageFilesFromDataTransfer(event.dataTransfer)
      if (files.length === 0) return false
      const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos
      void processImageFiles(files, pos)
      return true
    },
  },
  onUpdate: () => {
    emitUpdate()
  },
})

const snapshot = useEditorState(editor)

onBeforeUnmount(() => {
  const e = editor.value
  if (e && !e.isDestroyed) e.destroy()
})

/* تهيئة jsonByLang لكل اللغات عند جاهزية المحرر */
watch(
  editor,
  (e) => {
    if (!e) return
    const next: Record<string, unknown> = {}
    for (const lang of props.langs) {
      next[lang] =
        lang === activeLang.value
          ? (e.getJSON() as Record<string, unknown>)
          : htmlToJson(contentByLang.value[lang] ?? '', e.schema)
    }
    jsonByLang.value = next
  },
  { immediate: true },
)

/* ------- الإصدار والتحديث (v-model متعدد اللغات) ------- */

let lastEmitted: string | Record<string, string> | undefined

function emitUpdate() {
  const e = editor.value
  if (!e) return
  const html = e.getHTML()
  const activeJson = e.getJSON() as Record<string, unknown>

  const byLang: Record<string, string> = {}
  const jsonOut: Record<string, unknown> = {}
  for (const lang of props.langs) {
    byLang[lang] = lang === activeLang.value ? html : (contentByLang.value[lang] ?? '')
    jsonOut[lang] =
      lang === activeLang.value
        ? activeJson
        : (jsonByLang.value[lang] ?? htmlToJson(byLang[lang], e.schema))
  }

  contentByLang.value = { ...contentByLang.value, [activeLang.value]: html }
  jsonByLang.value = { ...jsonByLang.value, [activeLang.value]: activeJson }

  lastEmitted = multiLang.value ? { ...byLang } : html
  emit('update:modelValue', lastEmitted)
  emit('change', {
    activeLang: activeLang.value,
    html,
    byLang,
    jsonByLang: jsonOut,
  })
}

/** مزامنة المحتوى مع القيمة القادمة من الخارج (تشمل إعادة التعيين) */
function syncFromProps(force = false) {
  const e = editor.value
  if (!e) return

  if (multiLang.value) {
    const rec =
      typeof props.modelValue === 'string'
        ? { [activeLang.value]: props.modelValue }
        : normalizeRecordInput(props.modelValue)

    let needsUpdate = force
    if (!needsUpdate) {
      const activeHtml = e.getHTML()
      for (const lang of props.langs) {
        const current = lang === activeLang.value ? activeHtml : (contentByLang.value[lang] ?? '')
        if ((rec[lang] ?? '') !== current) {
          needsUpdate = true
          break
        }
      }
    }
    if (!needsUpdate) return

    const nextContent = { ...contentByLang.value }
    const nextJson = { ...jsonByLang.value }
    for (const lang of props.langs) {
      nextContent[lang] = rec[lang] ?? ''
      nextJson[lang] = htmlToJson(nextContent[lang], e.schema)
    }
    contentByLang.value = nextContent
    jsonByLang.value = nextJson
    e.commands.setContent(nextContent[activeLang.value] ?? '')
  } else {
    const html =
      typeof props.modelValue === 'string'
        ? props.modelValue
        : (props.modelValue?.[activeLang.value] ?? '')
    if (!force && html === e.getHTML()) return
    e.commands.setContent(html)
    contentByLang.value = { ...contentByLang.value, [activeLang.value]: html }
    jsonByLang.value = { ...jsonByLang.value, [activeLang.value]: htmlToJson(html, e.schema) }
  }
}

watch(() => props.modelValue, () => syncFromProps(), { deep: true })

/* ------- تبديل اللغات ------- */

function switchLang(lang: string) {
  const e = editor.value
  if (!e || !props.langs.includes(lang) || lang === activeLang.value) return

  const currentHtml = e.getHTML()
  contentByLang.value = { ...contentByLang.value, [activeLang.value]: currentHtml }
  jsonByLang.value = { ...jsonByLang.value, [activeLang.value]: e.getJSON() as Record<string, unknown> }

  activeLang.value = lang
  e.commands.setContent(contentByLang.value[lang] ?? '')
  e.view.dispatch(e.state.tr)
  emitUpdate()
}

watch(
  () => props.langs,
  (langs) => {
    const e = editor.value
    if (!e || langs.length === 0) return
    const next = { ...contentByLang.value }
    for (const lang of langs) {
      if (!(lang in next)) next[lang] = ''
    }
    contentByLang.value = next
    if (!langs.includes(activeLang.value)) {
      activeLang.value = langs[0] ?? activeLang.value
      e.commands.setContent(next[activeLang.value] ?? '')
      emitUpdate()
    }
  },
)

/* ------- القراءة فقط ------- */

watch(
  () => props.editable,
  (value) => {
    editableRef.value = value
    editor.value?.setEditable(value)
  },
)

/* ------- رفع ومعالجة الصور ------- */

const uploadingKeys = new Set<string>()

function reportImageError(error: ImageUploadError) {
  emit('image-error', error)
  props.imageConfig?.onError?.(error)
}

function findImageNodesBySrc(e: Editor, src: string): { pos: number; node: ProseMirrorNode }[] {
  const matches: { pos: number; node: ProseMirrorNode }[] = []
  e.state.doc.descendants((node, pos) => {
    if (node.type.name === 'image' && node.attrs.src === src) {
      matches.push({ pos, node })
    }
    return true
  })
  return matches
}

function insertImageNode(src: string, file: File, pos: number | undefined, uploading: boolean) {
  const e = editor.value
  if (!e) return
  const defaults = props.imageConfig?.defaultAttributes ?? {}
  const node = {
    type: 'image',
    attrs: {
      src,
      alt: defaults.alt ?? file.name,
      class: defaults.class ?? null,
      loading: defaults.loading ?? null,
      dataUploading: uploading ? true : null,
    },
  }
  if (pos !== undefined) {
    e.chain().insertContentAt(pos, node).run()
  } else {
    e.chain().focus().insertContent(node).run()
  }
}

function replaceImageSrc(oldSrc: string, newSrc: string) {
  const e = editor.value
  if (!e) return
  const match = findImageNodesBySrc(e, oldSrc)[0]
  if (!match) return
  const tr = e.state.tr.setNodeMarkup(match.pos, undefined, {
    ...match.node.attrs,
    src: newSrc,
    dataUploading: null,
  })
  e.view.dispatch(tr)
}

function removeImageBySrc(src: string) {
  const e = editor.value
  if (!e) return
  const match = findImageNodesBySrc(e, src)[0]
  if (!match) return
  e.view.dispatch(e.state.tr.delete(match.pos, match.pos + match.node.nodeSize))
}

async function uploadOneImage(file: File, pos?: number) {
  const messagesNow = messages.value
  const cfg = props.imageConfig ?? {}

  const validation = validateImageFile(file, props.imageConfig, messagesNow)
  if (validation) {
    reportImageError(validation)
    return
  }

  const key = uploadKeyOf(file)
  if (uploadingKeys.has(key)) {
    reportImageError({ code: 'duplicate', message: messagesNow.image.errors.duplicate, file })
    return
  }
  uploadingKeys.add(key)
  emit('image-upload-start', { file })

  const blobUrl = URL.createObjectURL(file)
  let insertedBlob = false
  try {
    if (typeof cfg.upload === 'function') {
      // معاينة مؤقتة ثم استبدالها برابط الخادم بعد الرفع
      insertImageNode(blobUrl, file, pos, true)
      insertedBlob = true
      const uploadedUrl = await cfg.upload(file)
      if (!uploadedUrl || typeof uploadedUrl !== 'string') {
        throw new Error('Upload function returned an empty URL')
      }
      replaceImageSrc(blobUrl, uploadedUrl)
      insertedBlob = false
      emit('image-uploaded', { file, src: uploadedUrl })
    } else {
      // بدون دالة رفع: إدراج مباشر كـ Data URL
      const dataUrl = await fileToDataUrl(file)
      insertImageNode(dataUrl, file, pos, false)
      emit('image-uploaded', { file, src: dataUrl })
    }
  } catch {
    if (insertedBlob) removeImageBySrc(blobUrl)
    reportImageError({ code: 'upload', message: messagesNow.image.errors.upload, file })
  } finally {
    uploadingKeys.delete(key)
    URL.revokeObjectURL(blobUrl)
  }
}

async function processImageFiles(files: File[], pos?: number) {
  for (const file of files) {
    await uploadOneImage(file, pos)
  }
}

function onToolbarImageFile(file: File) {
  void uploadOneImage(file)
}

/* ------- الصورة المتجاوبة ------- */

const responsiveModalOpen = ref(false)
const responsiveInitial = ref<ResponsiveImageData | null>(null)
const responsiveSaver = ref<((data: ResponsiveImageData) => void) | null>(null)

function openResponsiveImageEditor(
  initial: ResponsiveImageData | null,
  onSave: ((data: ResponsiveImageData) => void) | null,
) {
  responsiveInitial.value = initial
  responsiveSaver.value = onSave
  responsiveModalOpen.value = true
}

function openNewResponsiveImage() {
  openResponsiveImageEditor(null, null)
}

function handleResponsiveSave(data: ResponsiveImageData) {
  const saver = responsiveSaver.value
  if (saver) {
    saver(data)
    responsiveSaver.value = null
  } else {
    editor.value
      ?.chain()
      .focus()
      .insertResponsivePicture({
        mobileSrc: data.mobileSrc ?? null,
        desktopSrc: data.desktopSrc ?? null,
        alt: data.alt ?? null,
        breakpointPx: data.breakpointPx,
      })
      .run()
  }
  responsiveModalOpen.value = false
}

/* ------- السياق الداخلي المشترك ------- */

provide(TEV_EDITOR_CONTEXT, {
  isEditable: editableRef,
  messages,
  imageConfig: computed(() => props.imageConfig),
  openResponsiveImageEditor,
} satisfies TevEditorContext)

/* ------- القائمة العائمة (BubbleMenu) ------- */

const imageMode = computed<'upload' | 'url'>(() =>
  typeof props.imageConfig?.upload === 'function' ? 'upload' : 'url',
)

interface BubbleTool {
  name: string
  icon: EditorIcon
  title: string
  active: boolean
  run: () => void
}

const bubbleTools = computed<BubbleTool[]>(() => {
  const s = snapshot.value
  const m = messages.value.toolbar
  return [
    { name: 'bold', icon: BoldIcon, title: m.bold, active: s.bold, run: () => { editor.value?.chain().focus().toggleBold().run() } },
    { name: 'italic', icon: ItalicIcon, title: m.italic, active: s.italic, run: () => { editor.value?.chain().focus().toggleItalic().run() } },
    { name: 'underline', icon: UnderlineIcon, title: m.underline, active: s.underline, run: () => { editor.value?.chain().focus().toggleUnderline().run() } },
    { name: 'strike', icon: StrikeIcon, title: m.strike, active: s.strike, run: () => { editor.value?.chain().focus().toggleStrike().run() } },
    { name: 'code', icon: CodeIcon, title: m.code, active: s.code, run: () => { editor.value?.chain().focus().toggleCode().run() } },
    { name: 'highlight', icon: HighlighterIcon, title: m.highlight, active: s.highlight, run: () => { editor.value?.chain().focus().toggleHighlight().run() } },
    { name: 'clearFormat', icon: EraserIcon, title: m.clearFormat, active: false, run: () => { editor.value?.chain().focus().unsetAllMarks().run() } },
  ]
})

/* ------- أسلوب منطقة التحرير ------- */

const areaStyle = computed(() => ({
  minHeight: props.minHeight,
  ...(props.maxHeight ? { maxHeight: props.maxHeight } : {}),
}))

/* ------- الواجهة المكشوفة ------- */

defineExpose({
  editor,
  focus: (position?: 'start' | 'end' | 'all' | number | null) => {
    editor.value?.commands.focus(position ?? undefined)
  },
  blur: () => {
    editor.value?.commands.blur()
  },
  clear: () => {
    editor.value?.commands.clearContent(true)
  },
  reset: () => {
    syncFromProps(true)
  },
  getHTML: (lang?: string) => {
    const e = editor.value
    if (!e) return ''
    const target = lang ?? activeLang.value
    return !multiLang.value || target === activeLang.value
      ? e.getHTML()
      : (contentByLang.value[target] ?? '')
  },
  getJSON: (lang?: string) => {
    const e = editor.value
    if (!e) return null
    const target = lang ?? activeLang.value
    return !multiLang.value || target === activeLang.value
      ? (e.getJSON() as Record<string, unknown>)
      : ((jsonByLang.value[target] as Record<string, unknown> | null) ??
        htmlToJson(contentByLang.value[target] ?? '', e.schema))
  },
  setContent: (html: string, lang?: string) => {
    const e = editor.value
    if (!e) return
    const target = lang ?? activeLang.value
    if (target === activeLang.value) {
      e.commands.setContent(html)
    }
    contentByLang.value = { ...contentByLang.value, [target]: html }
    jsonByLang.value = { ...jsonByLang.value, [target]: htmlToJson(html, e.schema) }
    emitUpdate()
  },
  setActiveLang: switchLang,
} satisfies RichTextEditorExposed)
</script>

<template>
  <div
    :id="id"
    :dir="uiDir"
    class="tev-root w-full overflow-hidden rounded-lg border border-border bg-background text-foreground shadow-sm focus-within:ring-2 focus-within:ring-ring"
    :data-editable="editableRef ? 'true' : 'false'"
  >
    <!-- تبويبات اللغات -->
    <div
      v-if="showLangTabsBar"
      class="flex flex-wrap items-center gap-1 border-b border-border px-2 pt-1.5"
      role="tablist"
    >
      <button
        v-for="lang in langs"
        :key="lang"
        type="button"
        role="tab"
        :aria-selected="lang === activeLang"
        class="rounded-t-md border border-b-0 px-3 py-1.5 text-sm transition-colors"
        :dir="getLangDirection(lang)"
        :class="
          lang === activeLang
            ? 'border-border bg-muted text-foreground'
            : 'border-transparent text-muted-foreground hover:bg-accent hover:text-foreground'
        "
        @click="switchLang(lang)"
      >
        {{ langLabel(lang) }}
      </button>
    </div>

    <!-- شريط الأدوات -->
    <EditorToolbar
      v-if="editor && showToolbar && editableRef"
      :editor="editor"
      :snapshot="snapshot"
      :messages="messages"
      :dir="uiDir"
      :hidden-tools="hiddenTools"
      :allowed-tools="allowedTools"
      :enable-text-align="enableTextAlign"
      :enable-color="enableColor"
      :enable-highlight="enableHighlight"
      :enable-tables="enableTables"
      :enable-images="enableImages"
      :enable-responsive-image="enableResponsiveImage"
      :image-mode="imageMode"
      :image-accept="imageConfig?.accept"
      :image-defaults="imageConfig?.defaultAttributes"
      @image-file="onToolbarImageFile"
      @open-responsive="openNewResponsiveImage"
    />

    <!-- منطقة التحرير -->
    <div class="tev-area" :style="areaStyle">
      <EditorContent :editor="editor" :dir="contentDir" class="tev-editor" />
    </div>

    <!-- الشريط العائم عند تظليل النص -->
    <BubbleMenu
      v-if="editor && showBubbleMenu && editableRef"
      :editor="editor"
      :tippy-options="{ duration: 150, maxWidth: 'none' }"
    >
      <div
        class="flex items-center gap-0.5 rounded-lg border border-border bg-popover p-1 shadow-md"
        :dir="uiDir"
      >
        <button
          v-for="item in bubbleTools"
          :key="item.name"
          type="button"
          class="inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors"
          :class="
            item.active
              ? 'bg-accent text-accent-foreground'
              : 'text-foreground hover:bg-accent hover:text-accent-foreground'
          "
          :title="item.title"
          :aria-label="item.title"
          @mousedown.prevent
          @click.prevent="item.run()"
        >
          <component :is="item.icon" />
        </button>
      </div>
    </BubbleMenu>

    <!-- نافذة الصورة المتجاوبة -->
    <ResponsiveImageModal
      v-model:open="responsiveModalOpen"
      :messages="messages"
      :dir="uiDir"
      :image-config="imageConfig"
      :initial="responsiveInitial"
      :default-breakpoint="defaultBreakpointPx"
      @save="handleResponsiveSave"
      @error="reportImageError"
    />
  </div>
</template>
