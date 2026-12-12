import { defineConfig } from 'vite';

// نفس إعداد البورتفوليو المجرّب: مسار نسبي ./ ليعمل على أي استضافة ثابتة
export default defineConfig({
  base: './',
  build: { target: 'es2020' },
});
