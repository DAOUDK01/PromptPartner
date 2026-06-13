import { defineConfig } from 'vite';
import webExtension from 'vite-plugin-web-extension';
import path from 'path';

export default defineConfig({
  plugins: [
    webExtension({
      manifest: 'manifest.json',
      browser: 'chrome',
      skipManifestValidation: false
    }),
  ],
  resolve: {
    alias: {
      '@contextpilot/core': path.resolve(__dirname, '../core/dist'),
      '@contextpilot/shared': path.resolve(__dirname, '../shared/dist')
    }
  }
});