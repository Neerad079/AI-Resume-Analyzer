import process from 'node:process'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Where the site lives. Vercel fills this in by itself; anywhere else, set SITE_URL when you build.
const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || ''
const site = host && new URL(host.includes('://') ? host : `https://${host}`).origin

// Shared links need complete addresses, and so do robots.txt and the sitemap.
// Without a known address the page still works, so those lines are left out.
const address = {
  name: 'site-address',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => (site ? {
      html: html.replace('content="/share.jpg"', `content="${site}/share.jpg"`),
      tags: [
        { tag: 'link', attrs: { rel: 'canonical', href: `${site}/` } },
        { tag: 'meta', attrs: { property: 'og:url', content: `${site}/` } },
      ],
    } : html),
  },
  generateBundle() {
    const file = (fileName, lines) => this.emitFile({ type: 'asset', fileName, source: `${lines.join('\n')}\n` })
    file('robots.txt', ['User-agent: *', 'Allow: /', ...(site ? ['', `Sitemap: ${site}/sitemap.xml`] : [])])
    if (site) {
      file('sitemap.xml', [
        '<?xml version="1.0" encoding="UTF-8"?>',
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}/</loc></url><url><loc>${site}/privacy</loc></url></urlset>`,
      ])
    }
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), address],
  server: { port: 5173, strictPort: true }, // the server turns away pages from other ports, so stop instead of slipping to 5174
  build: { chunkSizeWarningLimit: 600 }, // the 3D pile is one big file, loaded by itself after the page
})
