---
description: 从本地服务到节点、外部网络逐步检查，定位连接超时、拒绝连接、隧道离线和容器网络问题。
---

# 隧道连接失败的排查方法

请根据启动器日志或连接时的提示，选择对应的处理方法。若浏览器已经返回 HTTP 状态码，请参阅[网站访问常见问题](/problems/web)。

| 报错或现象 | 相关说明 |
| --- | --- |
| `无法连接到本地服务` | [本地服务](#local) |
| `无法连接到节点`、`首次连接节点失败` | [客户端和节点](#offline) |
| `already exists`、`proxy conflict` | [重复启动](#duplicate) |
| 隧道在线，但外网连接超时 | [外部地址](#external) |
| 游戏卡顿或文件传输速度较慢 | [延迟和速率](#slow) |

## 1. 检查本地服务 {#local}

首先确认您需要映射的服务能否在内网正常访问。这里以运行在 `127.0.0.1:8088` 的 HTTP 网站为例。

请在**运行 FRPC 的电脑**上打开 `http://127.0.0.1:8088/`。若网站搭建在局域网内的另一台设备上，请将下文中的 `127.0.0.1` 改为该设备的局域网 IP。使用 Docker 的用户请参阅[容器网络配置](/use/configuration/docker#address)。

### Windows PowerShell

```powershell
Test-NetConnection -ComputerName 127.0.0.1 -Port 8088
curl.exe -i --max-time 5 http://127.0.0.1:8088/
```

第一条命令返回 `TcpTestSucceeded : True`，表示可以连接该 TCP 端口。第二条命令会显示网站返回的内容，仅适用于 HTTP 服务。

如需查看服务端是否已监听相应端口，请在**运行服务端的电脑**上执行下列命令。第一条以 TCP `8088` 为例，第二条以 UDP `19132` 为例。

```powershell
Get-NetTCPConnection -State Listen -LocalPort 8088
Get-NetUDPEndpoint -LocalPort 19132
```

### Linux 和 macOS

```sh
curl -i --max-time 5 http://127.0.0.1:8088/
# 在应用所在的 Linux 主机查看 TCP 和 UDP
ss -lnt 'sport = :8088'
ss -lnu 'sport = :19132'
# 在 macOS 上查看
lsof -nP -iTCP:8088 -sTCP:LISTEN
lsof -nP -iUDP:19132
```

| 检查结果 | 处理方法 |
| --- | --- |
| 没有监听记录 | 启动应用，检查配置、启动错误和端口是否变化 |
| 拒绝连接、`actively refused` | 确认进程监听的是目标 IP、端口与协议。只监听 `::1` 的应用可能无法接受 `127.0.0.1` 的连接 |
| `timed out` 或 `no route to host` | 检查设备是否休眠、局域网地址是否变化、容器路由及防火墙是否允许所需来源 |
| 本地返回另一应用 | 找到实际监听者，修正隧道的本地端口 |
| 本地正常 | 保留成功的地址和端口，逐字对照隧道配置，再检查节点 |

UDP 端口绑定成功只表示本机有进程占用它。用相应版本的游戏发起一次连接，并查看服务端日志。

## 2. 隧道离线 {#offline}

在管理面板中启用隧道后，您还需要[启动对应的隧道](/use/desktop-launcher#start)。如使用系统服务或 Docker，请检查服务或容器是否仍在运行。

若隧道启动后立即离线，请查看[登录节点失败](/problems/#登录节点失败-请检查网络连接)的相关说明。如刚修改过本地配置文件，请保存后重新启动 FRPC。

若仅在单位或校园网络下无法连接，请联系网络管理员，确认当前网络是否允许使用内网穿透。

## 3. 隧道重复启动或重名 {#duplicate}

例如，您已在 NAS 上设置了开机自启动，又在电脑上通过 CPL 启动了同一条隧道，此时可能提示 `proxy conflict`。若日志中显示 `启动失败: proxy [名称] already exists`，还请检查是否有其他同名隧道。

请检查系统托盘、终端、系统服务及其他设备上是否已经运行了这条隧道。若提示 `multi-instance racing`，建议先在本机查看 FRPC 进程。

```powershell
Get-Process -Name '*frpc*' -ErrorAction SilentlyContinue | Select-Object Id, ProcessName
```

```sh
# Linux 或 macOS
pgrep -l frpc
# 使用 systemd 或 Docker 时再分别查看
systemctl is-active openfrp
docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}'
```

请先确认各进程所启动的隧道 ID，仅关闭重复启动该隧道的进程。若退出后进程又自动启动，请检查[开机启动项及容器的重启策略](/use/boot-on-startup)。

待原连接释放后，再启动对应的隧道。若发现未经您操作的隧道或配置修改，请及时[重置用户密钥](/use/security#leak)。

## 4. 隧道在线，但外网无法连接 {#external}

请使用外网连接一次，同时查看 FRPC 及本地服务的运行日志。不同类型隧道的连接方式如下。

| 隧道类型 | 连接方式 |
| --- | --- |
| TCP | 游戏等服务使用 `节点地址:远程端口` 连接。映射网站时，请注意[中国大陆节点对明文 HTTP 的限制](/problems/#mainland-http)，配置 TLS 后使用 `https://证书对应的域名:远程端口/` 访问 |
| UDP | 使用对应的游戏或客户端连接。请确认节点支持 UDP，并检查服务端的监听端口及客户端填写的远程端口 |
| HTTP 或 HTTPS | 使用隧道中绑定的域名访问。请注意网址开头的协议，并检查[域名解析及证书](/problems/web) |

若此时 FRPC 提示无法连接到本地服务，请返回[第 1 步](#local)。若网站或游戏服务端已有访问记录，但拒绝了此次连接，请检查网站的域名绑定、登录权限或游戏服务端的白名单及版本要求。

> 仅通过 ping 命令无法判断隧道是否可以正常访问。

## 5. 延迟较高或传输速度较慢 {#slow}

若您用于游戏联机，请先在局域网内加入同一服务器。如在局域网内也出现卡顿，请检查游戏服务端的运行情况。若仅外网玩家出现卡顿，请比较不同玩家的延迟、丢包情况及所使用的网络。

若您用于文件传输，外网用户从您电脑上下载文件时，占用的是您本地网络的**上行带宽**。例如，本地上行带宽为 12 Mbps，换算后理论上限为 1.5 MB/s。实际速度还会受到节点带宽倍率、线路、磁盘读写速度及对方下载速度的影响。具体换算方法请参阅[速率问题](/problems/#为什么穿透速率无法到达标称的最大速率)。

若仍无法解决，请记录出现问题的时间、节点编号及上述检查结果，[反馈给我们](/problems/feedback)。
