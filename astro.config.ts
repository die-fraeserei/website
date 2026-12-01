import path from 'path';
import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';

import { defineConfig, fontProviders } from 'astro/config';

import { unified } from '@astrojs/markdown-remark';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';
import compress from 'astro-compress';

import astrowind from './vendor/integration';

import { readingTimeRemarkPlugin, responsiveTablesRehypePlugin } from './src/utils/frontmatter';
import { projectImagesRehypePlugin } from './src/utils/rehype-project-images';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Astro caches rendered Markdown (.astro/data-store.json) and only clears that cache when the serialisable part of
// this config changes – plugin functions are ignored. Passing a hash of our plugin's source as an option makes every
// change to the plugin invalidate the cache automatically (no `astro dev --force` needed).
const sourceHash = (file: string) =>
  createHash('sha256')
    .update(readFileSync(path.resolve(__dirname, file)))
    .digest('hex')
    .slice(0, 12);

export default defineConfig({
  output: 'static',

  // Prefetch links as they enter the viewport for snappier navigations
  // (works together with <ClientRouter />, which enables prefetch by default).
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },

  // Native Fonts API: downloads the fonts from Fontsource at build time and
  // self-hosts them (no requests to third-party font CDNs at runtime: GDPR).
  // Inter = body text, Barlow Condensed = headings (matches the sticker lettering).
  // Injected via <Font /> in Layout.astro, consumed in CustomStyles.astro.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-inter',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Barlow Condensed',
      cssVariable: '--font-barlow-condensed',
      weights: [600, 700, 800],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif'],
    },
  ],

  integrations: [
    sitemap(),
    icon({
      // Local SVG icons (used as <Icon name="file-name" />) live next to the other assets.
      iconDir: 'src/assets/icons',
      include: {
        tabler: ['*'],
        'flat-color-icons': [
          'template',
          'gallery',
          'approval',
          'document',
          'advertising',
          'currency-exchange',
          'voice-presentation',
          'business-contact',
          'database',
        ],
      },
    }),

    compress({
      // csso off on purpose: its parser doesn't understand the media range
      // syntax Tailwind v4 emits for breakpoints (`@media (width>=48rem)`) and
      // silently drops every one of those blocks — the site then renders as if
      // all `md:`/`lg:` classes were missing. lightningcss parses it correctly.
      CSS: { csso: false, lightningcss: { minify: true } },
      HTML: {
        'html-minifier-terser': {
          removeAttributeQuotes: false,
        },
      },
      Image: false,
      JavaScript: true,
      SVG: false,
      Logger: 1,
    }),

    astrowind({
      config: './src/config.yaml',
    }),
  ],

  image: {
    // Only local images (optimised by Sharp); no remote image domains allowed.
    domains: [],
    // Emit responsive styles for the native <Image layout=…> used by
    // src/components/common/Image.astro.
    responsiveStyles: true,
  },

  markdown: {
    processor: unified({
      remarkPlugins: [readingTimeRemarkPlugin],
      rehypePlugins: [
        responsiveTablesRehypePlugin,
        [projectImagesRehypePlugin, { sourceHash: sourceHash('src/utils/rehype-project-images.ts') }],
      ],
    }),
    shikiConfig: {
      // Light-only site: single code theme.
      theme: 'github-light',
    },
  },

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
    },
  },
});
