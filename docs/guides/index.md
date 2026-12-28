---
description: 按网站、游戏、语音、远程桌面、NAS、远程唤醒或开发联调选择教程。
---

# 场景配置指南

先确定访问者会用什么应用连接。如果还没有跑通过任何隧道，建议用[临时测试页](/use/)先完成一次连接。常用端口只是示例，填写前请核对应用的实际配置。

| 我要做什么 | 从哪里开始 |
| --- | --- |
| 把网站绑定到域名 | [HTTP / HTTPS 与 DNS](/use/configuration/others) · [自动 TLS](/use/configuration/advanced) · [宝塔站点](/use/configuration/bt) |
| 给他人演示本地项目、测试回调 | [开发联调与 Webhook](/use/frpc-local-debug) |
| 和朋友联机 | [Minecraft](/use/configuration/minecraft) · [Terraria](/use/configuration/terraria) · [TeamSpeak](/use/configuration/teamspeak) |
| 访问自己的设备 | [Windows RDP](/use/configuration/rdp) · [VNC](/use/configuration/vnc) · [SSH](/use/configuration/ssh) |
| 让客户端持续运行 | [Docker](/use/configuration/docker) · [开机启动](/use/boot-on-startup) |
| 不知道本地地址或端口 | [按场景选择隧道](/use/tunnel) |

## 发布网站

如果本地浏览器打开的是 `http://192.168.31.112:4000/index.html`，则本地地址填 `192.168.31.112`，本地端口填 `4000`。路径 `/index.html` 留给访问者，不能放进地址栏位。

1. 从 FRPC 所在设备访问这个地址，确认返回预期内容。
2. 临时预览公开内容可以用 TCP。正式站点优先选择支持 HTTPS 的节点，按[域名配置](/use/configuration/others)绑定站点。
3. 设置 DNS 并启动隧道。对照相同路径测试外部返回内容。遇到 503、证书不受信任或访问了默认站点，按 [Web 排障](/problems/web)检查。

## 远程桌面

仅在设备所有者知情同意且符合[平台内容策略](https://www.openfrp.net/content/)时使用。先完成[安全检查](/use/security)，优先使用支持加密和访问控制的方式。

### Windows 远程桌面（RDP）

在被控端检查 Windows 版本。家庭版可作为客户端连接其他主机，不能作为系统自带远程桌面的被控端。支持的版本在「设置 → 系统 → 远程桌面」启用，保留网络级别身份验证，授权指定用户。先在局域网通过 `mstsc` 验证，再[配置 RDP 隧道](/use/configuration/rdp)。

## Linux 远程桌面（VNC）

先确认桌面环境和 VNC 实现是否匹配。X11 与 Wayland 所需的远程桌面服务可能不同。确认实际监听端口，例如显示号 `:1` 常对应 TCP 5901。只在客户端和服务端均能验证身份且加密连接时开放，传统 VNC 密码本身无法保证传输加密。[查看 VNC 连接示例](/use/configuration/vnc)。

## 群晖 NAS 远程管理

只需访问 NAS 上的某个网站时，优先仅开放该应用。确需管理 DSM 时请先更新系统、关闭默认管理员账号并启用多因素认证。

1. 在 DSM 控制面板查看实际 HTTPS 端口。旧版在「网络 → DSM 设置」，新版可在「登录门户」查看。常见默认值是 HTTPS 5001。
2. 确认内网可用。若通过 Container Manager 或旧版 Docker 套件运行 FRPC，先查[容器如何访问宿主机](/use/configuration/docker#address)。不要照搬其他 NAS 的网关地址。
3. 使用与证书匹配的域名，选择支持 HTTPS 的节点，把隧道指向 NAS 已启用的 HTTPS 端口，保留 DSM 的 TLS。按[网站教程](/use/configuration/others)设置域名解析。
4. 在容器管理器中查看 FRPC 日志，确认隧道在线。从外部网络核实证书和登录限制，测试完成后停用不需要的入口。

![旧版 DSM 设置中的 HTTP 与 HTTPS 端口](./img/syno/port.jpg)

## 远程唤醒

电脑关机后，它自己的 FRPC 也会停止。Wake-on-LAN 需要局域网内另一台常开设备，例如 NAS。先在主板固件中确认支持网络唤醒，在网卡设置中启用魔术包唤醒，保留待机供电。

在同一局域网使用常开设备向目标网卡发送唤醒包。若局域网内就失败，检查有线连接、网卡电源管理和休眠模式。外部使用时，通过有身份验证且加密的管理入口操作常开设备，由它在内网发包。请勿直接把未认证的公网 UDP 入口转到局域网广播地址。

## 部署 MCSManager 管理面板

先在本机完成 [MCSManager](https://mcsmanager.com/) 初始化和管理员设置。区分以下三个入口。

| 用途 | 常见端口示例 | 需要给玩家吗 |
| --- | --- | --- |
| Minecraft Java 游戏连接 | TCP 25565 | 分享[游戏隧道](/use/configuration/minecraft)的外部地址 |
| Web 管理面板 | TCP 23333 | 仅管理员使用，按[HTTPS 网站](/use/configuration/advanced)配置并限制访问 |
| 守护进程 | TCP 24444 | 仅限受信任的管理连接，避免直接公开管理接口 |

面板可以打开而终端无输出或上传失败时，先检查面板和守护进程的连接，再检查浏览器中的 [WebSocket 和混合内容](/problems/web#ws)。不同版本默认值可能变化，以启动日志为准。

本页部分场景源自社区作者 [foxhank](https://github.com/foxhank) 的实践。欢迎[补充使用案例](https://github.com/ZGIT-Network/OpenFrp-Docs)。
