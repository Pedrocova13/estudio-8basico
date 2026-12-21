import { defineConfig } from '@playwright/test';

/** E2E con el Chrome ya instalado (no descarga navegadores). Prueba la versión compilada, igual que en producción. */
export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173', channel: 'chrome', locale: 'es-CL', serviceWorkers: 'allow' },
  webServer: { command: 'npm run build && npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 120_000 },
});
