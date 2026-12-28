---
description: 区分已有 HTTPS、自动 TLS 和强制 HTTPS，配置证书并验证浏览器访问。
---

# HTTPS 与自动 TLS

先在运行 FRPC 的设备上确认本地应用使用什么协议。公网地址以 `https://` 开头时，浏览器需要拿到覆盖该域名且受信任的证书。

## 选择 TLS 处理位置 {#自动tls-https-配置}

| 本地实际能打开的网址 | 希望外部如何访问 | 建议配置 |
| --- | --- | --- |
| `https://app.example.com:8443` | `https://app.example.com` | HTTPS 隧道指向本地 8443，保留原站点 TLS，关闭自动 TLS |
| `http://127.0.0.1:8088` | `https://app.example.com` | HTTPS 隧道指向本地 8088，由 OpenFrpc 自动 TLS 处理证书，或先在本地反向代理配置 HTTPS |
| `http://127.0.0.1:8088` | 临时用 `http://节点地址:远程端口` 查看公开页面 | 普通 TCP 隧道，不启用自动 TLS，不传输敏感信息 |

## 本地只有 HTTP 时

1. 按[网站配置](/use/configuration/others)准备域名和 DNS，选择支持 HTTPS 的节点。绑定 `app.example.com`，本地端口仍填实际 HTTP 端口，例如 `8088`。
2. 打开高级配置，查看「自动 TLS」。需要由 FRPC 处理 TLS 时再启用。已有本地 HTTPS 服务时不要重复添加。
3. 保存并重启对应隧道，用带 `https://` 的完整域名验证。

![HTTPS 隧道的本地端口与域名](./image/of4.png)

![高级配置中的自动 TLS 选项](./image/of3.png)

## 如何配置受信任的证书

自动 TLS 开启后可能生成自签名证书，浏览器不会自动信任。使用支持填写证书文件名的 OpenFrpc 版本时，可以在自动 TLS 字段填写文件名前缀，例如 `site`，让客户端读取其工作目录下对应的 `site.crt` 与 `site.key`。用当前版本日志确认实际查找目录。服务启动与手动运行时的工作目录可能不同。

证书应包含绑定的域名及所需中间证书，私钥要与证书匹配并仅允许运行用户读取。不要把私钥上传到文档、聊天或工单。重启后在外部浏览器查看实际生效的证书。若文件找不到或解析失败，部分版本会回退到自签名证书。

## 强制 HTTPS 与循环跳转

强制 HTTPS 用于把同域名下的 HTTP 请求重定向到 HTTPS，可能影响原有 HTTP 隧道。先确认 HTTPS 单独访问正常，再考虑启用。检查原路径和查询参数是否保留，避免本地应用又重定向回 HTTP。

```sh
curl -I http://app.example.com/path
curl -I https://app.example.com/path
```

第一条应返回指向 HTTPS 的重定向。第二条不应反复跳回原地址。若应用不支持 HEAD，可改用 `curl -i` 发起 GET。[排查证书或重定向错误](/problems/web#tls)。

## TCP 隧道可以开自动 TLS 吗

仅在确认客户端要发起 TLS 连接、本地应用与此模式兼容时使用。普通 Minecraft 或 SSH 连接无需开启这个选项。维护历史 INI 请查[旧版参数](/use/other/frpc-old)。
