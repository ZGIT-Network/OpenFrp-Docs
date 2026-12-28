---
description: Java 版、局域网世界、基岩版和 Geyser 联机，含端口选择与 SRV 解析。
---

# 我的世界（Minecraft）服务端配置

::: tip 适用场景

- 你已经配置好Minecraft服务端
- 你的服务端 **可以在内网或本地访问**

本指南 **不涉及** Minecraft服务端的搭建教程，您需要先自行搭建好再来阅读本指南
:::

## 单人世界开放到局域网

如果使用 Java 版游戏内的「对局域网开放」，以聊天栏本次显示的端口为准。保持世界开启，在同机 FRPC 创建 TCP 隧道，本地地址填 `127.0.0.1`。朋友通过「多人游戏 → 直接连接」输入节点地址和远程端口。重新开放世界后检查端口是否变化。

## 确认你的端口

### Java版

打开你的服务端配置文件 `server.properties`，一般位于你的服务端同目录  
在其中找到 `server-port` 配置项

``` properties
server-port=25565
```

此配置项为Minecraft服务端监听的本地端口，默认为 `25565`

### 基岩版

打开你的服务端配置文件 `server.properties`，一般位于你的服务端同目录  
在其中找到 `server-port` 配置项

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

打开你的Geyser服务端配置文件 `config.yml`，一般位于你的服务端同目录  
在其中找到 `port` 配置项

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

此配置项为Geyser服务端监听基岩版连接的本地端口，默认为 `19132`  
>**Java版客户端** 直连 **Java版服务端** ，您需要为 **Java版服务端** 额外配置一条隧道

## 确认你的隧道类型

|隧道类型|游戏版本|默认本地端口|外部连接示例|解析方式|
|:-------------:|:-----------:|:-----:|:-----------------:|:-----------------:|
|[TCP](#tcp隧道)|Java         |`25565`|`node.example.com:37658`|SRV (可隐藏端口)    |
|[UDP](#udp隧道)|基岩版(Geyser)|`19132`|`node.example.com` 和远程端口 `39876`|CNAME (不可隐藏端口)|

>若您的Minecraft服务器实例与OpenFRP实例不在同一环境下，请仅允许 FRPC 所在设备访问必要的本地端口。

- 若两种版本均需要从公网直连，请分别创建通向 **Geyser服务端** 的`UDP`隧道和通向 **Java服务端** 的`TCP`隧道<br>
- Minecraft 基岩版服务端 **不支持** 使用 **SRV解析** 隐藏访问端口  
- Minecraft Java版服务端一般使用 `TCP` 连接与客户端通信。如您安装了其他Mod，请以Mod文档为准  

## 创建隧道

### TCP隧道

打开[OpenFrp控制面板](https://console.openfrp.net/create-proxies)，选择侧边栏的 **创建隧道** 选项。

![控制台中的创建隧道入口](./image/of1.png)

选择支持该协议且允许此用途的节点，在左上角的隧道类型选择 `TCP`<br>
如图所示，填入你的服务端 **IP地址** 和 `server-port` 配置项中的 **端口**

![](./image/mc1.png)

信息填写完成后点击 **提交** ，若提示 **创建成功** 并自动跳转到 **管理隧道** 页面，则隧道创建成功

### UDP隧道

打开[OpenFrp控制面板](https://console.openfrp.net/create-proxies)，选择侧边栏的 **创建隧道** 选项。

![控制台中的创建隧道入口](./image/of1.png)

选择支持该协议且允许此用途的节点，在左上角的隧道类型选择 `UDP`<br>
如图所示，填入你的服务端 **IP地址** 和 `server-port` 配置项 **或** Geyser配置项 `port` 中的 **端口**

![](./image/mc3.png)

信息填写完成后点击 **提交**，若提示 **创建成功** 并自动跳转到 **管理隧道** 页面，则隧道创建成功

## 启动并邀请朋友 {#check}

在[启动器](/use/desktop-launcher)或 [FRPC](/use/frpc) 启动隧道。以面板给出的 `node.example.com:37658` 为例：

- **Java 版**：在服务器地址框填写 `node.example.com:37658`，不要加 `http://`。
- **基岩版**：添加外部服务器时，地址写 `node.example.com`，端口单独写 `37658`。局域网自动发现不会跨网络工作。
- **超时**：核对 Java / 基岩入口的 TCP / UDP、当前游戏端口与隧道在线状态。请勿给原版游戏随意启用自动 TLS 或 Proxy Protocol。
- **已进入登录流程但提示版本、白名单或身份验证失败**：检查服务端日志、模组和账号权限。不要关闭身份校验来处理网络问题。

## 设置SRV解析

:::tip 什么情况下可以设置SRV解析？

- 您使用的是 **Java版服务端**
- 您连接服务端时想要使用 **自己的域名**
- 您连接服务端时 **不想填写端口**
:::

在 **管理隧道** 页面中，找到你新创建的隧道，点击最右侧的 **操作** 按钮，选择 **详情**

![从操作菜单进入隧道详情](./image/of6.png)

此处可以查看你的 **节点地址** 和 **远程端口**  
如下图所示，**节点地址** 是 `example.ofalias.com`，**远程端口** 是 `37658`
>你也可以在 **启动器日志** 中查看你的 **节点地址** 和 **远程端口**  

![](./image/mc2.png)

- **记录类型** 选择 `SRV`
- **记录值** 填写格式一般为 **优先级** **权重** **端口** **目标地址** ，每项中间需以空格分隔 例如：`0 5 37658 example.ofalias.com.`
- **主机记录** 按你想要的 **域名前缀** 填写

| 主机记录     | 域名前缀 | 连接地址         |
| :-------------:|:-------:| :-------------: |
|`_minecraft._tcp`|    无    | `example.com`    |
|`_minecraft._tcp.mc`|   mc   | `mc.example.com`|
|`_minecraft._tcp.abcd`|   abcd   | `abcd.example.com`|

确认好你要设置的 **记录类型**、**记录值**、**主机记录** 和 **域名** 后，请到 **域名注册商控制台** 设置解析记录  
下方列出了部分域名注册商设置解析的方式，如果不会操作，可以咨询 **域名注册商客服**  

- [阿里云](https://help.aliyun.com/zh/dns/add-a-dns-record#h2-srv-8)
- [腾讯云](https://cloud.tencent.com/document/product/302/12647)
- [Natayark免费域名](/use/other/free-domain#srv记录)

用 `nslookup -type=SRV _minecraft._tcp.mc.example.com` 对照实际目标与**远程端口**。解析生效后在 Java 版输入 `mc.example.com` 验证。若服务商自动补全末尾的点，请按其格式填写。
