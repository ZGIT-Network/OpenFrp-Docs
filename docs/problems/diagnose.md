---
description: 从本地服务到节点、外部网络逐步检查，定位连接超时、拒绝连接、隧道离线和容器网络问题。
---

# 隧道连不上，如何排查连接失败？

拿到第一条错误日志后，从下面最符合的现象开始。**每次只改一处，重复同一个测试。** 已经出现网页状态码时，可以直接看 [Web 排障](/problems/web)。

| 现在看到什么 | 先看这里 |
| --- | --- |
| `connect to local service`、`connection refused` | [本地服务](#local) |
| `login to server failed`、隧道离线 | [客户端和节点](#offline) |
| `proxy conflict`、反复上线又掉线 | [重复启动](#duplicate) |
| 在线，但别人连接超时 | [外部地址](#external) |
| 能连上，但游戏卡顿或传文件慢 | [延迟和速率](#slow) |

## 1. 从 FRPC 所在位置测试本地服务 {#local}

先从应用启动日志确认端口和协议。以下示例假设同机网页监听 `127.0.0.1:8088`。换成你的目标地址。不同设备时要从 **FRPC 那台设备** 测试。FRPC 在容器里时看[容器地址对照](/use/configuration/docker#address)。

### Windows PowerShell

```powershell
Test-NetConnection -ComputerName 127.0.0.1 -Port 8088
curl.exe -i --max-time 5 http://127.0.0.1:8088/
```

`TcpTestSucceeded : True` 表示 TCP 连接成功。第二行只适用于 HTTP 服务，继续确认页面内容。查看应用所在主机的 TCP 监听或 UDP 绑定：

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

| 结果 | 接下来怎么做 |
| --- | --- |
| 没有监听记录 | 启动应用，检查配置、启动错误和端口是否变化 |
| 拒绝连接、`actively refused` | 确认进程监听的是目标 IP、端口与协议。只监听 `::1` 的应用可能无法接受 `127.0.0.1` 的连接 |
| `timed out` 或 `no route to host` | 检查设备是否休眠、局域网地址是否变化、容器路由及防火墙是否允许所需来源 |
| 本地返回另一应用 | 找到实际监听者，修正隧道的本地端口 |
| 本地正常 | 保留成功的地址和端口，逐字对照隧道配置，再检查节点 |

UDP 端口绑定成功只表示本机有进程占用它。用相应版本的游戏发起一次连接，并查看服务端日志。

## 2. 隧道为什么离线 {#offline}

1. 核对是否在正确账号下启用了隧道。面板的启用状态表示允许使用，仍需运行客户端。
2. 确认设备没有睡眠，启动器、服务或容器仍在运行。若刚改过隧道，重新加载配置或重启对应实例。
3. 启动后看**第一条**登录或注册失败日志。认证错误检查凭据类型和账号权限，网络超时查看[节点状态](https://frptz.com/status/of)，证书错误看 [API 请求失败](/problems/#api-请求失败)。
4. 只有某个网络失败时，在允许使用内网穿透的网络复测。受单位或校园网络策略限制时请联系管理员。

## 3. proxy conflict 与重复启动 {#duplicate}

看到 `proxy conflict` 或 `multi-instance racing` 时，先找是谁在启动同一条隧道。按顺序检查系统托盘、终端、系统服务、计划任务、Docker、NAS 和其他电脑。可用下列只读命令辅助判断。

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

确认每个实例负责哪些隧道，只停止重复项。若进程总会重现，检查[自动重启设置](/use/boot-on-startup)。等旧连接释放后仅启动一次。若出现陌生设备或未授权改动，按[密钥泄露处理](/use/security#leak)。

## 4. 隧道在线但外网打不开 {#external}

- **TCP**：从另一网络用实际应用打开 `节点地址:远程端口`。本地端口和隧道 ID 都不能代替远程端口。转发普通网页要保留 `http://`。
- **UDP**：核对节点支持 UDP、游戏版本、服务端监听的 UDP 端口及客户端填写的远程端口。用游戏客户端验证。
- **HTTP / HTTPS**：用完整绑定域名和对应协议打开，按 [DNS、证书和状态码](/problems/web) 排查。

同时观察 FRPC 和应用日志。若请求到达应用并被拒绝，检查登录、白名单、Host 或游戏版本。如果连接时 FRPC 才出现本地服务错误，回到[第 1 步](#local)。ping 无应答不能证明隧道故障。

## 5. 能连上，但延迟高或速度慢 {#slow}

先在局域网复测同一任务，排除游戏服务端负载和磁盘限制。然后分别记录服务端上行、访问者下行、测试时段和节点。对比有线与 Wi-Fi、忙时与闲时的表现，再选择两端连接都稳定的可用节点。

带宽常用 Mbps，下载工具常用 MB/s。`12 Mbps ÷ 8 = 1.5 MB/s` 是未扣除协议开销的理论换算。还需考虑节点倍率、共享带宽和实际线路。游戏卡顿更应关注延迟波动、丢包和服务端负载。

仍无法判断时，[整理一份脱敏反馈](/problems/feedback)，附上每一步的实际结果。
