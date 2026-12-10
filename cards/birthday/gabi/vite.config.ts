import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')
  const siteUrl = env.VITE_SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
  const site = siteUrl ? new URL(siteUrl) : null
  if (site && !['https:', 'http:'].includes(site.protocol)) throw new Error('VITE_SITE_URL must be an HTTP(S) URL')

  return {
    plugins: [react(), {
      name: 'birthday-sharing-metadata',
      transformIndexHtml(html) {
        if (!site) return html
        const canonical = `${site.origin}/`
        return {
          html: html.replace(
            /(<meta (?:property|name)="(?:og:image|twitter:image)" content=")[^"]*"/g,
            (_, prefix: string) => `${prefix}${canonical}social-preview.png"`,
          ),
          tags: [
            { tag: 'link', attrs: { rel: 'canonical', href: canonical }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:url', content: canonical }, injectTo: 'head' },
          ],
        }
      },
    }],
    base: './',
    server: { port: 5174, strictPort: true },
  }
})
