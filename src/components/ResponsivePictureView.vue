<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { NodeViewWrapper, nodeViewProps } from '@tiptap/vue-3'
import { PencilIcon, RefreshIcon, TrashIcon } from './icons'
import {
  TEV_EDITOR_CONTEXT,
  type ResponsivePictureAttrs,
  type ResponsiveImageData,
} from '../types'

/** الخصائص التي يمررها Tiptap لمكوّنات NodeView (النمط الرسمي) */
const props = defineProps(nodeViewProps)

const context = inject(TEV_EDITOR_CONTEXT, null)

type PreviewMode = 'auto' | 'mobile' | 'desktop'

const attrs = computed(() => props.node.attrs as ResponsivePictureAttrs)
const mode = ref<PreviewMode>(
  attrs.value.previewMode === 'mobile' || attrs.value.previewMode === 'desktop'
    ? attrs.value.previewMode
    : 'auto',
)

const breakpoint = computed(() => {
  const value = Number(attrs.value.breakpointPx)
  return Number.isFinite(value) && value > 0 ? Math.round(value) : 768
})
const mobileSrc = computed(() => attrs.value.mobileSrc ?? '')
const desktopSrc = computed(() => attrs.value.desktopSrc ?? '')
const fallbackSrc = computed(() => mobileSrc.value || desktopSrc.value)
const alt = computed(() => attrs.value.alt ?? '')
const editable = computed(() => context?.isEditable.value ?? true)

const modeLabel = computed(() => {
  const m = context?.messages.value?.responsiveImage
  if (mode.value === 'mobile') return m?.previewMobile ?? 'Mobile'
  if (mode.value === 'desktop') return m?.previewDesktop ?? 'Desktop'
  return m?.previewAuto ?? 'Auto'
})

const emptyLabel = computed(() => context?.messages.value?.responsiveImage.empty ?? 'Responsive image')

/** تبديل وضع المعاينة: تلقائي ثم جوال ثم شاشات كبيرة */
function cycleMode() {
  const order: PreviewMode[] = ['auto', 'mobile', 'desktop']
  const next = order[(order.indexOf(mode.value) + 1) % order.length] as PreviewMode
  mode.value = next
  props.updateAttributes({ previewMode: next })
}

/** فتح نافذة تعديل الصورة المتجاوبة عبر سياق المحرر */
function openEditor() {
  const initial: ResponsiveImageData = {
    mobileSrc: attrs.value.mobileSrc,
    desktopSrc: attrs.value.desktopSrc,
    alt: attrs.value.alt,
    breakpointPx: attrs.value.breakpointPx,
  }
  context?.openResponsiveImageEditor(initial, (data) => {
    props.updateAttributes({
      mobileSrc: data.mobileSrc ?? null,
      desktopSrc: data.desktopSrc ?? null,
      alt: data.alt ?? null,
      breakpointPx: data.breakpointPx ?? breakpoint.value,
    })
  })
}

function removeNode() {
  props.deleteNode()
}
</script>

<template>
  <NodeViewWrapper
    as="div"
    class="tev-responsive-picture-view group relative my-3"
    :data-editable="editable ? 'true' : 'false'"
    :data-selected="selected ? 'true' : undefined"
  >
    <figure class="m-0">
      <!-- معاينة تلقائية بوسم picture الحقيقي -->
      <picture v-if="mode === 'auto' && desktopSrc" class="block max-w-full">
        <source :media="`(min-width: ${breakpoint}px)`" :srcset="desktopSrc" />
        <img
          :src="fallbackSrc"
          :alt="alt"
          draggable="false"
          class="block h-auto max-w-full rounded-md border border-border bg-muted"
        />
      </picture>
      <!-- معاينة مفروضة: جوال أو شاشات كبيرة -->
      <img
        v-else
        :src="mode === 'mobile' ? (mobileSrc || fallbackSrc) : (desktopSrc || fallbackSrc)"
        :alt="alt"
        draggable="false"
        class="block h-auto max-w-full rounded-md border border-border bg-muted"
        :style="mode === 'mobile' ? { width: 'min(320px, 100%)' } : undefined"
      />

      <figcaption class="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span class="inline-flex items-center gap-1 rounded-md border border-border bg-muted px-1.5 py-0.5 font-medium">
          {{ modeLabel }}
          <span v-if="mode === 'auto'" dir="ltr">&ge;{{ breakpoint }}px</span>
        </span>
        <span class="truncate">{{ alt || emptyLabel }}</span>
      </figcaption>
    </figure>

    <!-- أزرار التحكم: تبديل المعاينة / تعديل / حذف -->
    <div
      v-if="editable"
      class="absolute end-2 top-2 z-10 flex gap-1 rounded-md border border-border bg-popover p-1 shadow-md opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 data-[selected=true]:opacity-100"
    >
      <button
        type="button"
        class="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        :title="context?.messages.value?.responsiveImage.previewMode"
        @click.prevent="cycleMode"
      >
        <RefreshIcon />
      </button>
      <button
        type="button"
        class="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        :title="context?.messages.value?.responsiveImage.edit"
        @click.prevent="openEditor"
      >
        <PencilIcon />
      </button>
      <button
        type="button"
        class="inline-flex h-7 w-7 items-center justify-center rounded-md text-destructive hover:bg-accent hover:text-accent-foreground"
        :title="context?.messages.value?.responsiveImage.remove"
        @click.prevent="removeNode"
      >
        <TrashIcon />
      </button>
    </div>
  </NodeViewWrapper>
</template>
