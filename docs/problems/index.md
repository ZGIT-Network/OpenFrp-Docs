---
description: 查询 OpenFrp 客户端报错、节点登录、端口冲突、账号验证、带宽和游戏连接问题。
---

# 常见问题

如您在使用过程中遇到问题，请先查看启动器或 FRPC 的运行日志，对照下表中的报错信息及解决方法。

使用 CPL 时，点击左侧「日志」即可[查看对应隧道的日志](/use/desktop-launcher#logs)。您也可以按 `Ctrl + K` 搜索报错内容，例如 `无法连接到本地服务` 或 `port already used`。搜索时无需填写时间、IP 地址及隧道 ID。

- 隧道无法连接，但日志中未出现报错，请参阅[连接失败的排查方法](/problems/diagnose)。
- 访问网站时出现证书错误、403、503 等提示，请参阅[网站访问常见问题](/problems/web)。

## 客户端报错

以下以 [OpenFrp 发行的 Frpc](/use/frpc#logs) 为例。请先找到对应的隧道名称，再查看「启动成功」或「启动失败」一行。若提示启动失败，请保留冒号后的英文报错。

| 日志内容（节选） | 说明及解决方法 |
| --- | --- |
| `正在尝试连接到节点` | 正在建立连接。末尾的 `(tcp)` 为连接节点所用的协议 |
| `登入成功: RunID:` | 已登录节点，请继续查看隧道注册结果 |
| `正在注册隧道` | 正在向节点注册所列隧道 |
| `隧道 [web-demo] 启动成功, 请使用` | 按该行提供的地址连接，详见[运行日志](/use/frpc#logs) |
| `无法连接到节点`、`首次连接节点失败` | [检查节点状态及网络连接](#登录节点失败-请检查网络连接) |
| `已断开, 正在尝试重连...` | 请等待客户端重连。频繁出现时请检查网络、设备休眠情况及[节点状态](https://frptz.com/status/of) |
| `隧道已暂停，将在 … 后自动探测` | 查看同一隧道的「第 … 次失败」或「启动失败」后的原因 |
| `启动失败: proxy [名称] already exists` | 节点上已有同名隧道，请检查[是否重复启动](/problems/diagnose#duplicate) |
| `启动失败: port already used` | [节点上的远程端口已被占用](#服务端端口被占用) |
| `启动失败: router config conflict` | [域名或 URL 路由冲突](#url-路由冲突) |
| `无法连接到本地服务` | [检查本地服务、IP 地址及端口](#无法连接到本地服务) |
| `检测到您的域名 … 未解析到节点域名` | [检查 CNAME 解析](/problems/web#dns) |
| `AutoTLS 初始化失败` | 根据 `read certificate` 等提示[检查证书及私钥](/use/configuration/advanced#cert-error) |
| `open ./frpc.ini: no such file or directory` | [检查配置文件路径及 --config 参数](/use/frpc#config) |
| `i/o timeout`、`connection refused`、`actively refused` | 查看报错前的地址，区分[连接节点失败](#登录节点失败-请检查网络连接)与[本地连接失败](#无法连接到本地服务) |
| `x509: certificate signed by unknown authority` | 请求接口时请检查[系统时间及证书](#api-请求失败)，访问网站时请检查[站点证书](/problems/web#tls) |
| `Exec format error`、`Permission denied` | [检查程序架构及执行权限](/use/frpc) |

### 其他版本及节点返回的英文提示 {#legacy}

部分版本、节点或上游客户端可能使用不同的提示。如您的日志与上表不一致，可参考下表。

| 关键词 | 相关说明 |
| --- | --- |
| `proxy is available now`、`start proxy success` | 对应隧道已启动 |
| `login to server failed`、`read from control connection EOF`、`write message to control connection error` | [节点连接异常](#登录节点失败-请检查网络连接) |
| `Recover success` | 连接已恢复 |
| `recover to server timed out`、`Connection recover failed`、`i/o deadline reached` | 请查看后续重连结果及[节点状态](https://frptz.com/status/of) |
| `connect to local service` | [无法连接到本地服务](#无法连接到本地服务) |
| `proxy conflict`、`multi-instance racing` | [检查是否重复启动同一条隧道](/problems/diagnose#duplicate) |
| `Request failed` | [API 请求失败](#api-请求失败) |

### 中国大陆节点的 TCP 隧道已启动，为什么网站无法访问？ {#mainland-http}

中国大陆节点会屏蔽通过 TCP 隧道传输的明文 HTTP 流量。更换远程端口或仅开启「数据加密」均无法使网站支持 HTTPS。

若本地网站使用 HTTP，请[创建 HTTP 隧道并绑定域名](/use/#create)，或配置 HTTPS 隧道及自动 TLS。如需保留 TCP 隧道，请先[配置网站 TLS](/use/configuration/advanced#tcp-tls)，再使用 HTTPS 访问。穿透内容均须符合[内容策略](https://www.openfrp.net/content/)。

### 登录节点失败### 登录节点失败，请检查网络连接 {#登录节点失败-请检查网络连接}

请先查看[节点状态](https://frptz.com/status/of)。若您使用的节点处于离线或维护状态，请等待节点恢复或更换其他支持相同协议的节点。

若节点在线，请查看「无法连接到节点」或「首次连接节点失败」后的具体报错。

- 提示 `i/o timeout` 或 `connection refused` 时，请检查本机网络及防火墙设置，确认 FRPC 是否可以连接该节点。
- 提示密钥或权限错误时，请确认使用的用户密钥及隧道 ID 属于同一账号，且该账号可以使用当前节点。
- 提示 `x509` 时，请参阅 [API 请求失败](#api-请求失败) 中的证书说明。

### URL 路由冲突

例如，已有一条 HTTP 隧道绑定了 `app.example.com`，且 URL 路径为 `/`。若在同一节点上再次创建相同协议、域名及路径的隧道，便可能出现此提示。

请检查原隧道是否仍在运行，以及「高级配置」中的 URL 路由是否填写正确。若刚刚关闭了原隧道，请稍候再试。

### 服务端端口被占用

请先关闭重复启动的隧道。若刚刚退出 FRPC，原连接可能尚未释放，请稍候再启动。

若仍提示 `port already used`，请在节点允许的范围内更换**远程端口**，并修改连接地址及相应的 SRV 记录。此处无需更改本地端口。

### 无法连接到本地服务

例如，访问网站时，启动器的日志中出现如下报错。

```text
[web-demo] 无法连接到本地服务 [127.0.0.1:8088] error: dial tcp 127.0.0.1:8088: connect: connection refused
```

此时 FRPC 尝试连接本机的 `8088` 端口，但连接被拒绝。若您映射的是网站，请先在运行 FRPC 的电脑上访问 `http://127.0.0.1:8088/`。

| 可能原因 | 解决方法 |
| --- | --- |
| 网站或游戏服务端未启动 | 检查服务端启动日志，确认服务端已正常运行 |
| 本地 IP 或本地端口填写有误 | 按[本地服务的检查方法](/problems/diagnose#local)查看监听地址及端口，修改隧道后重新启动 |
| FRPC 与服务端不在同一台电脑上 | 将本地地址改为服务端的局域网 IP，并确认服务端允许该电脑连接 |
| 使用 Docker 部署 FRPC | 检查[容器网络模式](/use/configuration/docker#address)。桥接模式下，容器内的 `127.0.0.1` 指向容器自身 |

### API 请求失败

1. 查看[状态监控](https://frptz.com/status/of)，再在同一设备打开[官方公开下载接口](https://api.openfrp.net/commonQuery/get?key=software)。能看到 JSON 只能说明该公开接口可达，不能证明登录有效。
2. 遇到 `x509` 错误，校准系统日期和时区，更新系统及可信 CA 证书。公司网络使用受管证书时联系管理员。不要跳过证书验证或安装陌生根证书。
3. 能访问但提示授权失败时，检查登录状态、凭据用途和客户端版本。API 授权头、账号密码和 FRPC 的 UserToken 不可互换。

## 启动器相关

### 启动器登录失败 {#各种登录失败}

使用 CPL 的 Argo 登录时，请在浏览器中确认授权，随后返回启动器。若浏览器未自动打开，请参阅 [CPL 登录教程](/use/desktop-launcher#login)。如管理面板可以正常登录，请检查[启动器版本](https://console.openfrp.net/download)及[常见问题](/use/desktop-launcher#常见问题)。

### 未连接到守护进程，请尝试重启启动器 {#未连接到守护进程-请尝试重启启动器}

先从托盘完全退出启动器，再启动一次。若仍失败，检查安装记录、系统服务和安全软件提示。请保留错误码并[反馈给我们](/problems/feedback)。

### 杀毒软件提示启动器有病毒

暂停运行，确认文件来自官方渠道并核对签名，查看具体检测记录。仅凭下载来源不能断定误报。不要关闭系统防护或将整个下载目录加入白名单。

### 隧道已被禁用

到[管理面板](https://console.openfrp.net/)的「隧道管理」检查开关。自己停用的隧道可以重新启用，再启动客户端。若显示平台限制，请按面板提示查看具体原因，并对照[内容策略](https://www.openfrp.net/content/)检查所映射的服务。如有疑问，请通过帮助中心反馈。

## FRPC 相关 {#frpc相关}

### 上游 FRP 能直接使用吗？ {#frpc的兼容性}

上游客户端可使用与其版本兼容的配置文件。OpenFrpc 的交互模式、按 ID 启动和自动 TLS 等功能依发行版而异，不能直接套用参数。先运行 `--version`、`--help`，再参考 [FRPC 使用说明](/use/frpc)。

### 同一台电脑能开多条隧道吗？

可以。使用 CPL 时，点击「隧道管理」中的「批量操作」即可。使用 OpenFrpc 时，多个隧道 ID 之间请用英文逗号分隔，例如 `-p 12345,67890`。具体请参阅[同时启动多条隧道](/use/manage#multiple)。

## 节点相关

### 节点支持 IPv6 吗？ {#节点会有ipv6支持吗}

以节点当前公布的连接地址和能力为准。仅有 IPv6 网络时，先确认设备能访问面板和目标节点。给域名添加 AAAA 记录不会让仅有 IPv4 的节点获得 IPv6 连接能力。

### 如何选择节点？ {#你能告诉我哪个节点最好用吗}

同一节点在不同地区、不同运营商下的连接情况可能有所差异，因此我们无法直接推荐一个适合所有用户的节点。

建议优先选择距离较近且支持所需协议的节点。用于游戏联机时，请同时考虑其他玩家到该节点的延迟。详见[如何选择节点](/use/tunnel#nodes)。

## 速率问题

### 为什么穿透速率达不到标称值？ {#为什么穿透速率无法到达标称的最大速率}

我们的带宽单位为 Mbps，下载工具中常见的速率单位为 MB/s。两者的换算关系为 `1 Mbps = 0.125 MB/s`。

举例来说，假设您的账号带宽为 12 Mbps，所选节点的带宽倍率为 0.8，则理论速率为

```text
12 Mbps × 0.8 = 9.6 Mbps
9.6 Mbps ÷ 8 = 1.2 MB/s
```

以上仅为换算示例。节点总带宽有限，高峰时段的实际速率可能低于理论值。此外，本地网络的上行带宽及访问者的下行带宽也会影响传输速率。详见[延迟及速率问题](/problems/diagnose#slow)。

## 管理面板

### 管理面板打不开怎么办？

确认打开的是 [console.openfrp.net](https://console.openfrp.net/)，使用新版浏览器，分别在原网络和移动网络对比。查看[状态监控](https://frptz.com/status/of)和官方公告。反馈时附浏览器版本、时间和错误码。

### 增值服务相关

若本地服务尚未启动、隧道地址填写有误或网站证书已过期，购买增值服务后仍会出现相同的问题。建议您先[检查隧道能否正常连接](/problems/diagnose)，再根据实际需要查看管理面板中的增值服务说明及退款条款。

若增值服务到期后无法继续使用原节点，您可以按面板提示续期，或[更换为可用的免费节点](/use/manage#move)。

### 实名相关

进入 [Natayark ID 用户中心](https://account.naids.com/real_name)，按「实人验证」提示完成本人验证。可用证件、资格和处理方式以页面提示为准。不要在群聊或 AI 对话中发送身份证件或人脸照片。参阅[隐私政策](https://www.openfrp.net/privacy/)。

## 其他

### 使用 UDP 的游戏无法通过内网穿透访问

检查节点支持 UDP，核对游戏实际端口，使用游戏内的手动添加服务器功能。少数游戏还会通告自身端口，需要按游戏文档保持本地与远程端口一致，或另行配置查询端口。

### Minecraft 联机为什么失败？ {#为什么不推荐用于-minecraft-映射}

Java 版独立服务端一般使用 TCP，基岩版服务端及 Geyser 的基岩版端口使用 UDP。若您使用 Java 版的「对局域网开放」功能，每次开放后请留意游戏内提示的端口号。端口有变化时，需修改隧道的本地端口并重新启动。

请遵守节点的使用及负载限制。具体连接方式请参阅 [Minecraft 服务端配置](/use/configuration/minecraft#check)。
