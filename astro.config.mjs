// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: "https://andreirepo.com/",

  markdown: {
    shikiConfig: {
      // Two themes, so a code block follows the page instead of putting a
      // GitHub-dark slab inside a cream article. `defaultColor: false` makes
      // Shiki emit --shiki-light/--shiki-dark custom properties and leaves the
      // colour choice to CSS (see .astro-code in global.css).
      //
      // Both themes are chosen for contrast, not for taste: github-dark's
      // comment colour (#6a737d) only reaches 3.05:1 on its own background, and
      // github-light's uses that same grey, which fails on a warm surface.
      // github-light-high-contrast / github-dark-default keep every visible
      // token above 4.5:1.
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-default' },
      defaultColor: false,
      // Wrapping was tried and reverted: it turns an ASCII diagram (arrows
      // positioned with spaces) into noise. Code blocks scroll sideways on a
      // phone instead, which readers of code expect.
    },
  },

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [
    // "/" is a 301 to /en/ (see nginx.conf). Listing a redirect as a page makes
    // crawlers fetch it, follow it, and discard it — a sitemap should only name
    // URLs that return their own content.
    sitemap({
      filter: (page) =>
        page !== "https://andreirepo.com/" && !page.includes("/blog/tag/"),
    }),
  ],
});