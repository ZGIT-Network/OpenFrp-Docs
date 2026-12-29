# OpenFrp 官方文档

站点使用 VitePress 1.6，正文位于 `docs/`，导航与构建配置位于 `docs/.vitepress/`。建议使用 Node.js 22 与 Yarn Classic。

## 本地开发

```sh
yarn install --frozen-lockfile
yarn docs:dev
```

## 构建与检查

```sh
yarn docs:build
yarn docs:check
yarn docs:preview --port 4173
```

发布目录为 `docs/.vitepress/dist`。请在生产构建后验证纯文本链接与复制按钮。预览命令读取构建产物，重新构建后请重启预览服务。

## 贡献文章

1. 从主分支新建分支，在合适的目录添加 Markdown。在文件开头的 YAML 中填写一行 `description`，正文用一个一级标题。将文章加入侧栏，并在相关指南中链接。
2. 使用稳定的段落锚点，例如 `## 检查本地服务 {#local}`。站内链接使用 `/use/`、`/use/frpc` 等路径。操作截图应提供替代文字，关键步骤也要写在正文中。
3. 命令注明系统、架构、适用版本和预期结果。分享前删除私钥、账号、授权头、二维码、真实连接参数及其他敏感信息。
4. 运行构建与检查，核对相关教程、深浅色模式和移动端，再提交分支供审阅。

## 发布示例及日志

- 网站教程请遵守 [OpenFrp 内容策略](https://www.openfrp.net/content/)。中国大陆节点会屏蔽 TCP 隧道中的明文 HTTP 流量，请使用 HTTP、HTTPS 隧道或已配置 TLS 的网站示例。涉及域名、端口的截图请与正文一并核对。
- 日志以 OpenFrp 发行的 Frpc 为准，请注明 `--version` 的输出。可省略时间、源码位置、RunID 等信息，保留隧道类型、启动结果和报错原因。上游客户端的提示请单独注明。
- 本机测试时请说明 Frpc、服务端及本地应用的运行位置。本机连接成功只能确认客户端的行为，节点规则以平台公布的要求为准。

## Markdown 与 AI 入口

构建钩子根据 VitePress 收录的页面生成 `/llms.txt`、`/llms-full.txt` 和与源文件同路径的单页 Markdown。旧版 INI 参数只列入历史资料。站点地图由 VitePress 生成。默认来源是 `https://docs.openfrp.net`，Vercel 分支预览优先使用当前部署的地址，独立部署可在构建与检查时指定相同的 `DOCS_ORIGIN`。

部署时请保留 `.md` 和 `.txt` 路径，为它们分别返回 `text/markdown; charset=utf-8` 和 `text/plain; charset=utf-8`。Vercel 配置已包含这两条规则。
