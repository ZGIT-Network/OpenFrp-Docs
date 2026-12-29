---
description: Java 版、局域网世界、基岩版和 Geyser 联机，含端口选择与 SRV 解析。
---

# 我的世界（Minecraft）服务端配置

::: tip 适用场景

本文介绍 Java 版单人世界、独立服务端及基岩版服务端的隧道配置方法，不涉及服务端的搭建。使用独立服务端时，请先确认可以在本地或局域网内正常连接。
:::

## 单人世界开放到局域网

若您使用的是 Java 版单人世界，请在游戏中选择「对局域网开放」，开启后查看聊天栏中提示的端口号。

例如，若本次开放的端口为 `51234`，且 FRPC 与游戏运行在同一台电脑上，则[创建 TCP 隧道](#tcp隧道)时，本地地址填写 `127.0.0.1`，本地端口填写 `51234`。其他玩家请按[下文所示](#check)使用远程地址连接。

> 联机期间请勿退出该世界。重新开放后，若聊天栏显示的端口发生变化，请修改隧道的本地端口并重新启动隧道。

## 确认本地端口 {#确认你的端口}

### Java版

打开服务端目录下的 `server.properties` 文件，找到 `server-port` 配置项。

``` properties
server-port=25565
```

此配置项为Minecraft服务端监听的本地端口，默认为 `25565`

### 基岩版

打开服务端目录下的 `server.properties` 文件，找到 `server-port` 配置项。

``` properties
server-port=19132
# Which IPv4 port the server should listen to.
# Allowed values: Integers in the range [1, 65535]

server-portv6=19133
# Which IPv6 port the server should listen to.
# Allowed values: Integers in the range [1, 65535]
```

此配置项为Minecraft基岩版服务端监听的本地 `IPv4` 端口，默认为 `19132`  
>`server-portv6` 配置项为Minecraft基岩版服务端监听的本地 `IPv6` 端口，默认为 `19133`  
>
>- 进行内网穿透时，一般只使用 `IPv4` 进行连接  
> - 如需 IPv6，请先核对当前节点和客户端支持情况。

### Geyser(间歇泉)

打开 Geyser 的配置文件 `config.yml`，在 `bedrock` 一栏中找到 `port` 配置项。

``` yml
bedrock:
  # The IP address that will listen for connections.
  # Generally, you should only uncomment and change this if you want to limit what IPs can connect to your server.
  #address: 0.0.0.0
  # The port that will listen for connections
  port: 19132
  # Some hosting services change your Java port everytime you start the server and require the same port to be used for Bedrock.
  # This option makes the Bedrock port the same as the Java port every time you start the server.
  # This option is for the plugin version only.
```

此处的 `port` 为 Geyser 监听基岩版客户端连接的 UDP 端口，默认为 `19132`。

## 选择隧道类型 {#确认你的隧道类型}

| 游戏版本 | 隧道类型 | 默认本地端口 | 示例远程端口 |
| --- | --- | --- | --- |
| Java 版独立服务端 | [TCP](#tcp隧道) | `25565` | `37658` |
| 基岩版服务端或 Geyser | [UDP](#udp隧道) | `19132` | `39876` |

若需同时允许 Java 版及基岩版玩家连接，请分别为 Java 版服务端创建 TCP 隧道，为 Geyser 创建 UDP 隧道。若安装的模组需要使用其他端口，请参阅对应模组的说明。

> 若 FRPC 与游戏服务端不在同一台设备上，请仅允许 FRPC 所在设备访问对应的游戏端口。

## 创建隧道

### TCP隧道

打开[OpenFrp控制面板](https://console.openfrp.net/create-proxies)，选择侧边栏的 **创建隧道** 选项。

![控制台中的创建隧道入口](./image/of1.png)

选择支持该协议且允许此用途的节点，在左上角的隧道类型选择 `TCP`<br>
如图所示，填写服务端的 IP 地址及 `server-port` 配置项中的端口。若使用单人世界，请填写聊天栏中显示的端口。

![Java 版服务端的 TCP 隧道配置](./image/mc1.png)

填写完成后点击「提交」。若提示「创建成功」，即可在「隧道管理」中查看该隧道。

### UDP隧道

打开[OpenFrp控制面板](https://console.openfrp.net/create-proxies)，选择侧边栏的 **创建隧道** 选项。

![控制台中的创建隧道入口](./image/of1.png)

选择支持该协议且允许此用途的节点，在左上角的隧道类型选择 `UDP`<br>
如图所示，填写服务端的 IP 地址。基岩版服务端使用 `server-port` 中的端口，Geyser 使用 `bedrock` 下的 `port`。

![基岩版服务端的 UDP 隧道配置](./image/mc3.png)

填写完成后点击「提交」，随后在「隧道管理」中查看分配的远程端口。

## 启动隧道及连接服务器 {#check}

通过[启动器](/use/desktop-launcher#start)或 [FRPC](/use/frpc) 启动隧道。启动成功后，您可以在隧道详情或启动器日志中查看节点地址及远程端口。

若同时开启了多个隧道，请查看 [Frpc 运行日志](/use/frpc#logs)中「启动成功」一行的隧道名称及类型。Java 版请选择 `[tcp]` 一行中给出的地址，基岩版请选择 `[udp]` 一行中的地址。连接节点时显示的 `(tcp)` 与此处的游戏协议无关。

假设节点地址为 `example.ofalias.com`，TCP 及 UDP 隧道的远程端口分别为上表中的 `37658` 及 `39876`，则连接方式如下。

| 游戏版本 | 隧道类型 | 填写方法 |
| --- | --- | --- |
| Java 版 | TCP | 在「多人游戏」中选择「直接连接」，服务器地址填写 `example.ofalias.com:37658` |
| 基岩版或通过 Geyser 加入的基岩版玩家 | UDP | 在支持添加外部服务器的客户端中，地址填写 `example.ofalias.com`，端口单独填写 `39876` |

> 请勿在服务器地址前添加 `http://`。局域网内的自动发现功能无法通过普通隧道使用，请手动填写地址。

若连接超时，请确认隧道在线，并检查本地端口及隧道类型是否正确。中国大陆节点对[明文 HTTP 流量的限制](/use/security#mainland)不影响原版游戏协议，普通原版服务端无需启用自动 TLS 或 Proxy Protocol。

若游戏已提示版本不匹配、白名单或身份验证失败，请查看服务端日志，检查游戏版本、模组及账号权限。请勿直接关闭身份验证。

## 设置SRV解析

:::tip 什么情况下可以设置SRV解析？

- 您使用的是 **Java版服务端**
- 您连接服务端时想要使用 **自己的域名**
- 您连接服务端时 **不想填写端口**
:::

请注意，基岩版客户端无法通过设置 Minecraft Java 版的 SRV 记录省略端口号。

在「隧道管理」页面中，找到您创建的 TCP 隧道，点击最右侧的「操作」按钮，选择「详情」。

![从操作菜单进入隧道详情](./image/of6.png)

如下图所示，**节点地址**为 `example.ofalias.com`，**远程端口**为 `37658`。您也可以在启动器日志中查看上述信息。

![隧道详情中的节点地址及远程端口](./image/mc2.png)

记录类型选择 `SRV`。记录值一般按「优先级 权重 端口 目标地址」的顺序填写，各项之间使用空格分隔。以上图为例，记录值为 `0 5 37658 example.ofalias.com.`。

主机记录请根据您希望使用的域名填写。假设您的域名为 `example.com`，则对应的主机记录如下。

| 主机记录     | 域名前缀 | 连接地址         |
| :-------------:|:-------:| :-------------: |
|`_minecraft._tcp`|    无    | `example.com`    |
|`_minecraft._tcp.mc`|   mc   | `mc.example.com`|
|`_minecraft._tcp.abcd`|   abcd   | `abcd.example.com`|

请登录域名解析服务商控制台，按上表填写主机记录。以下为部分服务商的设置方法。

- [阿里云](https://help.aliyun.com/zh/dns/add-a-dns-record#h2-srv-8)
- [腾讯云](https://cloud.tencent.com/document/product/302/12647)
- [Natayark免费域名](/use/other/free-domain#srv记录)

用 `nslookup -type=SRV _minecraft._tcp.mc.example.com` 对照实际目标与**远程端口**。解析生效后在 Java 版输入 `mc.example.com` 验证。若服务商自动补全末尾的点，请按其格式填写。
