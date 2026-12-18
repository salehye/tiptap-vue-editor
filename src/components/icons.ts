import { h, type FunctionalComponent } from 'vue'

export interface IconProps {
  size?: number | string
}

export type EditorIcon = FunctionalComponent<IconProps>

function createIcon(paths: string[], options: { filled?: boolean } = {}): EditorIcon {
  const filled = options.filled === true
  return (props) =>
    h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 24 24',
        width: props?.size ?? '1em',
        height: props?.size ?? '1em',
        fill: filled ? 'currentColor' : 'none',
        stroke: filled ? 'none' : 'currentColor',
        'stroke-width': filled ? undefined : 2,
        'stroke-linecap': filled ? undefined : 'round',
        'stroke-linejoin': filled ? undefined : 'round',
        'aria-hidden': 'true',
        class: 'shrink-0',
      },
      paths.map((d) => h('path', { d })),
    )
}

export const UndoIcon = createIcon([
  'M9 14 4 9l5-5',
  'M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11',
])

export const RedoIcon = createIcon([
  'm15 14 5-5-5-5',
  'M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13',
])

export const BoldIcon = createIcon([
  'M6 12h9a4 4 0 0 1 0 8H6z',
  'M6 4h9a4 4 0 0 1 0 8H6z',
])

export const ItalicIcon = createIcon([
  'M19 4h-9',
  'M14 20H5',
  'M15 4 9 20',
])

export const UnderlineIcon = createIcon([
  'M6 4v6a6 6 0 0 0 12 0V4',
  'M4 20h16',
])

export const StrikeIcon = createIcon([
  'M16 4H9a3 3 0 0 0-2.83 4',
  'M14 12a4 4 0 0 1 0 8H6',
  'M4 12h16',
])

export const CodeIcon = createIcon([
  'm16 18 6-6-6-6',
  'm8 6-6 6 6 6',
])

export const QuoteIcon = createIcon(
  ['M6 17h3l2-4V7H5v6h3z', 'M14 17h3l2-4V7h-6v6h3z'],
  { filled: true },
)

export const ListBulletIcon = createIcon([
  'M8 6h13',
  'M8 12h13',
  'M8 18h13',
  'M3 6h.01',
  'M3 12h.01',
  'M3 18h.01',
])

export const ListOrderedIcon = createIcon([
  'M10 6h11',
  'M10 12h11',
  'M10 18h11',
  'M4 6h1v4',
  'M4 10h2',
  'M6 18H4c0-1 2-2 2-3s-1-1.5-2-1',
])

export const AlignLeftIcon = createIcon([
  'M21 6H3',
  'M15 12H3',
  'M17 18H3',
])

export const AlignCenterIcon = createIcon([
  'M21 6H3',
  'M18 12H6',
  'M19 18H5',
])

export const AlignRightIcon = createIcon([
  'M21 6H3',
  'M21 12H9',
  'M21 18H7',
])

export const LinkIcon = createIcon([
  'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71',
  'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
])

export const ColorTextIcon = createIcon([
  'M5 19h14',
  'M12 4 6 16',
  'M12 4l6 12',
  'M8.2 12h7.6',
])

export const HighlighterIcon = createIcon([
  'm9 11-6 6v3h9l3-3',
  'm22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4l8 8Z',
])

export const EraserIcon = createIcon([
  'm7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21',
  'M22 21H7',
  'm5 11 9 9',
])

export const ImageIcon = createIcon([
  'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  'M9 9m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21',
])

/** أيقونة "شاشة كبيرة + جوال" للصورة المتجاوبة */
export const ResponsiveImageIcon = createIcon([
  'M2 4h13v10H2z',
  'M13 11h9v10h-9z',
])

export const TableIcon = createIcon([
  'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
  'M3 9h18',
  'M9 9v12',
  'M15 9v12',
])

export const UploadIcon = createIcon([
  'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4',
  'M17 8l-5-5-5 5',
  'M12 3v12',
])

export const TrashIcon = createIcon([
  'M3 6h18',
  'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6',
  'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
  'M10 11v6',
  'M14 11v6',
])

export const PencilIcon = createIcon([
  'M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z',
  'm15 5 4 4',
])

export const RefreshIcon = createIcon([
  'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8',
  'M21 3v5h-5',
  'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16',
  'M8 16H3v5',
])

export const XIcon = createIcon([
  'M18 6 6 18',
  'm6 6 12 12',
])

export const PlusIcon = createIcon([
  'M5 12h14',
  'M12 5v14',
])
