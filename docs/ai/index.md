---
description: 获取单页 Markdown、llms.txt 和整站文本，用于 AI 问答、检索与知识库同步。
---

# 使用 AI 阅读 OpenFrp 文档

如需将某篇教程提供给 AI 助手，点击该页上方的「复制 Markdown」，随后将复制的内容粘贴至对话框即可。若浏览器不允许访问剪贴板，请点击「查看原文」手动复制。

上述操作仅复制文档内容。本站不会自动将您的配置文件或运行日志发送给 AI 助手。

## 选择文档格式

| 文件 | 用途 |
| --- | --- |
| [llms.txt](/llms.txt) | 文档索引，包含各篇教程的标题、简介及 Markdown 链接 |
| 单页 Markdown | 获取单篇教程。例如，[入门教程](/use/index.md)对应 `/use/index.md`，[FRPC 使用教程](/use/frpc.md)对应 `/use/frpc.md` |
| [llms-full.txt](/llms-full.txt) | 导入现行文档到知识库，包含每篇的网页来源，不含已过时的独立旧版参数页 |
| [sitemap.xml](/sitemap.xml) | 获取 HTML 页面列表，供搜索引擎和爬虫发现页面 |

如需通过程序获取当前页面的 Markdown 地址，可读取网页中 `link[rel="alternate"][type="text/markdown"]` 的 `href` 属性。文档中的截图请点击「网页原文」查看。

文档索引及正文随本站构建一并更新。节点状态、账号权限及软件版本请以管理面板和客户端中显示的信息为准。

## 使用前请注意

请说明使用的节点地区、隧道类型及 Frpc 版本。中国大陆节点会屏蔽 TCP 隧道中的明文 HTTP 流量，映射网站请使用 HTTP、HTTPS 隧道或[配置 TLS](/use/configuration/advanced#tcp-tls)。使用任何节点均须遵守[内容策略](https://www.openfrp.net/content/)。

OpenFrp 发行版的[运行日志](/use/frpc#logs)与上游客户端有所不同。例如「登入成功」表示已登录节点，请继续提供对应隧道的启动结果及报错原因。

## 提问示例 {#ask}

以「宿主机可以访问网站，Docker 中的 FRPC 却提示无法连接到本地服务」为例，您可以复制 [Docker 配置说明](/use/configuration/docker)及[本地服务的检查方法](/problems/diagnose#local)，并附上以下信息。

::: warning 注意
请勿将用户密钥、账号密码、Cookie、授权链接、证书私钥、完整配置文件及包含个人信息的截图发送给 AI 助手。如需附上日志，请先参阅[反馈问题时的注意事项](/problems/feedback)。
:::

```text
我的系统是 Linux x86_64，FRPC 在 Docker 容器中运行，网络模式为 bridge。
网站搭建在宿主机上，在宿主机访问 http://127.0.0.1:8088/ 正常。
我创建了一条 HTTP 隧道，已绑定域名并设置 CNAME，管理面板显示在线。
从外网访问时，FRPC 的日志中出现以下报错。
[web-demo] 无法连接到本地服务 [127.0.0.1:8088] error: dial tcp 127.0.0.1:8088: connect: connection refused

这里的 127.0.0.1 指的是宿主机还是容器？
请根据所附的 OpenFrp 文档说明本地地址应如何填写，并注明对应章节。
```

## 同步到知识库

以下命令分别用于下载文档索引、单篇 FRPC 使用教程及现行文档全文。

```sh
curl -fsSL https://docs.openfrp.net/llms.txt -o llms.txt
curl -fsSL https://docs.openfrp.net/use/frpc.md -o frpc.md
curl -fsSL https://docs.openfrp.net/llms-full.txt -o llms-full.txt
```

1. 优先通过索引按需取用单页。已导入全文时避免重复导入各单页。历史资料只用于明确指定旧版的问题。
2. 按文章标题和二级标题分段，保留原文链接、平台、协议和版本限制。不要拆开代码块和解释它的前提。
3. 定期重新获取索引，对比正文变化，替换旧分段并移除已下线文章。同步失败时保留上一份成功版本。
4. 如果要操作账号、创建隧道或修改配置，请让用户确认目标和范围。接口接入以 [OpenFrp API 文档](https://github.com/ZGIT-Network/OPENFRP-APIDOC) 为准。
