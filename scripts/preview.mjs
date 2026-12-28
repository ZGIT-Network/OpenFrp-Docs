import { parseArgs } from 'node:util'
import { serve } from 'vitepress'

const { values } = parseArgs({
  options: {
    port: { type: 'string', default: '4173' },
    host: { type: 'string' },
    base: { type: 'string' }
  }
})

// VitePress 1.x serves text/markdown and text/plain without a character set.
// Use the same UTF-8 response headers as the deployment.
const app = await serve({ root: 'docs', port: Number(values.port), base: values.base })
app.server.prependListener('request', (req, res) => {
  const path = req.url.split('?')[0]
  if (path.endsWith('.md')) res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
  if (/\/llms(-full)?\.txt$/.test(path)) res.setHeader('Content-Type', 'text/plain; charset=utf-8')
})
