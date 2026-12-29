---
description: 介绍使用 TCP、HTTP 及 HTTPS 隧道发布网站的方法，包括绑定域名及设置 CNAME 解析。
---

# 发布网站

::: tip 适用场景
您已搭建好网站，且可以在内网正常访问。若您使用宝塔面板搭建网站，请同时参阅[宝塔网站配置](/use/configuration/bt)。

如您尚未搭建网站，可以使用[入门教程中的测试页面](/use/#local)进行测试。
:::

## 查看本地 IP、端口及协议 {#查看你的本地ip、端口和协议}

首先，在运行 FRPC 的电脑上使用浏览器访问您的网站，然后查看地址栏。

假设访问时显示的网址为 `http://192.168.31.112:4000/index.html`，可以将其分为以下四部分。

| 网址的一部分 | 示例 | 面板中怎么填 |
| --- | --- | --- |
| 协议 | `http://` | 用来判断应用是否已经提供 TLS |
| 主机 | `192.168.31.112` | 填入本地地址，仅写主机部分 |
| 端口 | `4000` | 填入本地端口。HTTP 默认 80，HTTPS 默认 443 |
| 路径 | `/index.html` | 外部访问时保留路径，不填入本地地址 |

若仅在搭建网站的电脑上可以访问，请先检查[网站的监听地址及防火墙设置](/problems/diagnose#local)。使用 Docker 部署 FRPC 时，请参阅[容器网络配置](/use/configuration/docker#address)。

## 选择隧道类型 {#确定你的隧道类型}

::: warning 使用中国大陆节点建站
中国大陆节点会屏蔽 TCP 隧道中的明文 HTTP 流量。请使用 HTTP 或 HTTPS 隧道。若需要通过 TCP 隧道访问网站，请先配置 TLS，外网使用 HTTPS 访问。临时演示、开发联调及非标准端口同样适用。

网站及其提供的内容均须符合[内容策略](https://www.openfrp.net/content/)。
:::

| 用途 | 隧道类型 | 外网访问地址示例 | 说明 |
| --- | --- | --- | --- |
| 使用域名及远程端口访问 HTTPS | [TCP](#tcp隧道) | `https://app.example.com:37658/` | 网站或 Frpc 已配置 TLS，证书与访问域名匹配 |
| 使用自己的域名访问 HTTP | [HTTP](#http-https隧道) | `http://app.example.com/` | 绑定域名并配置 DNS |
| 使用自己的域名访问 HTTPS | [HTTPS](#http-https隧道) | `https://app.example.com/` | 绑定域名、DNS 和有效的 TLS 证书 |

选择节点时，请查看当前支持协议、使用限制和账号要求。中国大陆节点需要按平台要求完成实名认证，HTTP 和 HTTPS 网站还要满足备案要求。已备案域名按面板提示在[用户中心](https://account.naids.com/)添加。没有域名时，可了解 [Natayark 免费域名](/use/other/free-domain)，可用范围仍以节点和域名规则为准。

## 创建隧道

登录[管理面板](https://console.openfrp.net/)，进入「创建隧道」，选择允许当前用途和协议的节点。

![创建隧道入口与节点选择](./image/of1.png)

### HTTP / HTTPS 隧道 {#http-https隧道}

仍以上文中的网站为例，假设您需要通过 `app.example.com` 访问该网站，则本地地址填写 `192.168.31.112`，本地端口填写 `4000`，绑定域名填写 `app.example.com`。

> 绑定域名时无需填写 `http://`、`https://`、端口或路径。若您的 Web 服务器上配置了多个站点，请同时在对应的站点中绑定该域名。

![域名隧道需要分别填写本地地址、端口和绑定域名](./image/of8.png)

若本地及外网均使用 HTTP，隧道类型选择 HTTP 即可。请勿通过明文 HTTP 传输密码等敏感信息。

若本地使用 HTTP，外网需要使用 HTTPS，隧道类型请选择 HTTPS，并参阅[自动 TLS 配置](/use/configuration/advanced)。您也可以先在本地通过反向代理配置 HTTPS。

若本地网站已启用 HTTPS，本地端口请填写该网站的 HTTPS 端口，并确认证书包含您绑定的域名。此时无需重复启用自动 TLS。

### TCP 隧道 {#tcp隧道}

若需要使用远程端口访问网站，请先确认节点允许此用途。假设您选择的远程端口为 `37658`，有以下两种配置方法。

1. 本地网站已启用 HTTPS，填写网站的 HTTPS 端口，例如 `443`，保留网站原有证书。
2. 本地网站仍使用上文中的 HTTP 端口 `4000`，则填写 `4000`，并为这条 TCP 隧道[配置自动 TLS 及证书](/use/configuration/advanced#tcp-tls)。

提交后，请在「隧道管理」中查看实际分配的远程端口。将证书对应的域名解析至该节点。TCP 隧道无需在面板中填写「绑定域名」，访问时仍须使用与证书匹配的域名。

## 域名解析与 CNAME {#设置解析}

以下以 HTTP 或 HTTPS 隧道为例。在「隧道管理」找到刚才创建的隧道，选择「操作 → 详情」，查看绑定域名及 CNAME 地址。

![从操作菜单进入隧道详情](./image/of6.png)

![绑定域名与 CNAME 地址是两个不同的字段](./image/of7.png)

假设您的域名为 `example.com`，在隧道中绑定了 `app.example.com`，隧道详情中提供的 CNAME 地址为 `example.ofalias.com`。请登录您所使用的域名解析服务商控制台，在 `example.com` 下添加以下记录。

| DNS 字段 | 本例填写 | 注意事项 |
| --- | --- | --- |
| 主机记录 | `app` | 若服务商要求全名则填 `app.example.com`，不要重复域名后缀 |
| 记录类型 | `CNAME` | 将子域名指向隧道详情中的 CNAME 地址 |
| 记录值 | `example.ofalias.com` | 替换为实际值，不带 `https://`、路径或端口 |
| TTL | 服务商默认值 | 修改现有记录时，旧缓存可能持续至过期 |

- `www.example.com`、`app.example.com` 和 `example.com` 是三个不同的域名。请确保解析记录、隧道及网站中绑定的域名一致，且证书包含您使用的域名。
- 根域名常用 `@` 表示，部分服务商不支持根域名 CNAME。可改用子域名，或按 DNS 服务商的说明使用展平功能。
- 同名记录已有 A、AAAA 或 CNAME 时，先确认原服务用途与影响。不要直接删除正在使用的记录。
- 参考 [阿里云解析](https://help.aliyun.com/zh/dns/add-a-dns-record#h2-cname-2)、[腾讯云解析](https://cloud.tencent.com/document/product/302/3450) 或 [Natayark 解析](/use/other/free-domain#cname记录)。

## 访问网站 {#verify}

使用[启动器](/use/desktop-launcher#start)或 [FRPC](/use/frpc) 启动对应的隧道。待隧道上线、解析生效后，即可在外网使用浏览器访问您的网站。

仍以上文的 `/index.html` 为例，三种隧道对应的访问地址如下。

| 隧道类型 | 访问地址 |
| --- | --- |
| TCP（已配置 TLS） | `https://app.example.com:37658/index.html` |
| HTTP | `http://app.example.com/index.html` |
| HTTPS | `https://app.example.com/index.html` |

若您使用的是 HTTPS 隧道，也可以通过下列命令查看域名解析结果及网站返回的内容。Windows PowerShell 用户请将 `curl` 改为 `curl.exe`。

```sh
nslookup app.example.com
curl -i --max-time 8 https://app.example.com/index.html
```

若浏览器显示证书错误、403、404、502、503 或重定向次数过多，请参阅[网站访问常见问题](/problems/web)。更换节点后，请注意[修改域名解析及启动项](/use/manage#move)。
