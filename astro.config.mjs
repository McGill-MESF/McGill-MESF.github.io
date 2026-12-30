import { defineConfig } from 'astro/config';

export default defineConfig({
  // Set SITE_URL once the web address is known. It is needed for the image shown when the site is shared.
  site: process.env.SITE_URL || undefined,
  devToolbar: { enabled: false },
  // English only for now. Adding 'fr' here later puts French pages under /fr/.
  i18n: { locales: ['en'], defaultLocale: 'en' },
});
