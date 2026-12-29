---
description: 按网站、游戏、语音、远程桌面、NAS、远程唤醒或开发联调选择教程。
---

# 配置指南

本篇介绍网站、游戏服务端及远程桌面等常用服务的配置方法。部分内容由社区用户 [foxhank](https://github.com/foxhank) 提供，感谢您对本文档的支持！

::: tip 阅读前请注意
以下教程仅涉及内网穿透的配置。请先搭建好相应的服务，并确认可以在本机或局域网内正常访问。

如您尚未使用过 OpenFrp，可先参阅[创建第一条隧道](/use/)。
:::

| 用途 | 相关教程 |
| --- | --- |
| 把网站绑定到域名 | [HTTP / HTTPS 与 DNS](/use/configuration/others) · [自动 TLS](/use/configuration/advanced) · [宝塔站点](/use/configuration/bt) |
| 给他人演示本地项目、测试回调 | [开发联调与 Webhook](/use/frpc-local-debug) |
| 游戏联机及语音通话 | [Minecraft](/use/configuration/minecraft) · [Terraria](/use/configuration/terraria) · [TeamSpeak](/use/configuration/teamspeak) |
| 访问自己的设备 | [Windows RDP](/use/configuration/rdp) · [VNC](/use/configuration/vnc) · [SSH](/use/configuration/ssh) |
| 部署及开机自启动 | [Docker](/use/configuration/docker) · [开机启动](/use/boot-on-startup) |
| 隧道类型、本地地址及端口 | [填写示例](/use/tunnel) |

## 发布网站

中国大陆节点会屏蔽通过 TCP 隧道传输的明文 HTTP 流量。请使用 HTTP 或 HTTPS 隧道，若需使用 TCP 隧道，请先[配置 TLS](/use/configuration/advanced#tcp-tls)。所有穿透内容须符合[内容策略](https://www.openfrp.net/content/)。

首先使用浏览器在内网访问您的网站，然后查看地址栏。常见的网址有以下两种。

| 内网访问地址 | 本地地址 | 本地端口 |
| --- | --- | --- |
| `http://127.0.0.1/` | `127.0.0.1` | `80` |
| `http://192.168.31.112:4000/index.html` | `192.168.31.112` | `4000` |

第一个网址中没有显示端口号，这是因为 HTTP 的默认端口为 `80`。同理，HTTPS 的默认端口为 `443`。

以第二个网址为例，若您通过 HTTP 隧道绑定了 `app.example.com`，则外网访问地址为 `http://app.example.com/index.html`。其中 `/index.html` 为网页路径，无需填写到隧道的「本地地址」中。

域名绑定及解析方法请参阅[发布网站](/use/configuration/others)。访问时若出现 503、证书不受信任或打开了其他站点，请参阅[网站访问常见问题](/problems/web)。

## 远程桌面

仅在设备所有者知情同意且符合[平台内容策略](https://www.openfrp.net/content/)时使用。先完成[安全检查](/use/security)，优先使用支持加密和访问控制的方式。

### Windows 远程桌面（RDP）

请先查看被控端的 Windows 版本。Windows 家庭版可以连接其他电脑，但不支持作为系统自带远程桌面的被控端。

若您的系统支持此功能，请在被控端打开「设置 → 系统 → 远程桌面」，启用远程桌面并添加允许登录的用户。建议保留网络级别身份验证。

在局域网内的另一台 Windows 电脑上按 `Win + R`，输入 `mstsc` 并回车。填写被控端的局域网 IP，使用被控端的用户名及密码登录。连接成功后，再按[远程桌面教程](/use/configuration/rdp)创建隧道。

## Linux 远程桌面（VNC）

X11 及 Wayland 所使用的远程桌面服务可能有所不同。请先确认您使用的桌面环境及 VNC 服务端的监听端口。例如，显示号 `:1` 通常对应 TCP `5901` 端口。

仅设置 VNC 密码无法保证传输过程已加密。请在确认两端均支持身份验证及加密连接后，再按 [VNC 教程](/use/configuration/vnc)进行配置。

## 群晖 NAS 远程管理

若您仅需访问 NAS 上搭建的网站，请直接映射网站所使用的端口，无需映射 DSM 管理页面。

如需从外网管理 DSM，请先更新系统，停用默认管理员账号，并开启多因素认证。

1. 打开 DSM 控制面板，查看 HTTPS 端口。旧版 DSM 的设置位置为「网络 → DSM 设置」，新版请在「登录门户」中查看。
2. 假设 NAS 的局域网 IP 为 `192.168.1.20`，HTTPS 端口为 `5001`，则隧道的本地地址填写 `192.168.1.20`，本地端口填写 `5001`。若您使用 Container Manager 或 Docker 套件运行 FRPC，请先确认[容器能否访问该地址](/use/configuration/docker#address)。
3. 创建 HTTPS 隧道，绑定 DSM 证书所对应的域名，并按[网站教程](/use/configuration/others)设置域名解析。DSM 已提供 HTTPS 服务时，无需重复开启自动 TLS。
4. 启动隧道，从外网使用绑定的域名访问 DSM。输入账号密码前，请确认浏览器显示的证书有效且域名一致。

![旧版 DSM 设置中的 HTTP 与 HTTPS 端口](./img/syno/port.jpg)

## 远程唤醒

远程唤醒（Wake-on-LAN，简称 WOL）是通过向网卡发送特定的数据包来唤醒电脑的功能。

需要注意的是，电脑关机后，运行在该电脑上的 FRPC 也会随之退出。因此，您还需要在同一局域网内准备一台保持开机、支持发送唤醒包的设备，例如 NAS。

1. 在被唤醒电脑的 BIOS 或 UEFI 中开启网络唤醒，并在网卡属性中启用魔术包唤醒功能。
2. 记录该网卡的 MAC 地址。将电脑关机后，先在局域网内使用 NAS 的网络唤醒功能进行测试。若无法唤醒，请检查有线连接、网卡待机供电及电源管理设置。
3. 确认可正常唤醒后，在外网登录已启用加密及身份验证的 NAS 管理页面，由 NAS 在局域网内发送唤醒包。

> 请勿将公网 UDP 端口直接映射至局域网广播地址。

## 部署 MCSManager 管理面板

以 [MCSManager](https://mcsmanager.com/) 管理 Minecraft Java 版服务端为例。安装完成后，请先设置管理员账号，并在内网确认面板可以正常管理服务端。

| 服务 | 常用端口 | 说明 |
| --- | --- | --- |
| Minecraft Java 游戏连接 | TCP 25565 | 分享[游戏隧道](/use/configuration/minecraft)的外部地址 |
| Web 管理面板 | 本地 HTTP 23333 | 仅管理员使用。外网请使用 [HTTPS 隧道及自动 TLS](/use/configuration/advanced)，并限制访问 |
| 守护进程 | 本地 24444 | 仅供面板连接，请勿对外开放管理接口 |

面板可以打开而终端无输出或上传失败时，先检查面板和守护进程的连接，再检查浏览器中的 [WebSocket 和混合内容](/problems/web#ws)。不同版本默认值可能变化，以启动日志为准。

如您愿意分享自己的配置方法，欢迎前往[文档仓库](https://github.com/ZGIT-Network/OpenFrp-Docs)提交 PR。
