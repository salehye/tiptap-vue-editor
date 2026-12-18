<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Editor } from '@tiptap/vue-3'
import type { EditorDir, EditorMessages, ImageUploadConfig, ToolName } from '../types'
import type { EditorSnapshot } from '../composables/useEditorState'
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  CodeIcon,
  ColorTextIcon,
  EraserIcon,
  HighlighterIcon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListBulletIcon,
  ListOrderedIcon,
  QuoteIcon,
  RedoIcon,
  ResponsiveImageIcon,
  StrikeIcon,
  TableIcon,
  UnderlineIcon,
  UndoIcon,
  XIcon,
  type EditorIcon,
} from './icons'

interface Props {
  editor: Editor
  /** لقطة حالة المحرر (تُحدَّث مع كل معاملة من المكوّن الأب) */
  snapshot: EditorSnapshot
  messages: EditorMessages
  dir?: EditorDir
  /** أدوات تُخفى نهائيًا */
  hiddenTools?: ToolName[]
  /** عند تمريرها تظهر هذه الأدوات فقط (المصفوفة الفارغة تعني الكل) */
  allowedTools?: ToolName[]
  enableTextAlign?: boolean
  enableColor?: boolean
  enableHighlight?: boolean
  enableTables?: boolean
  enableImages?: boolean
  enableResponsiveImage?: boolean
  /** سلوك زر الصورة: رفع ملفات (upload) أو إدخال رابط (url) */
  imageMode?: 'upload' | 'url'
  /** صيغ الملفات المسموحة لحقل رفع الصور */
  imageAccept?: string
  /** خصائص افتراضية للصور المدرجة عبر رابط */
  imageDefaults?: ImageUploadConfig['defaultAttributes']
}

const props = withDefaults(defineProps<Props>(), {
  dir: 'ltr',
  hiddenTools: () => [],
  allowedTools: () => [],
  enableTextAlign: true,
  enableColor: true,
  enableHighlight: true,
  enableTables: true,
  enableImages: true,
  enableResponsiveImage: true,
  imageMode: 'upload',
  imageAccept: 'image/*',
  imageDefaults: undefined,
})

const emit = defineEmits<{
  (e: 'image-file', file: File): void
  (e: 'open-responsive'): void
}>()

const t = computed(() => props.messages.toolbar)

/** لوحة ألوان النص */
const TEXT_COLORS: string[] = [
  '#0f172a', '#475569', '#dc2626', '#ea580c', '#ca8a04', '#16a34a',
  '#0d9488', '#2563eb', '#7c3aed', '#c026d3', '#db2777', '#78716c',
]

/** لوحة ألوان التمييز */
const HIGHLIGHT_COLORS: string[] = [
  '#fef08a', '#fde68a', '#bbf7d0', '#a7f3d0', '#bfdbfe', '#c7d2fe',
  '#e9d5ff', '#f5d0fe', '#fecaca', '#fbcfe8', '#fed7aa', '#d9f99d',
]

type PopoverName = 'link' | 'color' | 'highlight' | 'table' | 'imageUrl'
const openPopover = ref<PopoverName | null>(null)
const rootEl = ref<HTMLElement | null>(null)

const linkUrl = ref('')
const imageUrl = ref('')
const tableRows = ref(3)
const tableColumns = ref(3)

const fileInput = ref<HTMLInputElement | null>(null)

function chain() {
  return props.editor.chain().focus()
}

function clamp(value: number, min: number, max: number): number {
  const n = Math.round(Number.isFinite(value) ? value : min)
  return Math.min(max, Math.max(min, n))
}

