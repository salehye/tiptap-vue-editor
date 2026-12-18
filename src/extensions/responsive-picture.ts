import { Node, mergeAttributes } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import type { ResponsivePictureAttrs } from '../types'
import ResponsivePictureView from '../components/ResponsivePictureView.vue'

export interface ResponsivePictureOptions {
  /** نقطة الكسر الافتراضية بالبكسل عند عدم تحديدها */
  defaultBreakpointPx: number
  /** خصائص HTML إضافية تُدمج على وسم picture */
  HTMLAttributes: Record<string, unknown>
}

const DEFAULT_BREAKPOINT = 768

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    responsivePicture: {
      /** إدراج صورة متجاوبة (صورة جوال + صورة شاشات كبيرة + نقطة كسر) */
      insertResponsivePicture: (attrs: Partial<ResponsivePictureAttrs>) => ReturnType
    }
  }
}

/**
 * عقدة صورة متجاوبة تُخرج وسم <picture> قياسيًا:
 *
 * <picture class="tev-responsive-picture">
 *   <source media="(min-width: {breakpointPx}px)" srcset="{desktopSrc}">
 *   <img src="{mobileSrc}" alt="{alt}" loading="lazy">
 * </picture>
 *
 * صورة الجوال هي الافتراضية داخل <img>، وصورة الشاشات الكبيرة تُقدم عبر
 * <source> بشرط min-width. وضع المعاينة previewMode مخصص للمحرر فقط
 * ولا يظهر في HTML النهائي.
 */
export const ResponsivePicture = Node.create<ResponsivePictureOptions>({
  name: 'responsivePicture',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,

  addOptions() {
    return {
      defaultBreakpointPx: DEFAULT_BREAKPOINT,
      HTMLAttributes: {},
    }
  },

  addAttributes() {
    return {
      mobileSrc: {
        default: null,
        parseHTML: (element) => element.querySelector('img')?.getAttribute('src') ?? null,
        rendered: false,
      },
      desktopSrc: {
        default: null,
        parseHTML: (element) => element.querySelector('source')?.getAttribute('srcset') ?? null,
        rendered: false,
      },
      alt: {
        default: null,
        parseHTML: (element) => element.querySelector('img')?.getAttribute('alt') ?? null,
        rendered: false,
      },
      breakpointPx: {
        default: DEFAULT_BREAKPOINT,
        parseHTML: (element) => {
          const media = element.querySelector('source')?.getAttribute('media') ?? ''
          const match = /min-width:\s*(\d+(?:\.\d+)?)px/i.exec(media)
          return match ? Number(match[1]) : null
        },
        rendered: false,
      },
      previewMode: {
        default: 'auto',
        parseHTML: () => null,
        rendered: false,
      },
    }
  },

  parseHTML() {
    return [
      { tag: 'picture.tev-responsive-picture' },
      { tag: 'picture' },
    ]
  },

  renderHTML({ node, HTMLAttributes }) {
    const attrs = node.attrs as ResponsivePictureAttrs
    const breakpoint = Number(attrs.breakpointPx) || this.options.defaultBreakpointPx
    const mobileSrc = attrs.mobileSrc || ''
    const desktopSrc = attrs.desktopSrc || ''
    const imgSrc = mobileSrc || desktopSrc

    const source = [
      'source',
      { media: `(min-width: ${breakpoint}px)`, srcset: desktopSrc || imgSrc },
    ]
    const img = [
      'img',
      mergeAttributes({
        src: imgSrc,
        alt: attrs.alt ?? '',
        loading: 'lazy',
        draggable: false,
      }),
    ]

    return [
      'picture',
      mergeAttributes(
        { class: 'tev-responsive-picture', 'data-tev-responsive': '' },
        this.options.HTMLAttributes,
        HTMLAttributes,
      ),
      source,
      img,
    ]
  },

  addNodeView() {
    return VueNodeViewRenderer(ResponsivePictureView)
  },

  addCommands() {
    return {
      insertResponsivePicture: (attrs) => ({ commands }) =>
        commands.insertContent({
          type: this.name,
          attrs: {
            mobileSrc: attrs.mobileSrc ?? null,
            desktopSrc: attrs.desktopSrc ?? null,
            alt: attrs.alt ?? null,
            breakpointPx: attrs.breakpointPx ?? this.options.defaultBreakpointPx,
          },
        }),
    }
  },
})
