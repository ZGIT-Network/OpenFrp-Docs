---
search: false
description: 历史资料，仅用于识别旧版 INI 的 TLS 选项，不适用于新部署。
---

# 旧版 FRPC 的 HTTPS 参数（INI，已过时）

::: warning 历史资料
以下为旧版 INI 参数及当时的处理方式。当前版本找不到指定的证书文件时会提示 [AutoTLS 初始化失败](/use/configuration/advanced#cert-error)。

中国大陆节点会屏蔽 TCP 隧道中的明文 HTTP 流量。映射网站请使用 HTTP 或 HTTPS 隧道，或按[现行教程](/use/configuration/advanced#tcp-tls)配置 TLS。使用旧版客户端也须遵守[内容策略](https://www.openfrp.net/content/)。
:::

以下为 FRPC (0.44.0+) 版本才可使用的功能。

本功能可以在 TCP 链接上使用 TLS 套接字。
或把 HTTP 服务以 HTTPS 隧道穿透流量。

### TCP隧道

```ini
auto_tls = false # 是否启用自动TLS
auto_tls_mode = auto #工作模式
```


TCP 附加说明:
* 有关 `auto_tls`
  * false<br/>不会为 TCP 流量打上 TLS 套接字。
  * true<br/>系统会自动生成一个证书，且证书`不受信任`、CommonName 不含任何域名
 * `<文件名>`
  会试图访问调试目录下的 `<auto_https>.crt` 和 `<auto_https>.key` 两个证书文件。
旧版在找不到文件时可能自动使用自签名证书。现行版本请根据「运行环境工作目录」检查相关文件，详见[证书配置](/use/configuration/advanced#certificate)。
* 有关 `auto_tls_mode`
   * auto [默认] <br/>隧道会探测本地服务是否为http/s
   * http <br/>将请求反代发送给本地 http 服务
   * https <br/>将请求反代发送给本地 https 服务
   * passthrough <br/>直通模式 单纯为本地 tcp 服务套用 TLS
<br/>

### HTTPS隧道

```ini
auto_tls = false	# 同上
auto_tls_mode = auto	# 同上
force_https = true
```

HTTPS 附加说明:
* 有关 `force_https=true`
  * 访问 http://example.com 会自动跳转到 https://example.com,且状态码为 `301 Moved Permanently` 返回的 Location 头包含 Host、Path 和 Query
  * 此隧道包含的所有域名对应的 `http` 隧道无效。访问 http://example.com `一定会` 自动跳转到 https://example.com,`一定不会` 去尝试访问对应的 `http` 隧道
