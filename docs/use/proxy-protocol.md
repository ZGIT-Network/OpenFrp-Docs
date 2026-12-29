---
description: 比较 X-Forwarded-For 与 Proxy Protocol，了解代理信任边界与两端配置。
---

# 获取访问者真实 IP 与 Proxy Protocol

本篇介绍如何将访问者的 IP 地址传递给本地服务。Proxy Protocol 不提供网站 TLS 加密，也不允许您对外提供正向代理服务。请遵守[内容策略](https://www.openfrp.net/content/)。

使用中国大陆节点时，TCP 隧道中的明文 HTTP 流量会被屏蔽。映射网站请使用 HTTP、HTTPS 隧道或[配置 TLS](/use/configuration/advanced#tcp-tls)。

普通转发时，应用看到的来源可能是 FRPC 的地址。需要按来源记录日志或限流时，先检查应用支持的协议，并限制只有可信代理可以访问接收转发信息的监听端口。

## 获取访问者的真实 IP

也许您会将 FRP 用在映射您的网站服务，大概率也可能带着 账户登录。

正常的 FRP 映射不需要进行如题操作，而账户操作大部分情况需要获取访问者真实 IP (避免盗号操作)。

目前，可用的方案有如下两种。
- X-Forwarded-For 访问头
- Proxy Protocol

您需要根据您穿透的本地服务选用合适的方案。

### XFF 请求头

::: warning
该方案仅适用于 HTTP 隧道，不适用于 HTTPS、TCP、UDP 等隧道，所以推荐方案 2
:::

使用 HTTP 隧道时，FRPC 会自动将客户端的请求 IP 追加到 X-Forwarded-For 尾部，您的应用程序可以通过读取这个请求头来获取客户端真实 IP。您可以参考 [MDN 文档](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Headers/X-Forwarded-For) 获取更多信息。

请注意，XFF 头的前半部分是 用户完全可控 的，因此 前面的数据并不可靠。只有在请求来自可信代理时才应解析此头。多级代理需从右向左跳过受信任的代理地址。不要仅凭任意请求携带的 IP 头授权。

``` 
# 格式说明
X-Forwarded-For: <client>, <proxy1>, ...,<连接到 FRPC 的 IP>

# 例如:
X-Forwarded-For: 127.0.0.1
X-Forwarded-For: 127.0.0.1; openfrp , 114.51.4.191 , 114.114.114.114
```

### Proxy Protocol

::: warning
使用该方案时必须在本地服务也做相应的配置，只修改 FRP 配置会造成 隧道完全不可用。
:::

Proxy Protocol 是由 HAProxy 开发者 Willy 提出的一种反向代理协议，目前已被广泛支持。您可以参考 [HAProxy 文档](http://www.haproxy.org/download/1.8/doc/proxy-protocol.txt) 获取更多信息。

在隧道配置中设定 **高级设置** 并启用 `Proxy Protocol V2` 后，FRPC 就会在请求本地服务时应用 HAProxy 协议：
![](./image/fc6bcd9c1d849b091b68a6f3e398a482.png)

注：通过此开关启用的 Proxy Protocol 默认是 v2版本。

若程序仅支持 v1 版本的 Proxy Protocol ，请手动添加配置文件。同样的，也可以通过此功能手动添加Proxy Protocol v2 的有关配置。
```
transport.proxyProtocolVersion = "v2"
```

Proxy Protocol 有两个版本：v1 和 v2，请先调查您所使用的本地服务支持哪个版本再进行配置。如果两个版本都支持的，我们推荐您使用 v2 以提高传输效率。
