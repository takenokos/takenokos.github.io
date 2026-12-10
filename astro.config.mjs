// @ts-check
import { defineConfig } from 'astro/config';

import preact from "@astrojs/preact";

import tailwindcss from "@tailwindcss/vite";

import sitemap from "@astrojs/sitemap";

import icon from "astro-icon";

import auth from 'auth-astro';

import netlify from "@astrojs/netlify";

// https://astro.build/config
export default defineConfig({
  site: "https://takenokos.netlify.app",
  integrations: [
    preact({ compat: true }),
    // /terms and /tags now redirect, /admin is private and /faq is unlinked: keep all four out of the sitemap
    sitemap({
      filter: (page) =>
        !/\/(terms|tags|faq)\/?$/.test(page) && !/\/admin(\/|$)/.test(page),
    }),
    icon(),
    auth(),
  ],
  output: 'server',
  vite: {
    ssr: {
      noExternal: ['gsap','milkdown-plugin-placeholder']
    },
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': '/src',
        '@db': '/src/db',
      }
    },
    // 预打包，避免依赖在会话中途被发现而重新优化，导致页面 504 后不水合
    optimizeDeps: {
      include: ['gsap', 'gsap/ScrollToPlugin'],
    }
  },

  adapter: netlify({ edgeMiddleware: true })
});
