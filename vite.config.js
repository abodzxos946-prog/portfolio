import { defineConfig } from 'vite';

// base نسبي './' حتى يعمل الموقع على GitHub Pages (مسار فرعي للمشروع) وعلى أي استضافة ثابتة.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    // التصغير الافتراضي في Vite 8 (Oxc) — لا حزمة esbuild منفصلة مطلوبة
  },
});
