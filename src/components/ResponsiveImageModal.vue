<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import type {
  EditorDir,
  EditorMessages,
  ImageUploadConfig,
  ImageUploadError,
  ResponsiveImageData,
} from '../types'
import { validateImageFile } from '../utils/image'
import { UploadIcon, XIcon } from './icons'

interface Props {
  open: boolean
  messages: EditorMessages
  dir?: EditorDir
  /** إعدادات الرفع: عند توفر upload تظهر أزرار الرفع، وإلا يكتفي بالإدخال اليدوي للروابط */
  imageConfig?: ImageUploadConfig
  /** قيم مبدئية عند التعديل */
  initial?: ResponsiveImageData | null
  defaultBreakpoint?: number
}

const props = withDefaults(defineProps<Props>(), {
  dir: 'ltr',
  imageConfig: undefined,
  initial: null,
  defaultBreakpoint: 768,
})

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'save', data: ResponsiveImageData): void
  (e: 'error', error: ImageUploadError): void
}>()

const t = computed(() => props.messages.responsiveImage)
const img = computed(() => props.messages.image)

const form = reactive({
  mobileSrc: '',
  desktopSrc: '',
  alt: '',
  breakpointPx: String(props.defaultBreakpoint),
})

const fieldErrors = reactive<{ mobile: string | null; desktop: string | null }>({
  mobile: null,
  desktop: null,
})
const uploading = reactive<{ mobile: boolean; desktop: boolean }>({
  mobile: false,
  desktop: false,
})

const mobileInput = ref<HTMLInputElement | null>(null)
const desktopInput = ref<HTMLInputElement | null>(null)

watch(
  () => props.open,
  (open) => {
    if (!open) return
    form.mobileSrc = props.initial?.mobileSrc ?? ''
    form.desktopSrc = props.initial?.desktopSrc ?? ''
    form.alt = props.initial?.alt ?? ''
    form.breakpointPx = String(props.initial?.breakpointPx ?? props.defaultBreakpoint)
    fieldErrors.mobile = null
    fieldErrors.desktop = null
    uploading.mobile = false
    uploading.desktop = false
  },
)

function close() {
  emit('update:open', false)
}

function onKeydown(event: KeyboardEvent) {
  if (!props.open) return
  if (event.key === 'Escape') close()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})

function pickFile(slot: 'mobile' | 'desktop') {
  const input = slot === 'mobile' ? mobileInput.value : desktopInput.value
  input?.click()
}

async function onFileChosen(slot: 'mobile' | 'desktop', event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  const validation = validateImageFile(file, props.imageConfig, props.messages)
  if (validation) {
    fieldErrors[slot] = validation.message
    emit('error', validation)
    return
  }

  const upload = props.imageConfig?.upload
  if (typeof upload !== 'function') return

  uploading[slot] = true
  fieldErrors[slot] = null
  try {
    const url = await upload(file)
    if (!url) throw new Error('Upload function returned an empty URL')
    form[slot === 'mobile' ? 'mobileSrc' : 'desktopSrc'] = url
  } catch {
    const error: ImageUploadError = { code: 'upload', message: img.value.errors.upload, file }
    fieldErrors[slot] = error.message
    emit('error', error)
  } finally {
    uploading[slot] = false
  }
}

const canSave = computed(() => form.mobileSrc.trim() !== '' || form.desktopSrc.trim() !== '')

function submit() {
  if (!canSave.value) return
  const mobileSrc = form.mobileSrc.trim()
  const desktopSrc = form.desktopSrc.trim()
  const breakpoint = Number(form.breakpointPx)
  emit('save', {
    mobileSrc: mobileSrc || null,
    desktopSrc: desktopSrc || null,
    alt: form.alt.trim() || null,
    breakpointPx:
      Number.isFinite(breakpoint) && breakpoint > 0
        ? Math.round(breakpoint)
        : props.defaultBreakpoint,
  })
}
</script>

