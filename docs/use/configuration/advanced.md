---
description: 区分已有 HTTPS、自动 TLS 和强制 HTTPS，配置证书并验证浏览器访问。
---

# HTTPS 与自动 TLS

中国大陆节点会屏蔽 TCP 隧道中的明文 HTTP 流量。如您的网站只提供 HTTP 服务，可直接使用 [HTTP 隧道](/use/configuration/others#http-https隧道)。若需要通过 HTTPS 访问，则可以在网站上配置证书，或使用 Frpc 提供的自动 TLS 功能。

::: warning 注意
请遵守节点的建站、实名及备案要求。启用 TLS 后，穿透内容仍须符合[内容策略](https://www.openfrp.net/content/)。
:::

## 哪些情况下需要开启自动 TLS？ {#自动tls-https-配置}

| 本地实际能打开的网址 | 希望外部如何访问 | 建议配置 |
| --- | --- | --- |
| `https://app.example.com:8443` | `https://app.example.com` | HTTPS 隧道指向本地 8443，保留原站点 TLS，关闭自动 TLS |
| `http://127.0.0.1:8088` | `https://app.example.com` | HTTPS 隧道指向本地 8088，由 OpenFrpc 自动 TLS 处理证书，或先在本地反向代理配置 HTTPS |
| `http://127.0.0.1:8088` | `http://app.example.com` | HTTP 隧道，绑定域名，无需开启自动 TLS |
| `http://127.0.0.1:8088` | `https://app.example.com:37658` | TCP 隧道，本地端口填写 `8088`，配置自动 TLS 及证书 |
| `https://app.example.com:8443` | `https://app.example.com:37658` | TCP 隧道，本地端口填写 `8443`，保留网站原有的 HTTPS 配置 |

## 本地只有 HTTP 时

1. 按[网站配置](/use/configuration/others)准备域名和 DNS，选择支持 HTTPS 的节点。绑定 `app.example.com`，本地端口仍填实际 HTTP 端口，例如 `8088`。
2. 在「高级配置」中找到「自动 TLS」。若使用 CPL，请展开「高级设置」。填写[证书文件名前缀](#certificate)，例如 `site`。
3. 保存配置，重新启动隧道。若日志中显示下列提示，请在浏览器中访问 `https://app.example.com/`，查看网站内容及证书。

```text
[https] 隧道 [web-tls] 启动成功, 请使用 [https://app.example.com] 来连接服务.
```

![HTTPS 隧道的本地端口与域名](./image/of4.png)

![高级配置中的自动 TLS 选项](./image/of3.png)

<span id="如何配置受信任的证书"></span>

## 如何配置受信任的证书 {#certificate}

上图中「自动 TLS」选择了「开启」。在 OpenFrp 发行版 `OF_0.72.1_e260f95c_261204` 中，仅选择「开启」时，Frpc 会生成自签名证书。若浏览器显示证书名称为 `OpenFrpNode`，且提示证书不受信任，请按以下方法配置您自己的证书。

假设您已为 `app.example.com` 申请了受信任的证书，并将证书及私钥分别命名为 `site.crt` 和 `site.key`。

1. 使用命令行启动 Frpc 时，在原命令后添加 `--debug`，查看日志中的「运行环境工作目录」。使用 CPL 时，请在[设置 → Frpc 管理](/use/desktop-launcher#frpc)中开启「启用 Frpc Debug 模式」，重新启动隧道后查看日志。
2. 将 `site.crt` 及 `site.key` 放入上述工作目录。证书文件应包含所需的中间证书，私钥需与证书匹配，且仅允许运行 Frpc 的用户读取。
3. 在「自动 TLS」一栏输入 `site`，无需填写 `.crt` 或 `.key` 后缀。保存并重新启动隧道。
4. 在浏览器中查看证书，确认域名及有效期正确。检查完毕后请关闭调试模式。

> 请勿将私钥或完整的调试日志发送给他人。若通过系统服务或 Docker 启动，工作目录可能与手动运行时不同，请以该进程输出的目录为准。

### 提示 AutoTLS 初始化失败 {#cert-error}

若已填写证书文件名前缀，但对应文件不存在，当前版本会出现以下提示。

```text
[https] 隧道 [web-tls] 启动失败: AutoTLS 初始化失败: gen TLS config error: read certificate: open missing-example.crt: no such file or directory
```

上例中填写的是 `missing-example`，Frpc 会尝试读取 `missing-example.crt` 及 `missing-example.key`。请检查文件名、工作目录及读取权限。Linux 用户还需注意文件名大小写。

## TCP 隧道映射 HTTPS 网站 {#tcp-tls}

若您希望访问时保留远程端口，例如 `https://app.example.com:37658/`，可在允许建站的节点创建 TCP 隧道。

- **本地网站已启用 HTTPS**，请填写网站实际使用的 HTTPS 端口，自动 TLS 保持关闭。
- **本地网站仅提供 HTTP**，请填写实际的 HTTP 端口，按[上文](#certificate)为该 TCP 隧道配置自动 TLS 及证书。

使用本地 TOML 配置文件时，假设证书及私钥分别为 `site.crt` 和 `site.key`，在相应的 `[[proxies]]` 配置段中填写以下配置项即可。请勿将此项写入 `[transport]` 配置段。

```toml
autoTLS = "site"
```

将证书对应的域名解析至节点，使用 `https://域名:远程端口/` 访问。TCP 隧道日志中的地址仅包含主机及端口，直接使用节点域名访问可能出现证书域名不匹配的提示。

### 「自动 TLS」「强制 HTTPS」及 --force-tls 有什么区别？ {#tls-options}

| 选项 | 作用 |
| --- | --- |
| 隧道中的「自动 TLS」 | 由 Frpc 使用证书处理访问者发起的 TLS 连接 |
| HTTPS 隧道中的「强制 HTTPS」 | 将同一域名下的 HTTP 请求重定向至 HTTPS |
| Frpc 命令行的 `--force-tls` | 强制 Frpc 使用 TLS 连接节点，不会为网站配置 HTTPS |

仅启用「数据加密」、修改远程端口或在命令行中添加 `--force-tls`，均不能将明文 HTTP 网站改为 HTTPS。

## 强制 HTTPS 与循环跳转

强制 HTTPS 用于把同域名下的 HTTP 请求重定向到 HTTPS，可能影响原有 HTTP 隧道。先确认 HTTPS 单独访问正常，再考虑启用。检查原路径和查询参数是否保留，避免本地应用又重定向回 HTTP。

```sh
curl -I http://app.example.com/path
curl -I https://app.example.com/path
```

第一条应返回指向 HTTPS 的重定向。第二条不应反复跳回原地址。若应用不支持 HEAD，可改用 `curl -i` 发起 GET。[排查证书或重定向错误](/problems/web#tls)。

<span id="tcp-隧道可以开自动-tls-吗"></span>

## 游戏及 SSH 隧道需要开启自动 TLS 吗？

中国大陆节点的上述限制针对明文 HTTP 流量。普通 Minecraft、SSH 等服务请按各自协议配置，客户端不支持此种 TLS 连接时请勿开启自动 TLS。维护历史 INI 配置时请参阅[旧版参数](/use/other/frpc-old)。
