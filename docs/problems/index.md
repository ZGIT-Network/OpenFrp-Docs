---
description: 查询 OpenFrp 客户端报错、节点登录、端口冲突、账号验证、带宽和游戏连接问题。
---

# 常见问题

没有错误提示？从[分步排障](/problems/diagnose)开始。网页已返回状态码？查看 [DNS、证书和网页错误](/problems/web)。有日志时，先找第一次失败前后的几行，按 **Ctrl + K** 或点击站内搜索，输入固定的英文关键词，去掉时间、地址和 ID。

## 客户端报错

| 日志关键词 | 表示什么 | 下一步 |
| --- | --- | --- |
| `proxy is available now` / `start proxy success` | 隧道已启动 | 用[外部地址实际访问](/use/#check) |
| `Recover success` | 已恢复连接 | 偶发可观察，频繁发生时记录时间与网络变化 |
| `recover to server timed out` / `Connection recover failed` | 重连未成功 | 看后续是否恢复，再查[网络和节点](/problems/diagnose#offline) |
| `read from control connection EOF` / `write message to control connection error` | 控制连接中断 | 检查休眠、网络切换与节点状态 |
| `login to server failed` / 无法连接到节点 | 登录节点失败 | [区分认证和连接错误](#登录节点失败-请检查网络连接) |
| `connect to local service` | 无法访问本地应用 | [检查本地地址和监听](#无法连接到本地服务) |
| `proxy conflict` / `multi-instance racing` | 隧道或实例冲突 | [查找重复启动项](/problems/diagnose#duplicate) |
| `port already used` | 节点的远程端口已被占用 | [检查端口](#服务端端口被占用) |
| `i/o deadline reached` / `i/o timeout` | 操作超时 | 查看前面的目标是 API、节点还是本地服务，再[分步排障](/problems/diagnose) |
| `router config conflict` | 域名或路径冲突 | [检查 URL 路由](#url-路由冲突) |
| `Request failed` / `x509: certificate signed by unknown authority` | API 请求或证书校验失败 | [检查 API 和系统时间](#api-请求失败) |
| `connection refused` / `actively refused` | 目标拒绝连接 | 看目标地址，区别[本地端口](/problems/diagnose#local)和[节点连接](/problems/diagnose#offline) |
| `Exec format error` / `Permission denied` | 可执行文件架构或权限异常 | [核对系统、架构和执行权限](/use/frpc) |

### 登录节点失败，请检查网络连接 {#登录节点失败-请检查网络连接}

先看[节点状态](https://frptz.com/status/of)。若只有单个节点异常，等待恢复或选择支持相同协议的可用节点。若多个节点都失败，检查日志末尾的具体原因，核对账号、密钥、节点资格、系统时间和应用联网权限。一次网络测试无法判断节点是否遭受攻击。

### URL 路由冲突

检查是否重复绑定了相同域名和路径，尤其是 `/`。如果配置了高级路由，请逐条核对域名、路径前缀和已存在的隧道。保留原配置后，仅撤销本次重复项，再启动测试。

### 服务端端口被占用

先确认同一条隧道只在一处运行。刚停用的旧连接可能还未释放，稍候再试。若仍冲突，可在节点允许的范围内更换**远程端口**。同步更新发给朋友的地址和使用该端口的 SRV 记录。本地服务正常时无需跟着改动本地端口。

### 无法连接到本地服务

FRPC 已尝试连接隧道中的本地地址。最常见原因是服务尚未启动、只监听了另一个地址、端口填错，或在容器内把宿主机写成了 `127.0.0.1`。从 **运行 FRPC 的环境** 执行[本地检查](/problems/diagnose#local)或查看 [Docker 示例](/use/configuration/docker)。

### API 请求失败

1. 查看[状态监控](https://frptz.com/status/of)，再在同一设备打开[官方公开下载接口](https://api.openfrp.net/commonQuery/get?key=software)。能看到 JSON 只能说明该公开接口可达，不能证明登录有效。
2. 遇到 `x509` 错误，校准系统日期和时区，更新系统及可信 CA 证书。公司网络使用受管证书时联系管理员。不要跳过证书验证或安装陌生根证书。
3. 能访问但提示授权失败时，检查登录状态、凭据用途和客户端版本。API 授权头、账号密码和 FRPC 的 UserToken 不可互换。

## 启动器相关

### 各种登录失败

从[下载页](https://console.openfrp.net/download)核对版本，检查浏览器登录是否完成。网页可用而客户端无法登录时，参考[启动器排障](/use/desktop-launcher#常见问题)。

### 未连接到守护进程，请尝试重启启动器 {#未连接到守护进程-请尝试重启启动器}

先从托盘完全退出启动器，再启动一次。若仍失败，检查安装记录、系统服务和安全软件提示。请保留错误码并[脱敏反馈](/problems/feedback)。

### 杀毒软件提示启动器有病毒

暂停运行，确认文件来自官方渠道并核对签名，查看具体检测记录。仅凭下载来源不能断定误报。不要关闭系统防护或将整个下载目录加入白名单。

### 隧道已被禁用

到[管理面板](https://console.openfrp.net/)的「隧道管理」检查开关。自己停用的隧道可以重新启用，再启动客户端。若显示平台限制，请按面板提示查看原因并联系支持。

## FRPC 相关 {#frpc相关}

### 上游 FRP 能直接使用吗 {#frpc的兼容性}

上游客户端可使用与其版本兼容的配置文件。OpenFrpc 的交互模式、按 ID 启动和自动 TLS 等功能依发行版而异，不能直接套用参数。先运行 `--version`、`--help`，再参考 [FRPC 使用说明](/use/frpc)。

### 同一台电脑能开多条隧道吗

可以在启动器中分别启动，或用 `-p 12345,67890` 选择多条不同的隧道。核对账号额度、节点限制和端口。不要从多个进程同时启动同一条隧道。可参考[多隧道启动示例](/use/manage#multiple)。

## 节点相关

### 节点支持 IPv6 吗 {#节点会有ipv6支持吗}

以节点当前公布的连接地址和能力为准。仅有 IPv6 网络时，先确认设备能访问面板和目标节点。给域名添加 AAAA 记录不会让仅有 IPv4 的节点获得 IPv6 连接能力。

### 怎么选择节点 {#你能告诉我哪个节点最好用吗}

按[节点选择清单](/use/tunnel#nodes)先筛选协议和资格，再比较服务端与访问者两端的连接情况。距离近的节点不一定有更好的跨运营商线路。

## 速率问题

### 为什么穿透速率达不到标称值 {#为什么穿透速率无法到达标称的最大速率}

先区分 Mbps 与 MB/s。假设账号带宽为 12 Mbps，节点带宽倍率为 0.8，理论换算为 `12 × 0.8 ÷ 8 = 1.2 MB/s`。套餐与倍率以面板为准，实际速度还受线路、共享带宽与协议开销影响。[继续排查速度和延迟](/problems/diagnose#slow)。

## 管理面板

### 管理面板打不开怎么办

确认打开的是 [console.openfrp.net](https://console.openfrp.net/)，使用新版浏览器，分别在原网络和移动网络对比。查看[状态监控](https://frptz.com/status/of)和官方公告。反馈时附浏览器版本、时间和错误码。

### 增值服务相关

增值服务无法解决本地应用未启动、地址错误或证书无效等问题。购买前先确认基础链路可用，核对当前权益、服务支持范围与退款条款。增值节点资格到期时，可按面板提示续期或迁移到可用的免费节点。

### 实名相关

进入 [Natayark ID 用户中心](https://account.naids.com/real_name)，按「实人验证」提示完成本人验证。可用证件、资格和处理方式以页面提示为准。不要在群聊或 AI 对话中发送身份证件或人脸照片。参阅[隐私政策](https://www.openfrp.net/privacy/)。

## 其他

### 使用 UDP 的游戏无法通过内网穿透访问

检查节点支持 UDP，核对游戏实际端口，使用游戏内的手动添加服务器功能。少数游戏还会通告自身端口，需要按游戏文档保持本地与远程端口一致，或另行配置查询端口。

### Minecraft 联机为什么失败 {#为什么不推荐用于-minecraft-映射}

Java 版独立服务器通常用 TCP，基岩版和 Geyser 的基岩入口用 UDP。局域网世界可能每次开放都更换端口。遵守节点用途和负载限制，避免长时间占满资源。查看 [Minecraft 联机自查](/use/configuration/minecraft#check)。
