import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    permissions: ['notifications', 'alarms', 'storage'],
  },
  webExt: {
    binaries: {
      brave: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    },
  },
});
