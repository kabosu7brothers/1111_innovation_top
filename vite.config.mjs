import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  // GitHub Pages のリポジトリ名付きURLに対応
  base: command === 'build' ? '/1111_innovation_top/' : '/',
  build: {
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'home/index.html'),
        chat: resolve(import.meta.dirname, 'chat/index.html'),
        question: resolve(import.meta.dirname, 'question/index.html'),
      },
    },
  },
}));
