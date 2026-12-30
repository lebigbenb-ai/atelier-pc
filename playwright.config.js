// Configuration des tests automatisés ATELIER PC.
const { defineConfig } = require('@playwright/test');
const telephone = (width, height) => ({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
const ordinateur = (width, height) => ({ viewport: { width, height }, deviceScaleFactor: 1 });

module.exports = defineConfig({
  testDir: './tests',
  timeout: 150_000,
  expect: { timeout: 30_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/results.json' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    locale: 'fr-FR',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 40_000,
    // WebGL logiciel : le moteur 3D s'exécute même sans carte graphique.
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
  },
  webServer: { command: 'python3 -m http.server 4173 --bind 127.0.0.1', url: 'http://127.0.0.1:4173', stderr: 'ignore', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'iphone-390', use: telephone(390, 844) },
    { name: 'ordinateur-1366', use: ordinateur(1366, 768), testIgnore: /compatibilite\.spec/ },
    { name: 'mobile-430', use: telephone(430, 932), testMatch: /responsive\.spec/ },
    { name: 'tablette-768', use: telephone(768, 1024), testMatch: /responsive\.spec/ },
    { name: 'grand-ecran-1920', use: ordinateur(1920, 1080), testMatch: /responsive\.spec/ },
  ],
});
