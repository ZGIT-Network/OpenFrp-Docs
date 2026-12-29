import { defineConfig } from 'vitepress'
import { origin, publishMarkdown } from './markdown.mts'

export default defineConfig({
  title: 'OpenFrp Docs',
  description: 'OpenFrp 官方使用文档，包含内网穿透入门、隧道配置、客户端使用与常见问题。',
  lang: 'zh-CN',
  srcExclude: ['**/README.md'],
  lastUpdated: true,
  cleanUrls: true,
  sitemap: { hostname: origin },
  head: [
    ['link', { rel: 'alternate', type: 'text/plain', title: 'LLM 文档索引', href: '/llms.txt' }],
  ],
  transformHead({ pageData }) {
    if (pageData.isNotFound) return
    return [['link', {
      rel: 'alternate', type: 'text/markdown', title: pageData.title,
      href: '/' + pageData.relativePath,
    }]]
  },
  buildEnd: publishMarkdown,
  themeConfig: {
    darkModeSwitchLabel: '切换主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    docFooter: { prev: '上一篇', next: '下一篇' },
    outline: { label: '本页目录', level: [2, 3] },
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '文档目录',
    lastUpdated: { text: '最后更新' },
    nav: [
      { text: '首页', link: '/' },
      { text: '常见问题', link: '/problems/' },
      { text: '使用教程', link: '/use/' },
      { text: '配置指南', link: '/guides/' }
    ],
    sidebar: [
      { text: '开始使用', items: [
        { text: '创建第一条隧道', link: '/use/' },
        { text: '选择协议与端口', link: '/use/tunnel' },
        { text: '隧道管理', link: '/use/manage' },
        { text: '服务规范与使用注意事项', link: '/use/security' },
      ] },
      { text: '客户端与部署', collapsed: false, items: [
        { text: 'CPL 跨平台启动器', link: '/use/desktop-launcher' },
        { text: 'FRPC 命令行', link: '/use/frpc' },
        { text: 'Docker 部署', link: '/use/configuration/docker' },
        { text: '开机启动', link: '/use/boot-on-startup' },
        { text: '本地开发与 Webhook', link: '/use/frpc-local-debug' },
      ] },
      { text: '使用场景', collapsed: false, items: [
        { text: '配置指南与 NAS', link: '/guides/' },
        { text: '网站与域名', collapsed: true, items: [
          { text: 'HTTP / HTTPS 网站', link: '/use/configuration/others' },
          { text: '自动 TLS 与证书', link: '/use/configuration/advanced' },
          { text: '宝塔网站', link: '/use/configuration/bt' },
          { text: '获取访问者真实 IP', link: '/use/proxy-protocol' },
          { text: 'Natayark 免费域名', link: '/use/other/free-domain' },
        ] },
        { text: '游戏与语音', collapsed: true, items: [
          { text: 'Minecraft 联机', link: '/use/configuration/minecraft' },
          { text: 'Minecraft 代理与后端', link: '/use/other/minecraft-service' },
          { text: 'Terraria 泰拉瑞亚', link: '/use/configuration/terraria' },
          { text: 'TeamSpeak 语音', link: '/use/configuration/teamspeak' },
        ] },
        { text: '远程访问', collapsed: true, items: [
          { text: 'Windows 远程桌面', link: '/use/configuration/rdp' },
          { text: 'VNC 远程桌面', link: '/use/configuration/vnc' },
          { text: 'SSH 远程终端', link: '/use/configuration/ssh' },
        ] },
      ] },
      { text: '查找问题', items: [
        { text: '常见问题与日志', link: '/problems/' },
        { text: '连接失败与延迟', link: '/problems/diagnose' },
        { text: '网站、DNS 与证书', link: '/problems/web' },
        { text: '如何反馈问题', link: '/problems/feedback' },
      ] },
      { text: '更多资源', items: [
        { text: 'AI 阅读与知识库', link: '/ai/' },
        { text: '社区与贡献', link: '/#官方用户交流-反馈群' },
      ] },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/ZGIT-Network/OpenFrp-Docs' }],
    editLink: {
      pattern: 'https://github.com/ZGIT-Network/OpenFrp-Docs/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页'
    },
    search: {
      provider: 'local',
      options: {
        disableQueryPersistence: true,
        miniSearch: {
          options: {
            // Include phrases starting at Chinese word boundaries for MiniSearch prefix queries.
            tokenize(text: string, field?: string) {
              const words = text.match(/\p{Script=Han}+|[a-zA-Z0-9]+/gu) || []
              // MiniSearch omits the field for a query. The browser receives this
              // function alone, so keep indexing helpers local to the callback.
              if (!field) return words
              const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' })
              return words.flatMap(word => {
                if (!/\p{Script=Han}/u.test(word)) return [word]
                return Array.from(segmenter.segment(word), ({ index }) =>
                  index === 0 ? word : word.slice(index, index + 10))
              })
            }
          },
          searchOptions: { combineWith: 'AND', fuzzy: false, prefix: true }
        },
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            noResultsText: '没有找到相关结果',
            resetButtonTitle: '清除查询条件',
            displayDetails: '切换内容显示',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
          }
        }
      }
    },
    notFound: {
      title: '页面未找到',
      quote: '链接可能已更新，请返回首页或搜索关键词。',
      linkText: '返回首页'
    }
  }
})
