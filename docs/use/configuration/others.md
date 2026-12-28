---
description: 判断网站协议、选择节点、绑定域名、设置 CNAME 并从外网验收。
---

# 发布网站：HTTP、HTTPS 与 TCP

本教程假设你的网站已能在本地打开。如果还没有网站，可先用[快速开始的测试页](/use/#local)。想把宝塔托管的站点发布出去，请同时核对[宝塔站点绑定](/use/configuration/bt)。

## 确认本地地址和协议 {#查看你的本地ip、端口和协议}

在运行 FRPC 的设备上打开网址，确认返回预期页面。以 `http://192.168.31.112:4000/index.html` 为例：

| 网址的一部分 | 示例 | 面板中怎么填 |
| --- | --- | --- |
| 协议 | `http://` | 用来判断应用是否已经提供 TLS |
| 主机 | `192.168.31.112` | 填入本地地址，仅写主机部分 |
| 端口 | `4000` | 填入本地端口。HTTP 默认 80，HTTPS 默认 443 |
| 路径 | `/index.html` | 外部访问时保留路径，不填入本地地址 |

如果只在网站所在机器能打开，请先查[监听地址与防火墙](/problems/diagnose#local)。FRPC 在容器内时另看[网络对照](/use/configuration/docker#address)。

## 确定你的隧道类型

| 目标 | 隧道 | 示例入口 | 准备工作 |
| --- | --- | --- | --- |
| 临时演示公开测试内容 | [TCP](#tcp隧道) | `http://node.example.com:37658/` | 保留本地网站协议，使用远程端口 |
| 使用自己的域名访问 HTTP | [HTTP](#http-https隧道) | `http://app.example.com/` | 绑定域名并配置 DNS |
| 使用受信任的加密连接 | [HTTPS](#http-https隧道) | `https://app.example.com/` | 绑定域名、DNS 和有效的 TLS 证书 |

选择节点时，请查看当前支持协议、使用限制和账号要求。中国大陆节点需要按平台要求完成实名认证，HTTP 和 HTTPS 网站还要满足备案要求。已备案域名按面板提示在[用户中心](https://account.naids.com/)添加。没有域名时，可了解 [Natayark 免费域名](/use/other/free-domain)，可用范围仍以节点和域名规则为准。

## 创建隧道

登录[管理面板](https://console.openfrp.net/)，进入「创建隧道」，选择允许当前用途和协议的节点。

![创建隧道入口与节点选择](./image/of1.png)

### HTTP / HTTPS 隧道 {#http-https隧道}

例如本地应用在 `192.168.31.112:4000`，希望用 `app.example.com` 访问。填入本地地址和端口，绑定域名填 `app.example.com`，不加协议、端口或斜杠。网站有虚拟主机或允许的 Host 列表时，同时添加这个域名。

![域名隧道需要分别填写本地地址、端口和绑定域名](./image/of8.png)

- 本地为 HTTP、外部也使用 HTTP 时，选择 HTTP，避免在此入口处理密码或敏感数据。
- 本地为 HTTP、外部需要 HTTPS 时，选择 HTTPS，并按[自动 TLS 教程](/use/configuration/advanced)让 FRPC 处理 TLS，或者使用自己的反向代理提供 TLS。
- 本地已经是 HTTPS 时，指向实际的 HTTPS 端口，核对证书域名和证书链，避免重复启用自动 TLS。

### TCP 隧道 {#tcp隧道}

选择 TCP，填写实际地址和端口，选择节点可用的远程端口。普通 TCP 保留原协议。本地 HTTP 服务映射后仍用 `http://`，浏览器访问 HTTPS 服务时还需注意证书是否与使用的名称匹配。

![TCP 示例，本地地址和端口来自站点的实际配置](./image/of5.png)

提交后在「隧道管理」的详情中记录远程端口。直接使用节点地址时，可跳到[启动并验证](#verify)。

## 域名解析与 CNAME {#设置解析}

在「隧道管理」找到刚才创建的隧道，选择「操作 → 详情」。核对绑定域名和面板给出的 CNAME 目标。

![从操作菜单进入隧道详情](./image/of6.png)

![绑定域名与 CNAME 地址是两个不同的字段](./image/of7.png)

假设你管理 `example.com`，目标是 `app.example.com`，面板显示节点别名 `example.ofalias.com`。到当前权威 DNS 服务商添加记录。

| DNS 字段 | 本例填写 | 注意事项 |
| --- | --- | --- |
| 主机记录 | `app` | 若服务商要求全名则填 `app.example.com`，不要重复域名后缀 |
| 记录类型 | `CNAME` | 将名字指向面板提供的目标 |
| 记录值 | `example.ofalias.com` | 替换为实际值，不带 `https://`、路径或端口 |
| TTL | 服务商默认值 | 修改现有记录时，旧缓存可能持续至过期 |

- `www.example.com`、`app.example.com` 和 `example.com` 是三个不同的名字。使用哪个，就要同时检查相应的 DNS、面板绑定、站点设置和证书。
- 根域名常用 `@` 表示，部分服务商不支持根域名 CNAME。可改用子域名，或按 DNS 服务商的说明使用展平功能。
- 同名记录已有 A、AAAA 或 CNAME 时，先确认原服务用途与影响。不要直接删除正在使用的记录。
- 参考 [阿里云解析](https://help.aliyun.com/zh/dns/add-a-dns-record#h2-cname-2)、[腾讯云解析](https://cloud.tencent.com/document/product/302/3450) 或 [Natayark 解析](/use/other/free-domain#cname记录)。

## 启动并验证 {#verify}

使用[启动器](/use/desktop-launcher)或 [FRPC](/use/frpc) 启动对应的隧道。确认面板在线，再从其他网络测试。若配置的是 HTTPS，以下命令可以检查示例域名和原页面路径，Windows PowerShell 使用 `curl.exe`。

```sh
nslookup app.example.com
curl -i --max-time 8 https://app.example.com/index.html
```

确认实际内容、证书与预期一致。收到 403、404、502、503 或不断重定向时，参见[网页排障](/problems/web)。如果之后更换节点，记得同步[更新解析和启动项](/use/manage#move)。
