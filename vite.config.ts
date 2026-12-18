import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

/**
 * الاعتماديات التي تُبقى خارج الحزمة (تُستبدل بـ import من المستضيف).
 * يشمل Vue وكل حزم Tiptap وكل مساراتها الفرعية (مثل @tiptap/pm/model).
 */
const externals = [
  'vue',
  '@tiptap/core',
  '@tiptap/pm',
  '@tiptap/starter-kit',
  '@tiptap/vue-3',
  '@tiptap/extension-color',
  '@tiptap/extension-highlight',
  '@tiptap/extension-image',
  '@tiptap/extension-link',
  '@tiptap/extension-placeholder',
  '@tiptap/extension-table',
  '@tiptap/extension-table-row',
  '@tiptap/extension-table-header',
  '@tiptap/extension-table-cell',
  '@tiptap/extension-text-align',
  '@tiptap/extension-text-style',
  '@tiptap/extension-underline',
]

/** أسماء المتغيرات العالمية عند الاستهلاك كملف UMD عبر وسم script */
const umdGlobals: Record<string, string> = {
  vue: 'Vue',
  '@tiptap/core': 'Tiptap.Core',
  '@tiptap/pm': 'Tiptap.PM',
  '@tiptap/pm/model': 'Tiptap.PM.Model',
  '@tiptap/pm/view': 'Tiptap.PM.View',
  '@tiptap/starter-kit': 'Tiptap.StarterKit',
  '@tiptap/vue-3': 'Tiptap.Vue3',
  '@tiptap/extension-color': 'Tiptap.ExtensionColor',
  '@tiptap/extension-highlight': 'Tiptap.ExtensionHighlight',
  '@tiptap/extension-image': 'Tiptap.ExtensionImage',
  '@tiptap/extension-link': 'Tiptap.ExtensionLink',
  '@tiptap/extension-placeholder': 'Tiptap.ExtensionPlaceholder',
  '@tiptap/extension-table': 'Tiptap.ExtensionTable',
  '@tiptap/extension-table-row': 'Tiptap.ExtensionTableRow',
  '@tiptap/extension-table-header': 'Tiptap.ExtensionTableHeader',
  '@tiptap/extension-table-cell': 'Tiptap.ExtensionTableCell',
  '@tiptap/extension-text-align': 'Tiptap.ExtensionTextAlign',
  '@tiptap/extension-text-style': 'Tiptap.ExtensionTextStyle',
  '@tiptap/extension-underline': 'Tiptap.ExtensionUnderline',
}

export default defineConfig({
  plugins: [
    vue(),
    dts({
      include: ['src/**/*.ts', 'src/**/*.d.ts', 'src/**/*.vue'],
      entryRoot: 'src',
      outDir: 'dist',
      insertTypesEntry: true,
    }),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: 'src/index.ts',
      name: 'TiptapEditorVue',
      formats: ['es', 'umd'],
      fileName: (format) => (format === 'es' ? 'tiptap-editor-vue.js' : 'tiptap-editor-vue.umd.cjs'),
      cssFileName: 'style',
    },
    rollupOptions: {
      external: (id) => externals.some((dep) => id === dep || id.startsWith(`${dep}/`)),
      output: {
        globals: (id) =>
          umdGlobals[id] ?? `TiptapEditorVue_${id.replace(/[^a-zA-Z0-9]/g, '_')}`,
      },
    },
  },
})