/** تطبيع الروابط: إضافة https:// عند غياب المخطط */
function normalizeUrl(raw: string): string {
  const value = raw.trim()
  if (!value) return ''
  if (/^(https?:\/\/|mailto:|tel:|#|\/|data:|blob:)/i.test(value)) return value
  return `https://${value}`
}

function closePopover() {
  openPopover.value = null
}

function togglePopover(name: PopoverName) {
  if (openPopover.value === name) {
    closePopover()
    return
  }
  openPopover.value = name
  if (name === 'link') linkUrl.value = props.snapshot.linkHref
  if (name === 'imageUrl') imageUrl.value = ''
}

function onDocumentMouseDown(event: MouseEvent) {
  if (!openPopover.value) return
  const target = event.target as Node | null
  if (rootEl.value && target && !rootEl.value.contains(target)) closePopover()
}

onMounted(() => {
  document.addEventListener('mousedown', onDocumentMouseDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocumentMouseDown)
})

function applyLink() {
  const href = normalizeUrl(linkUrl.value)
  if (href) {
    chain().extendMarkRange('link').setLink({ href }).run()
  } else if (props.snapshot.link) {
    chain().extendMarkRange('link').unsetLink().run()
  }
  closePopover()
}

function removeLink() {
  chain().extendMarkRange('link').unsetLink().run()
  closePopover()
}

function applyColor(color: string) {
  chain().setColor(color).run()
  closePopover()
}

function resetColor() {
  chain().unsetColor().run()
  closePopover()
}

function applyHighlight(color: string) {
  chain().setHighlight({ color }).run()
  closePopover()
}

function removeHighlight() {
  chain().unsetHighlight().run()
  closePopover()
}

function insertTable() {
  chain()
    .insertTable({
      rows: clamp(tableRows.value, 1, 10),
      cols: clamp(tableColumns.value, 1, 10),
      withHeaderRow: true,
    })
    .run()
}

function insertImageFromUrl() {
  const src = normalizeUrl(imageUrl.value)
  if (!src) return
  const defaults = props.imageDefaults ?? {}
  chain()
    .insertContent({
      type: 'image',
      attrs: {
        src,
        alt: defaults.alt ?? '',
        class: defaults.class ?? null,
        loading: defaults.loading ?? null,
      },
    })
    .run()
  closePopover()
}

function pickImageFile() {
  fileInput.value?.click()
}

function onFileChosen(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) emit('image-file', file)
}

/* ------- إظهار / إخفاء الأدوات ------- */

const TOOL_GROUPS: ToolName[][] = [
  ['undo', 'redo'],
  ['h1', 'h2', 'h3'],
  ['bold', 'italic', 'underline', 'strike', 'code'],
  ['blockquote', 'bulletList', 'orderedList'],
  ['alignLeft', 'alignCenter', 'alignRight'],
  ['link', 'color', 'highlight', 'clearFormat'],
  ['image', 'responsiveImage', 'table'],
]

function isEnabledByFlag(name: ToolName): boolean {
  switch (name) {
    case 'alignLeft':
    case 'alignCenter':
    case 'alignRight':
      return props.enableTextAlign
    case 'color':
      return props.enableColor
    case 'highlight':
      return props.enableHighlight
    case 'table':
      return props.enableTables
    case 'responsiveImage':
      return props.enableImages && props.enableResponsiveImage
    case 'image':
      return props.enableImages
    default:
      return true
  }
}

const visibleGroups = computed<ToolName[][]>(() =>
  TOOL_GROUPS.map((group) =>
    group.filter(
      (name) =>
        !props.hiddenTools.includes(name) &&
        (props.allowedTools.length === 0 || props.allowedTools.includes(name)) &&
        isEnabledByFlag(name),
    ),
  ).filter((group) => group.length > 0),
)

/* ------- وصف كل أداة ------- */

function toolTitle(name: ToolName): string {
  const m = t.value
  switch (name) {
    case 'undo': return m.undo
    case 'redo': return m.redo
    case 'h1': return m.heading1
    case 'h2': return m.heading2
    case 'h3': return m.heading3
    case 'bold': return m.bold
    case 'italic': return m.italic
    case 'underline': return m.underline
    case 'strike': return m.strike
    case 'code': return m.code
    case 'blockquote': return m.blockquote
    case 'bulletList': return m.bulletList
    case 'orderedList': return m.orderedList
    case 'alignLeft': return m.alignLeft
    case 'alignCenter': return m.alignCenter
    case 'alignRight': return m.alignRight
    case 'link': return m.link
    case 'color': return m.color
    case 'highlight': return m.highlight
    case 'clearFormat': return m.clearFormat
    case 'image': return m.image
    case 'responsiveImage': return m.responsiveImage
    case 'table': return m.table
  }
}

function toolActive(name: ToolName): boolean {
  const s = props.snapshot
  switch (name) {
    case 'h1': return s.h1
    case 'h2': return s.h2
    case 'h3': return s.h3
    case 'bold': return s.bold
    case 'italic': return s.italic
    case 'underline': return s.underline
    case 'strike': return s.strike
    case 'code': return s.code
    case 'blockquote': return s.blockquote
    case 'bulletList': return s.bulletList
    case 'orderedList': return s.orderedList
    case 'alignLeft': return s.alignLeft
    case 'alignCenter': return s.alignCenter
    case 'alignRight': return s.alignRight
    case 'link': return s.link
    case 'color': return s.color !== ''
    case 'highlight': return s.highlight
    default: return false
  }
}

function toolDisabled(name: ToolName): boolean {
  if (name === 'undo') return !props.snapshot.canUndo
  if (name === 'redo') return !props.snapshot.canRedo
  return false
}

function toolIcon(name: ToolName): EditorIcon | null {
  switch (name) {
    case 'undo': return UndoIcon
    case 'redo': return RedoIcon
    case 'bold': return BoldIcon
    case 'italic': return ItalicIcon
    case 'underline': return UnderlineIcon
    case 'strike': return StrikeIcon
    case 'code': return CodeIcon
    case 'blockquote': return QuoteIcon
    case 'bulletList': return ListBulletIcon
    case 'orderedList': return ListOrderedIcon
    case 'alignLeft': return AlignLeftIcon
    case 'alignCenter': return AlignCenterIcon
    case 'alignRight': return AlignRightIcon
    case 'link': return LinkIcon
    case 'color': return ColorTextIcon
    case 'highlight': return HighlighterIcon
    case 'clearFormat': return EraserIcon
    case 'image': return ImageIcon
    case 'responsiveImage': return ResponsiveImageIcon
    case 'table': return TableIcon
    default: return null
  }
}

function toolText(name: ToolName): string {
  switch (name) {
    case 'h1': return 'H1'
    case 'h2': return 'H2'
    case 'h3': return 'H3'
    default: return ''
  }
}

function toolClick(name: ToolName): void {
  switch (name) {
    case 'undo': chain().undo().run(); break
    case 'redo': chain().redo().run(); break
    case 'h1': chain().toggleHeading({ level: 1 }).run(); break
    case 'h2': chain().toggleHeading({ level: 2 }).run(); break
    case 'h3': chain().toggleHeading({ level: 3 }).run(); break
    case 'bold': chain().toggleBold().run(); break
    case 'italic': chain().toggleItalic().run(); break
    case 'underline': chain().toggleUnderline().run(); break
    case 'strike': chain().toggleStrike().run(); break
    case 'code': chain().toggleCode().run(); break
    case 'blockquote': chain().toggleBlockquote().run(); break
    case 'bulletList': chain().toggleBulletList().run(); break
    case 'orderedList': chain().toggleOrderedList().run(); break
    case 'alignLeft': chain().setTextAlign('left').run(); break
    case 'alignCenter': chain().setTextAlign('center').run(); break
    case 'alignRight': chain().setTextAlign('right').run(); break
    case 'link': togglePopover('link'); break
    case 'color': togglePopover('color'); break
    case 'highlight': togglePopover('highlight'); break
    case 'clearFormat': chain().unsetAllMarks().clearNodes().run(); break
    case 'image':
      if (props.imageMode === 'upload') pickImageFile()
      else togglePopover('imageUrl')
      break
    case 'responsiveImage': emit('open-responsive'); break
    case 'table': togglePopover('table'); break
  }
}
</script>

<template>
  <div
    ref="rootEl"
    class="relative flex flex-wrap items-center gap-0.5 border-b border-border bg-muted p-1"
    :dir="dir"
  >
    <template v-for="(group, gi) in visibleGroups" :key="gi">
      <span v-if="gi > 0" class="mx-1 h-5 w-px bg-border" aria-hidden="true" />
      <button
        v-for="name in group"
        :key="name"
        type="button"
        class="inline-flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 text-sm transition-colors"
        :class="
          toolActive(name)
            ? 'bg-accent text-accent-foreground'
            : 'text-foreground hover:bg-accent hover:text-accent-foreground'
        "
        :title="toolTitle(name)"
        :aria-label="toolTitle(name)"
        :disabled="toolDisabled(name)"
        @mousedown.prevent
        @click="toolClick(name)"
      >
        <component :is="toolIcon(name)" v-if="toolIcon(name)" />
        <span v-else class="text-xs font-semibold">{{ toolText(name) }}</span>
      </button>
    </template>

    <!-- لوحات منبثقة مشتركة -->
    <div v-if="openPopover" class="absolute top-full z-50 mt-1 start-1">
      <div
        class="w-max max-w-[90vw] rounded-md border border-border bg-popover p-3 text-foreground shadow-md"
        role="dialog"
      >
        <!-- الرابط -->
        <div v-if="openPopover === 'link'" class="w-64">
          <label class="mb-1 block text-xs font-medium text-muted-foreground" for="tev-toolbar-link">
            {{ t.linkUrl }}
          </label>
          <div class="flex gap-1.5">
            <input
              id="tev-toolbar-link"
              v-model="linkUrl"
              type="text"
              dir="ltr"
              placeholder="https://example.com"
              class="h-8 w-full rounded-md border border-input bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              @keydown.enter.prevent="applyLink"
              @keydown.esc.prevent="closePopover"
            />
            <button type="button" class="tev-btn-primary shrink-0" @click="applyLink">
              {{ t.linkInsert }}
            </button>
          </div>
          <button
            v-if="snapshot.link"
            type="button"
            class="mt-2 inline-flex items-center gap-1 text-xs text-destructive hover:underline"
            @click="removeLink"
          >
            <XIcon />
            {{ t.linkRemove }}
          </button>
        </div>

        <!-- رابط صورة -->
        <div v-else-if="openPopover === 'imageUrl'" class="w-64">
          <label class="mb-1 block text-xs font-medium text-muted-foreground" for="tev-toolbar-image-url">
            {{ t.imageUrl }}
          </label>
          <div class="flex gap-1.5">
            <input
              id="tev-toolbar-image-url"
              v-model="imageUrl"
              type="text"
              dir="ltr"
              placeholder="https://example.com/image.png"
              class="h-8 w-full rounded-md border border-input bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              @keydown.enter.prevent="insertImageFromUrl"
              @keydown.esc.prevent="closePopover"
            />
            <button type="button" class="tev-btn-primary shrink-0" @click="insertImageFromUrl">
              {{ t.imageUrlInsert }}
            </button>
          </div>
        </div>

        <!-- لون النص -->
        <div v-else-if="openPopover === 'color'" class="w-60">
          <div class="grid grid-cols-6 gap-1.5">
            <button
              v-for="c in TEXT_COLORS"
              :key="c"
              type="button"
              :title="c"
              :aria-label="c"
              class="h-6 w-6 rounded-md border border-border transition-transform hover:scale-105"
              :class="snapshot.color === c ? 'ring-2 ring-ring ring-offset-1 ring-offset-popover' : ''"
              :style="{ backgroundColor: c }"
              @click="applyColor(c)"
            />
          </div>
          <button
            type="button"
            class="mt-2 text-xs text-muted-foreground hover:text-foreground hover:underline"
            @click="resetColor"
          >
            {{ t.colorReset }}
          </button>
        </div>

        <!-- ألوان التمييز -->
        <div v-else-if="openPopover === 'highlight'" class="w-60">
          <div class="grid grid-cols-6 gap-1.5">
            <button
              v-for="c in HIGHLIGHT_COLORS"
              :key="c"
              type="button"
              :title="c"
              :aria-label="c"
              class="h-6 w-6 rounded-md border border-border transition-transform hover:scale-105"
              :class="
                snapshot.highlight && snapshot.highlightColor === c
                  ? 'ring-2 ring-ring ring-offset-1 ring-offset-popover'
                  : ''
              "
              :style="{ backgroundColor: c }"
              @click="applyHighlight(c)"
            />
          </div>
          <button
            type="button"
            class="mt-2 text-xs text-muted-foreground hover:text-foreground hover:underline"
            @click="removeHighlight"
          >
            {{ t.highlightNone }}
          </button>
        </div>

        <!-- الجداول -->
        <div v-else-if="openPopover === 'table'" class="w-64">
          <div class="flex items-end gap-2">
            <div class="flex flex-col gap-1">
              <label class="text-xs font-medium text-muted-foreground" for="tev-table-rows">
                {{ t.tableRows }}
              </label>
              <input
                id="tev-table-rows"
                v-model.number="tableRows"
                type="number"
                min="1"
                max="10"
                class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div class="flex flex-col gap-1">
              <label class="text-xs font-medium text-muted-foreground" for="tev-table-cols">
                {{ t.tableColumns }}
              </label>
              <input
                id="tev-table-cols"
                v-model.number="tableColumns"
                type="number"
                min="1"
                max="10"
                class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <button type="button" class="tev-btn-primary" @click="insertTable">
              {{ t.tableInsert }}
            </button>
          </div>
          <div v-if="snapshot.table" class="mt-3 grid grid-cols-2 gap-1.5">
            <button type="button" class="tev-btn-outline" @click="chain().addRowAfter().run()">
              {{ t.tableAddRow }}
            </button>
            <button type="button" class="tev-btn-outline" @click="chain().addColumnAfter().run()">
              {{ t.tableAddColumn }}
            </button>
            <button type="button" class="tev-btn-outline" @click="chain().deleteRow().run()">
              {{ t.tableDeleteRow }}
            </button>
            <button type="button" class="tev-btn-outline" @click="chain().deleteColumn().run()">
              {{ t.tableDeleteColumn }}
            </button>
          </div>
          <button
            v-if="snapshot.table"
            type="button"
            class="mt-2 text-xs text-destructive hover:underline"
            @click="chain().deleteTable().run(); closePopover()"
          >
            {{ t.tableDelete }}
          </button>
        </div>
      </div>
    </div>

    <input ref="fileInput" type="file" class="hidden" :accept="imageAccept" @change="onFileChosen" />
  </div>
</template>