<template>
  <Teleport to="body">
    <Transition name="tev-fade">
      <div
        v-if="open"
        class="fixed inset-0 z-[100] flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        :dir="dir"
      >
        <div class="absolute inset-0 bg-black/50" @click="close" />

        <div class="relative w-full max-w-xl rounded-xl border border-border bg-background p-4 text-foreground shadow-xl">
          <div class="mb-2 flex items-center justify-between">
            <h2 class="text-base font-semibold">{{ t.title }}</h2>
            <button
              type="button"
              class="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
              :title="t.cancel"
              @click="close"
            >
              <XIcon />
            </button>
          </div>
          <p class="mb-3 text-xs text-muted-foreground">{{ img.dropHint }}</p>

          <div class="flex flex-col gap-3">
            <!-- صورة الشاشات الكبيرة -->
            <div class="flex flex-col gap-1">
              <label class="text-xs font-medium text-muted-foreground" for="tev-ri-desktop">
                {{ t.desktopSrc }}
              </label>
              <div class="flex gap-1.5">
                <input
                  id="tev-ri-desktop"
                  v-model="form.desktopSrc"
                  type="text"
                  dir="ltr"
                  placeholder="https://example.com/desktop.png"
                  class="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  v-if="imageConfig?.upload"
                  type="button"
                  class="tev-btn-outline shrink-0"
                  :disabled="uploading.desktop"
                  @click="pickFile('desktop')"
                >
                  <span v-if="uploading.desktop" class="tev-spinner" aria-hidden="true" />
                  <UploadIcon v-else />
                  <span>{{ uploading.desktop ? img.uploading : img.uploadButton }}</span>
                </button>
              </div>
              <p v-if="fieldErrors.desktop" class="text-xs text-destructive">{{ fieldErrors.desktop }}</p>
              <input
                ref="desktopInput"
                type="file"
                class="hidden"
                :accept="imageConfig?.accept ?? 'image/*'"
                @change="onFileChosen('desktop', $event)"
              />
            </div>

            <!-- صورة الجوال -->
            <div class="flex flex-col gap-1">
              <label class="text-xs font-medium text-muted-foreground" for="tev-ri-mobile">
                {{ t.mobileSrc }}
              </label>
              <div class="flex gap-1.5">
                <input
                  id="tev-ri-mobile"
                  v-model="form.mobileSrc"
                  type="text"
                  dir="ltr"
                  placeholder="https://example.com/mobile.png"
                  class="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  v-if="imageConfig?.upload"
                  type="button"
                  class="tev-btn-outline shrink-0"
                  :disabled="uploading.mobile"
                  @click="pickFile('mobile')"
                >
                  <span v-if="uploading.mobile" class="tev-spinner" aria-hidden="true" />
                  <UploadIcon v-else />
                  <span>{{ uploading.mobile ? img.uploading : img.uploadButton }}</span>
                </button>
              </div>
              <p v-if="fieldErrors.mobile" class="text-xs text-destructive">{{ fieldErrors.mobile }}</p>
              <input
                ref="mobileInput"
                type="file"
                class="hidden"
                :accept="imageConfig?.accept ?? 'image/*'"
                @change="onFileChosen('mobile', $event)"
              />
            </div>

            <!-- النص البديل -->
            <div class="flex flex-col gap-1">
              <label class="text-xs font-medium text-muted-foreground" for="tev-ri-alt">
                {{ t.alt }}
              </label>
              <input
                id="tev-ri-alt"
                v-model="form.alt"
                type="text"
                :placeholder="t.altPlaceholder"
                class="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <!-- نقطة الكسر -->
            <div class="flex flex-col gap-1">
              <label class="text-xs font-medium text-muted-foreground" for="tev-ri-bp">
                {{ t.breakpoint }}
              </label>
              <input
                id="tev-ri-bp"
                v-model="form.breakpointPx"
                type="number"
                min="1"
                dir="ltr"
                class="h-9 w-32 rounded-md border border-input bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
              <p class="text-xs text-muted-foreground">{{ t.breakpointHint }}</p>
            </div>
          </div>

          <div class="mt-4 flex items-center justify-end gap-2">
            <button type="button" class="tev-btn-outline" @click="close">{{ t.cancel }}</button>
            <button type="button" class="tev-btn-primary" :disabled="!canSave" @click="submit">
              {{ t.save }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
