import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { SiteConfig } from 'vitepress'

const preview = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL
export const origin = new URL(process.env.DOCS_ORIGIN ||
  (preview ? 'https://' + preview : 'https://docs.openfrp.net')).origin

function section(file: string) {
  if (file.endsWith('/frpc-old.md')) return '历史资料'
  if (file.startsWith('problems/')) return '常见问题与排障'
  if (/^(guides|use\/(configuration|other))\//.test(file)) return '场景与应用'
  if (file.startsWith('use/') && !['use/index.md', 'use/security.md', 'use/tunnel.md', 'use/manage.md'].includes(file))
    return '客户端与部署'
  if (file.startsWith('ai/')) return 'AI 阅读'
  return '入门'
}

// Keep commands and configuration verbatim, including comments and shell variables.
function cleanBody(body: string, url: string) {
  let fenced = false
  return body.split('\n').map(line => {
    if (/^\s*```/.test(line)) fenced = !fenced
    if (fenced || /^\s*```/.test(line)) return line
    if (/^\s*(?:<TunnelPicker|<span id="[^"]+"><\/span>|\[\[TOC\]\])/.test(line)) return ''
    return line
      .replace(/^:::\s*(tip|warning|danger|info)\s*(.*)$/, (_, type, title) =>
        '> **' + (title || ({ tip: '提示', warning: '注意', danger: '安全警告', info: '说明' } as Record<string,string>)[type]) + '**')
      .replace(/^:::\s*$/, '')
      .replace(/ \{#[^}]+\}$/, '')
      .replace(/<br\s*\/?>/gi, ' ')
      // Built images are fingerprinted. Link to the illustrated source instead of a stale asset URL.
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, (_, alt) => alt ? '[插图：' + alt + '](' + url + ')' : '')
      .replace(/\]\(((?:\.{0,2}\/|#)[^)\s]*)\)/g, (_, href) => '](' + new URL(href, url).href + ')')
  }).join('\n').trim()
}

export async function publishMarkdown({ srcDir, outDir, pages }: SiteConfig) {
  const groups = new Map<string, string[]>()
  const full: string[] = []
  const files = pages.filter(p => p.endsWith('.md') && p !== '404.md').sort()
  for (const file of files) {
    const raw = (await readFile(join(srcDir, file), 'utf8')).replace(/\r\n/g, '\n')
    const frontmatter = raw.match(/^---\n([\s\S]*?)\n---\n/)?.[0] ?? ''
    const source = raw.slice(frontmatter.length).trim()
    const title = file === 'index.md' ? 'OpenFrp 官方文档' : frontmatter.match(/^title: (.+)$/m)?.[1] ?? source.match(/^# (.+)$/m)?.[1]
    const description = file === 'index.md' ? '平台简介、快速入门、社区交流与视频教程。' : frontmatter.match(/^description: (.+)$/m)?.[1]
    if (!title || !description) throw new Error('请补充页面标题和 description：' + file)
    const url = origin + '/' + file.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
    const md = origin + '/' + file
    const body = file === 'index.md'
      ? cleanBody(source, url).replace(/^# /gm, '## ').replace(/\n(?:[ \t]*\n)+/g, '\n\n')
      : cleanBody(source, url).replace(/^# .+\n/, '').trim()
    const article = '# ' + title + '\n\n> ' + description + '\n\n[网页原文](' + url + ') · [内容策略](https://www.openfrp.net/content/)\n\n' + body + '\n'
    const target = join(outDir, file)
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, article)
    const group = section(file)
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group)!.push('- [' + title + '](' + md + '): ' + description)
    if (group !== '历史资料') full.push(article)
  }

  const intro = [
    '# OpenFrp 官方文档',
    '> 请以 OpenFrp 发行版的[运行日志](' + origin + '/use/frpc.md)为准。「登入成功」仅表示已连接节点，请继续查看每条隧道的启动结果。请勿索取用户密钥、密码或完整配置。',
    '> 中国大陆节点会屏蔽 TCP 隧道中的明文 HTTP 流量。发布网站请使用 HTTP、HTTPS 隧道，或为 TCP 隧道映射的网站[配置 TLS](' + origin + '/use/configuration/advanced.md)。所有穿透内容均须符合[内容策略](https://www.openfrp.net/content/)。'
  ].join('\n\n')
  const index = [intro, '## 汇总\n\n- [全部现行文档](' + origin + '/llms-full.txt)']
  for (const key of ['入门', '客户端与部署', '场景与应用', '常见问题与排障', 'AI 阅读', '历史资料']) {
    if (groups.has(key)) index.push('## ' + key + '\n\n' + groups.get(key)!.join('\n'))
  }
  await writeFile(join(outDir, 'llms.txt'), index.join('\n\n') + '\n')
  await writeFile(join(outDir, 'llms-full.txt'), [intro, ...full].join('\n\n---\n\n'))
}
