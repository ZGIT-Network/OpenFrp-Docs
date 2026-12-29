---
description: 排查域名不生效、证书错误、403、404、502、503、重定向循环、WebSocket 和 Webhook 故障。
---

# 网页打不开或显示错误

## 隧道已启动，为什么网站无法访问？ {#protocol}

请先查看 Frpc 日志中「启动成功」一行开头的隧道类型。

| 隧道类型 | 访问地址示例 | 说明 |
| --- | --- | --- |
| `[http]` | `http://app.example.com/` | 使用绑定域名，确认已设置 CNAME |
| `[https]` | `https://app.example.com/` | 检查站点或 Frpc 所用的证书 |
| `[tcp]` | `https://app.example.com:37658/` | 先为网站配置 TLS，使用证书对应的域名及远程端口 |

**中国大陆节点会屏蔽 TCP 隧道中的明文 HTTP 流量。** 若您在本地使用 HTTP，外网仍需通过 HTTP 访问，请[创建 HTTP 隧道并绑定域名](/use/#create)。若需保留 TCP 远程端口，请先[配置 TLS](/use/configuration/advanced#tcp-tls)。仅将地址栏中的 `http://` 改为 `https://` 无法使网站支持 HTTPS。

以下命令均以 `app.example.com` 为例，请替换为您的域名。

## 域名不生效或解析到旧节点 {#dns}

若日志中提示「检测到您的域名 … 未解析到节点域名」，请在域名解析控制台查看 CNAME 记录，并与[隧道详情](/use/configuration/others#设置解析)中的地址对照。若您已添加记录，请再查询解析结果。

```sh
nslookup app.example.com
nslookup -type=CNAME app.example.com
```

1. 如果显示 `NXDOMAIN`，核对拼写、域名状态和权威 DNS 服务商。`example.com` 下的 `app` 与 `www` 是两个不同的主机记录。
2. 对照隧道详情的节点地址。CNAME 记录值应为主机名，不含协议、端口或路径。迁移节点后检查旧记录和缓存。
3. 若服务商启用了代理或 CNAME 展平，可能只返回 IP。此时到 DNS 控制台核对真实目标，不能仅凭缺少 CNAME 判断失败。
4. 只有部分网络异常时，比较各网络解析结果，留意冲突的 A、AAAA 记录和旧缓存的 TTL。清除本机缓存无法刷新上游缓存。

Windows 可在终端执行 `ipconfig /flushdns`。使用 systemd-resolved 的 Linux 可执行 `resolvectl flush-caches`。清理前请先记录原解析结果，随后再次执行 `nslookup` 查看解析是否已生效。

## 本地能开，域名却显示别的网站 {#host}

如果您在同一端口上搭建了多个网站，Web 服务器通常会根据请求中的 `Host` 判断需要访问哪个站点。因此，直接访问本地 IP 时显示的网站与使用域名访问时可能不同。

请在网站所在的电脑上依次运行以下命令。第一条直接访问本地网站，第二条在访问本地网站时指定域名，第三条通过 HTTPS 隧道访问。Windows PowerShell 用户请将 `curl` 改为 `curl.exe`。

```sh
curl -i --max-time 8 http://127.0.0.1:8088/
curl -i --max-time 8 -H 'Host: app.example.com' http://127.0.0.1:8088/
curl -i --max-time 8 https://app.example.com/
```

若第二条命令返回了其他站点的内容，请检查 Nginx 的 `server_name`、Apache 的 `ServerName` 或网站面板中绑定的域名。如果只有外部请求异常，继续检查域名、隧道类型和节点状态。不要公开响应中的 Cookie 或个人数据。

## 浏览器提示证书不受信任 {#tls}

检查设备时间、浏览器地址、证书有效期、证书包含的域名和完整证书链。自动 TLS 生成的自签名证书可能不受信任。正式发布请使用受信任证书，详见[自动 TLS 与证书](/use/configuration/advanced)。解决前不要输入密码或跳过校验。

## HTTP 403、404、502、503 与重定向 {#status}

以 `503 Service Unavailable` 为例，网站自身、反向代理及节点均有可能返回该状态码。请先在内网访问相同的页面，再从外网访问一次，同时查看 Web 服务器的访问日志。若本地访问时也返回 503，请优先检查网站及其依赖的服务。

| 现象 | 优先检查 |
| --- | --- |
| `400`、`Invalid Host header` | 外部域名是否被应用允许，HTTP 是否误发到 TLS 端口。仅添加需要的主机名 |
| `401` / `403 Forbidden` | 登录、应用权限、来源规则和 Host 校验。不要为排障关闭全部校验 |
| `404 Not Found` | URL 路径、站点绑定、反向代理前缀、单页应用刷新路由 |
| `502 Bad Gateway` | 代理能否访问上游，目标地址、端口、HTTP 与 HTTPS 是否一致 |
| `503 Service Unavailable` | 检查隧道是否在线，域名与协议是否对应，DNS 是否指向当前节点，再检查后端是否返回 503 |
| `504 Gateway Timeout` | 检查本地访问同一页面所需的时间，以及反向代理的超时设置 |
| `ERR_TOO_MANY_REDIRECTS` | 查看每次响应的 `Location`，检查应用、代理和强制 HTTPS 是否互相跳转 |

如果跳回 `localhost`、内网 IP 或旧域名，请检查应用的公开 URL 和重定向设置。需要依赖转发头时只信任已知代理。

## 首页正常，部分功能失效 {#ws}

- **样式或脚本丢失**：在浏览器开发者工具的「网络」中查看失败资源的完整地址，修正资源路径和应用的基础 URL。HTTPS 页面引用 HTTP 资源可能被阻止。
- **WebSocket 或热更新断开**：检查浏览器 WS 请求的主机名、端口和路径。HTTPS 页面通常需要 `wss://`。确认中间代理支持协议升级，并检查外部地址是否误指向访问者自己的 `localhost`。
- **Webhook 收不到**：核对服务商保存的完整回调地址、请求方法、路径、证书和签名校验。发一次测试事件，按时间对照服务商响应与应用日志。不要通过关闭验签来排查。详见[开发联调](/use/frpc-local-debug)。
