---
description: 排查域名不生效、证书错误、403、404、502、503、重定向循环、WebSocket 和 Webhook 故障。
---

# 网页打不开或显示错误

先分清入口。TCP 映射本地 HTTP 时，用 `http://节点地址:远程端口/`。HTTP 或 HTTPS 隧道需要使用绑定的域名。下文使用 `app.example.com` 演示，请换成自己的域名。

## 域名不生效或解析到旧节点 {#dns}

```sh
nslookup app.example.com
nslookup -type=CNAME app.example.com
```

1. 如果显示 `NXDOMAIN`，核对拼写、域名状态和权威 DNS 服务商。`example.com` 下的 `app` 与 `www` 是两个不同的主机记录。
2. 对照隧道详情的节点地址。CNAME 记录值应为主机名，不含协议、端口或路径。迁移节点后检查旧记录和缓存。
3. 若服务商启用了代理或 CNAME 展平，可能只返回 IP。此时到 DNS 控制台核对真实目标，不能仅凭缺少 CNAME 判断失败。
4. 只有部分网络异常时，比较各网络解析结果，留意冲突的 A、AAAA 记录和旧缓存的 TTL。清除本机缓存无法刷新上游缓存。

Windows 可在终端执行 `ipconfig /flushdns`。使用 systemd-resolved 的 Linux 可执行 `resolvectl flush-caches`。先记录旧结果，再按需清理并复测。

## 本地能开，域名却显示别的网站 {#host}

同一端口可能托管多个站点。用站点实际域名模拟请求，检查 Nginx 的 `server_name`、Apache 的 `ServerName` 或应用允许的主机名。以下命令分别测试普通本地 HTTP、带指定 Host 的本地 HTTP 和外部 HTTPS。PowerShell 请将 `curl` 写成 `curl.exe`。

```sh
curl -i --max-time 8 http://127.0.0.1:8088/
curl -i --max-time 8 -H 'Host: app.example.com' http://127.0.0.1:8088/
curl -i --max-time 8 https://app.example.com/
```

如果前两次返回不同站点，先修正虚拟主机或站点绑定。如果只有外部请求异常，继续检查域名、隧道类型和节点状态。不要公开响应中的 Cookie 或个人数据。

## 浏览器提示证书不受信任 {#tls}

检查设备时间、浏览器地址、证书有效期、证书包含的域名和完整证书链。自动 TLS 生成的自签名证书可能不受信任。正式发布请使用受信任证书，详见[自动 TLS 与证书](/use/configuration/advanced)。解决前不要输入密码或跳过校验。

## HTTP 403、404、502、503 与重定向 {#status}

同一个状态码可能来自应用、前置代理或节点。对比本地与外部响应的时间、正文和应用访问日志。

| 现象 | 优先检查 |
| --- | --- |
| `400`、`Invalid Host header` | 外部域名是否被应用允许，HTTP 是否误发到 TLS 端口。仅添加需要的主机名 |
| `401` / `403 Forbidden` | 登录、应用权限、来源规则和 Host 校验。不要为排障关闭全部校验 |
| `404 Not Found` | URL 路径、站点绑定、反向代理前缀、单页应用刷新路由 |
| `502 Bad Gateway` | 代理能否访问上游，目标地址、端口、HTTP 与 HTTPS 是否一致 |
| `503 Service Unavailable` | 检查隧道是否在线，域名与协议是否对应，DNS 是否指向当前节点，再检查后端是否返回 503 |
| `504 Gateway Timeout` | 对照本地同一路径响应时间、后端超时和链路状态 |
| `ERR_TOO_MANY_REDIRECTS` | 查看每次响应的 `Location`，检查应用、代理和强制 HTTPS 是否互相跳转 |

如果跳回 `localhost`、内网 IP 或旧域名，请检查应用的公开 URL 和重定向设置。需要依赖转发头时只信任已知代理。

## 首页正常，部分功能失效 {#ws}

- **样式或脚本丢失**：在浏览器开发者工具的「网络」中查看失败资源的完整地址，修正资源路径和应用的基础 URL。HTTPS 页面引用 HTTP 资源可能被阻止。
- **WebSocket 或热更新断开**：检查浏览器 WS 请求的主机名、端口和路径。HTTPS 页面通常需要 `wss://`。确认中间代理支持协议升级，并检查外部地址是否误指向访问者自己的 `localhost`。
- **Webhook 收不到**：核对服务商保存的完整回调地址、请求方法、路径、证书和签名校验。发一次测试事件，按时间对照服务商响应与应用日志。不要通过关闭验签来排查。详见[开发联调](/use/frpc-local-debug)。
