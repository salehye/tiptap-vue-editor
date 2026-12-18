<div dir="rtl">

# @salehye/tiptap-editor-vue

[![npm version](https://img.shields.io/npm/v/@salehye/tiptap-editor-vue.svg)](https://www.npmjs.com/package/@salehye/tiptap-editor-vue)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![GitHub: salehye](https://img.shields.io/badge/GitHub-salehye-181717.svg?logo=github)](https://github.com/salehye)
[![Vue 3](https://img.shields.io/badge/Vue-3.x-42b883.svg?logo=vue.js)](https://vuejs.org)
[![Tiptap](https://img.shields.io/badge/Tiptap-2.x-6963ff.svg)](https://tiptap.dev)

محرر نصوص غني (Rich Text Editor) خفيف ونظيف ومفتوح المصدر لـ **Vue 3**، مبني على [Tiptap 2](https://tiptap.dev) مع **TypeScript صارم**، ومصمم ليعمل بسلاسة مع **Tailwind CSS** ومتغيرات **shadcn-vue** — مع دعم أصيل للعربية والـ RTL، والوضع الليلي، والمحتوى متعدد اللغات، والصور المتجاوبة.

المكوّن قابل للاستخدام مباشرة في أي مشروع **Vue 3 / Nuxt / Vite / Laravel Inertia**.

## المزايا

- عناوين `H1 / H2 / H3`، عريض، مائل، تسطير، يتوسطه خط، كود مضمّن، اقتباس، قوائم نقطية ومرقمة.
- محاذاة النص (يمين / وسط / يسار)، روابط بإدخال وتعديل وإزالة، إزالة التنسيق، تراجع وإعادة.
- لوحة ألوان للنص (`Color` + `TextStyle`) وألوان تمييز (`Highlight`).
- جداول كاملة: إدراج، إضافة صف/عمود، حذف صف/عمود، حذف الجدول.
- **شريط عائم (BubbleMenu)** يظهر عند تظليل النص مع إمكانية إخفائه.
- وضع القراءة فقط `editable: false` ومزامنة سلسة لإعادة تعيين القيم من الخارج.
- **رفع صور مخصص** (`imageConfig`): دالة رفع، تحقق من الصيغة والحجم، مؤشر تحميل، منع التكرار، دعم اللصق والسحب والإفلات.
- **صور متجاوبة** بعقدة مخصصة تُخرج وسم `<picture>` قياسي: صورة جوال + صورة شاشات كبيرة + نقطة كسر + نص بديل، مع معاينة تلقائية/جوال/شاشات كبيرة داخل المحرر.
- **محتوى مستقل لكل لغة** عبر `v-model` ككائن `Record<string, string>` مع تبويبات لغات واتجاه ونص إرشادي لكل لغة.
- **ترجمة واجهة المحرر** (عربي/إنجليزي أو قاموس مخصص).
- تخصيص الأدوات عبر `hiddenTools` / `allowedTools` وإضافات مخصصة عبر `extraExtensions`.
- بناء بمخرجات `ES` + `UMD` + تعريفات `.d.ts` + ملف `style.css` عبر Vite Library Mode.

## المتطلبات

| المتطلب | الإصدار |
| --- | --- |
| Vue | >= 3.3 |
| Tailwind CSS | >= 3.3 (مع متغيرات shadcn-vue) |
| Node (للبناء فقط) | >= 18 |

حزم Tiptap مُدرجة كاعتماديات عادية للحزمة وتُثبَّت تلقائيًا معها.

## التثبيت

```bash
npm install @salehye/tiptap-editor-vue
# أو
pnpm add @salehye/tiptap-editor-vue
# أو
yarn add @salehye/tiptap-editor-vue
```

## إعداد Tailwind CSS و shadcn-vue

يستخدم المحرر ألوان متغيرات shadcn-vue (`bg-background`, `text-foreground`, `border-border`, `bg-muted`, `bg-accent`, `text-muted-foreground`, `ring-ring`...) لدعم الوضع الليلي و RTL تلقائيًا. لازم في مشروعك:

1. تفعيل مسح فئات الحزمة في `tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // كما في shadcn-vue
  content: [
    './index.html',
    './src/**/*.{vue,ts}',
    // اجعل Tailwind يفحص مخرجات الحزمة:
    './node_modules/@salehye/tiptap-editor-vue/dist/**/*.{js,cjs}',
  ],
  // ... باقي إعداد shadcn-vue القياسي (متغيرات الألوان و fontFamily)
}
```

2. وجود متغيرات shadcn-vue القياسية (`--background`, `--foreground`, `--border`, `--muted`, `--muted-foreground`, `--accent`, `--input`, `--ring`, `--primary`, `--popover`...) في ملف CSS العام — أي مشروع مهيأ مسبقًا بـ shadcn-vue جاهز فورًا.

الأنماط الهيكلية للمحرر (الطباعة، الجداول، placeholder، مؤشرات التحديد...) تأتي مدمجة في `style.css` وتُستورد تلقائيًا، ويمكن استيرادها يدويًا عند الحاجة:

```ts
import '@salehye/tiptap-editor-vue/style.css'
```

## الاستخدام الأساسي

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { RichTextEditor } from '@salehye/tiptap-editor-vue'

const content = ref('<p>مرحبًا بالعالم</p>')
</script>

<template>
  <RichTextEditor v-model="content" locale="ar" />
</template>
```

> ملاحظة أمنية: عند عرض HTML من مصادر غير موثوقة استخدم مطهرًا مثل `DOMPurify` قبل `v-html`.

## المحتوى متعدد اللغات

مرر `langs` وأعطِ `v-model` كائنًا لكل لغة؛ يظهر شريط تبويبات يحفظ محتوى اللغة الحالية عند التبديل ويحدّث الاتجاه (`dir`) والنص الإرشادي لكل لغة تلقائيًا:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { RichTextEditor, type EditorChangePayload } from '@salehye/tiptap-editor-vue'

const content = ref<Record<string, string>>({
  ar: '<p>محتوى عربي</p>',
  en: '<p>English content</p>',
})

function onChange(payload: EditorChangePayload) {
  console.log(payload.byLang)     // { ar: '...', en: '...' }
  console.log(payload.jsonByLang) // محتوى JSON لكل لغة
  console.log(payload.activeLang) // اللغة النشطة
}
</script>

<template>
  <RichTextEditor
    v-model="content"
    :langs="['ar', 'en']"
    default-lang="ar"
    locale="ar"
    :placeholder="{ ar: 'اكتب بالعربية…', en: 'Write in English…' }"
    @change="onChange"
  />
</template>
```

- الاتجاه يُستنتج من اللغة (`ar`, `he`, `fa`, `ur`... يعطي `rtl`) ويمكن فرضه بـ `dir`.
- أسماء التبويبات تُستمد من قاموس الترجمة، وتتجاوز بـ `lang-names="{ ar: 'العربية' }"`.
- التبديل البرمجي: `editorRef.value?.setActiveLang('en')`.

## رفع الصور وتخصيصه

كل سلوك الصور يُدار عبر `imageConfig`:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { RichTextEditor, type ImageUploadError } from '@salehye/tiptap-editor-vue'

const content = ref('')

async function upload(file: File): Promise<string> {
  const form = new FormData()
  form.append('image', file)
  const res = await fetch('/api/uploads', { method: 'POST', body: form })
  if (!res.ok) throw new Error('upload failed')
  const data = await res.json()
  return data.url // رابط الصورة النهائي
}

function onError(error: ImageUploadError) {
  // code: 'type' | 'size' | 'duplicate' | 'upload' | 'unknown'
  alert(error.message)
}
</script>

<template>
  <RichTextEditor
    v-model="content"
    locale="ar"
    :image-config="{
      upload,
      accept: 'image/png,image/jpeg,image/webp',
      maxSizeMB: 5,
      defaultAttributes: { class: 'rounded-lg shadow-sm', loading: 'lazy' },
      onError,
    }"
  />
</template>
```

ما يوفره `imageConfig`:

- `upload`: دالة رفع مخصصة تُرجع رابط الصورة؛ أثناء الرفع تظهر معاينة مؤقتة بتأثير نبض ثم تُستبدل بالرابط النهائي.
- `accept` و `maxSizeMB`: تحقق مسبق من الصيغة والحجم مع رسائل خطأ مترجمة عبر `onError` وحدث `image-error`.
- منع رفع نفس الملف بشكل متزامن ومكرر (كود `duplicate`).
- **اللصق** `Ctrl+V` و**السحب والإفلات** للصور مباشرة داخل المحرر في نفس مسار الرفع والتحقق.
- `defaultAttributes` تُطبق على كل الصور المدرجة (`class`, `loading`, `alt`).
- عند عدم توفير `upload` تُدرج الصور الملتصقة/المسحوبة كـ `Data URL`، وزر الصورة يتحول إلى إدخال رابط.

## الصور المتجاوبة (جوال + شاشات كبيرة)

زر «صورة متجاوبة» في شريط الأدوات يفتح نافذة لإدخال/رفع صورة الجوال وصورة الشاشات الكبيرة والنص البديل ونقطة الكسر (الافتراضي 768px من الخاصية `default-breakpoint-px`). المخرجات وسم `<picture>` قياسي نظيف:

```html
<picture class="tev-responsive-picture">
  <source media="(min-width: 768px)" srcset="https://example.com/desktop.png">
  <img src="https://example.com/mobile.png" alt="وصف الصورة" loading="lazy" draggable="false">
</picture>
```

- داخل المحرر تظهر معاينة حقيقية مع أزرار: تبديل المعاينة (تلقائي / جوال / شاشات كبيرة)، تعديل، حذف.
- وضع المعاينة لا يُسلسل إلى HTML النهائي.
- التعديل لاحقًا: مرر الفأرة فوق الصورة واضغط زر القلم.
- لإخفاء الميزة فقط: `:enable-responsive-image="false"`.

## تخصيص شريط الأدوات

```vue
<RichTextEditor
  v-model="content"
  locale="ar"
  :hidden-tools="['highlight', 'alignRight']"
/>
<!-- أو العكس: أظهر أدوات محددة فقط -->
<RichTextEditor
  v-model="content"
  locale="ar"
  :allowed-tools="['bold', 'italic', 'underline', 'bulletList']"
/>
```

الأسماء المتاحة (`ToolName`):

| المجموعة | الأسماء |
| --- | --- |
| التراجع | `undo`, `redo` |
| العناوين | `h1`, `h2`, `h3` |
| التنسيق | `bold`, `italic`, `underline`, `strike`, `code` |
| الفقرات | `blockquote`, `bulletList`, `orderedList` |
| المحاذاة | `alignLeft`, `alignCenter`, `alignRight` |
| إضافية | `link`, `color`, `highlight`, `clearFormat` |
| الوسائط | `image`, `responsiveImage`, `table` |

## إضافات Tiptap مخصصة

```ts
import Focus from '@tiptap/extension-focus'
import { RichTextEditor } from '@salehye/tiptap-editor-vue'

const extensions = [Focus.configure({ className: 'has-focus' })]
```

```vue
<RichTextEditor v-model="content" :extra-extensions="extensions" />
```

## الخصائص المتاحة (Props)

| الخاصية | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| `v-model` | `string \| Record<string, string>` | `''` | HTML واحد أو محتوى لكل لغة |
| `langs` | `string[]` | `['en']` | قائمة اللغات؛ أكثر من لغة تفعّل التبويبات |
| `defaultLang` | `string` | أول لغة | اللغة النشطة ابتداءً |
| `langNames` | `Record<string, string>` | من القاموس | أسماء عرض اللغات |
| `dir` | `'rtl' \| 'ltr'` | استنتاج من اللغة | فرض اتجاه المحتوى |
| `locale` | `'ar' \| 'en' \| Partial<EditorMessages>` | `'en'` | ترجمة الواجهة أو قاموس مخصص |
| `placeholder` | `string \| Record<string, string>` | من القاموس | نص إرشادي واحد أو لكل لغة |
| `editable` | `boolean` | `true` | وضع القراءة فقط |
| `showToolbar` | `boolean` | `true` | إظهار شريط الأدوات |
| `showBubbleMenu` | `boolean` | `true` | إظهار الشريط العائم |
| `showLangTabs` | `boolean` | تلقائي | إظهار تبويبات اللغات |
| `hiddenTools` | `ToolName[]` | `[]` | أدوات تُخفى |
| `allowedTools` | `ToolName[]` | `[]` (الكل) | أدوات مسموحة حصرًا |
| `enableTextAlign` | `boolean` | `true` | محاذاة النص |
| `enableColor` | `boolean` | `true` | لون النص |
| `enableHighlight` | `boolean` | `true` | ألوان التمييز |
| `enableTables` | `boolean` | `true` | الجداول |
| `enableImages` | `boolean` | `true` | الصور واللصق والسحب |
| `enableResponsiveImage` | `boolean` | `true` | زر الصورة المتجاوبة |
| `imageConfig` | `ImageUploadConfig` | — | إعدادات رفع الصور |
| `extraExtensions` | `Extensions` | `[]` | إضافات Tiptap مخصصة |
| `defaultBreakpointPx` | `number` | `768` | نقطة الكسر الافتراضية |
| `minHeight` / `maxHeight` | `string` | `180px` / — | أبعاد منطقة التحرير |
| `id` | `string` | — | معرّف العنصر الجذري |

## الأحداث (Events)

| الحدث | الحمولة | الوصف |
| --- | --- | --- |
| `update:modelValue` | `string \| Record<string, string>` | v-model |
| `change` | `{ activeLang, html, byLang, jsonByLang }` | المحتوى مفصولاً حسب اللغة |
| `image-error` | `ImageUploadError` | خطأ تحقق أو رفع (`code` + رسالة مترجمة) |
| `image-upload-start` | `{ file }` | بدء رفع صورة |
| `image-uploaded` | `{ file, src }` | اكتمال رفع صورة |

## الدوال المكشوفة عبر ref

| الدالة / الخاصية | الوصف |
| --- | --- |
| `editor` | نسخة محرر Tiptap الخام |
| `focus(pos?)` / `blur()` | تركيز/إبعاد التركيز |
| `clear()` | تفريغ المحتوى |
| `reset()` | إعادة التعيين إلى قيمة `v-model` الحالية من الخارج |
| `getHTML(lang?)` / `getJSON(lang?)` | قراءة محتوى لغة معينة أو النشطة |
| `setContent(html, lang?)` | تعيين محتوى لغة معينة |
| `setActiveLang(lang)` | تبديل اللغة برمجيًا |

## الترجمة (ar / en / مخصص)

```vue
<RichTextEditor v-model="content" locale="ar" />
```

قاموس مخصص يُدمج فوق الإنجليزية (المفاتيح الناقصة ترث الافتراضي):

```vue
<RichTextEditor
  v-model="content"
  :locale="{
    dir: 'rtl',
    placeholder: 'ابدأ النشر…',
    toolbar: { bold: 'عريض جدًا', table: 'جدول بيانات' },
  }"
/>
```

## الوضع الليلي واتجاه RTL

- كل ألوان الواجهة مرتبطة بمتغيرات shadcn-vue؛ تفعيل `.dark` في المشروع يبدّل المحرر تلقائيًا.
- الاتجاهات تستخدم خصائص منطقية (`padding-inline-start`, `inset-inline-end`...) فتنعكس البطاقات واللوحات المنبثقة تلقائيًا في RTL.
- اتجاه واجهة المحرر يتبع الترجمة، واتجاه محتوى التحرير يتبع اللغة النشطة.

## التطوير والبناء محليًا

```bash
git clone https://github.com/salehye/tiptap-vue-editor.git
cd tiptap-vue-editor
npm install
npm run build     # فحص الأنواع vue-tsc + بناء ES/UMD/DTS/style.css
npm run typecheck # فحص الأنواع فقط
```

المخرجات في مجلد `dist/`: ملف ES، ملف UMD، تعريفات `.d.ts`، وملف `style.css`.

## النشر على npm

```bash
npm login
npm publish --access public
```

</div>

---

## English (Quick Start)

**@salehye/tiptap-editor-vue** is a lightweight, open-source rich text editor for Vue 3 built on Tiptap 2, styled with Tailwind CSS + shadcn-vue design tokens. It ships first-class RTL/Arabic support, dark mode, per-language content (`Record<string, string>` v-model with language tabs), configurable image uploads (custom `upload` function, accept/size validation, paste & drop), a custom `<picture>` responsive-image node (mobile + desktop sources with a breakpoint), tables, a BubbleMenu, and toolbar customization via `hiddenTools` / `allowedTools`.

```bash
npm install @salehye/tiptap-editor-vue
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { RichTextEditor } from '@salehye/tiptap-editor-vue'

const content = ref<Record<string, string>>({
  ar: '<p>مرحبًا</p>',
  en: '<p>Hello</p>',
})
</script>

<template>
  <RichTextEditor
    v-model="content"
    :langs="['ar', 'en']"
    locale="en"
    :image-config="{
      upload: async (file) => {
        const form = new FormData()
        form.append('image', file)
        const res = await fetch('/api/uploads', { method: 'POST', body: form })
        return (await res.json()).url
      },
      maxSizeMB: 5,
    }"
  />
</template>
```

Requirements: Vue >= 3.3 and Tailwind CSS >= 3.3 configured with [shadcn-vue](https://www.shadcn-vue.com) CSS variables; add the package `dist/` folder to your Tailwind `content` array so its utility classes are generated. Full API reference (props, events, exposed methods) is documented in the Arabic section above.

## License

[MIT](LICENSE) &copy; [salehye](https://github.com/salehye) — [tiptap-vue-editor](https://github.com/salehye/tiptap-vue-editor)
