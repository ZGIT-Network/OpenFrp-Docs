---
description: 获取单页 Markdown、llms.txt 和整站文本，用于 AI 问答、检索与知识库同步。
---

# 使用 AI 阅读 OpenFrp 文档

遇到问题时，打开最相关的教程，点击页首的 **复制 Markdown**，再把内容和已脱敏的实际现象一起交给助手。这个操作只将文章复制到你的剪贴板，不会自动把内容发给 AI。若浏览器不允许复制，可用「查看原文」打开纯文本。

## 选择文档格式

| 入口 | 适合什么情况 |
| --- | --- |
| [llms.txt](/llms.txt) | 先按标题和摘要挑选最相关的文章，减少一次读取的内容 |
| 单页 Markdown | 只问一项配置或一种错误。目录页对应 `/use/index.md`，普通文章如 `/use/frpc.md` |
| [llms-full.txt](/llms-full.txt) | 导入现行文档到知识库，包含每篇的网页来源，不含已过时的独立旧版参数页 |
| [sitemap.xml](/sitemap.xml) | 获取 HTML 页面列表，供搜索引擎和爬虫发现页面 |

单页也可以从页面 HTML 的 `link[rel="alternate"][type="text/markdown"]` 发现。插图请通过 Markdown 中的「网页原文」查看。索引和正文随站点构建更新。域名、节点状态、账号权限、客户端版本以实际使用时的信息为准。

## 怎样提问更有效 {#ask}

复制下方示例并按实际情况替换。建议一次仅提供相关页面和最少的日志。**不要粘贴用户密钥、账号密码、Cookie、授权头、证书私钥、包含个人信息的截图或全量配置。**

```text
请根据我附上的 OpenFrp 官方文档排查问题，注明依据的页面和小节。
我的环境是 Linux x86_64，FRPC 在 Docker bridge 容器内，网页在宿主机。
宿主机访问 http://127.0.0.1:8088/ 正常。
隧道类型为 TCP，面板在线，外部请求时日志显示
connect to local service [127.0.0.1:8088] error: connection refused。
请先说明这个地址在容器里指向哪里，再给出一项只读检查和预期结果。
缺少信息时先说明，不要要求我提供密钥或关闭防护。
```

上例可附上 [Docker 网络](/use/configuration/docker)与[本地服务检查](/problems/diagnose#local)。不确定要提供哪些字段时，使用[反馈模板](/problems/feedback)。

## 同步到知识库

```sh
curl -fsSL https://docs.openfrp.net/llms.txt -o llms.txt
curl -fsSL https://docs.openfrp.net/use/frpc.md -o frpc.md
curl -fsSL https://docs.openfrp.net/llms-full.txt -o llms-full.txt
```

1. 优先通过索引按需取用单页。已导入全文时避免重复导入各单页。历史资料只用于明确指定旧版的问题。
2. 按文章标题和二级标题分段，保留原文链接、平台、协议和版本限制。不要拆开代码块和解释它的前提。
3. 定期重新获取索引，对比正文变化，替换旧分段并移除已下线文章。同步失败时保留上一份成功版本。
4. 如果要操作账号、创建隧道或修改配置，请让用户确认目标和范围。接口接入以 [OpenFrp API 文档](https://github.com/ZGIT-Network/OPENFRP-APIDOC) 为准。
