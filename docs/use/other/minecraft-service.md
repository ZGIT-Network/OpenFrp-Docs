---
description: 在 Velocity、BungeeCord 和 Paper 中配合 Proxy Protocol 获取玩家地址。
---

# Minecraft 相关网络帮助

::: tip 适用场景
您已配置好 Minecraft 服务端，并且可以正常联机。如您仅需将服务端映射至外网，请直接参阅 [Minecraft 服务端配置](/use/configuration/minecraft)。
:::

本篇介绍如何通过 Proxy Protocol 获取玩家的真实 IP，以及使用 Geyser 时基岩版玩家的连接方式。玩家的身份验证仍由游戏服务端或代理负责。

若您还需映射网页地图或管理面板，请为网站单独配置 [HTTP、HTTPS 隧道或 TLS](/use/configuration/others)。中国大陆节点会屏蔽 TCP 隧道中的明文 HTTP 流量。Proxy Protocol 仅用于传递连接信息，不能为网站提供 TLS 加密。

## 关于 Proxy Protocol 的使用

普通转发下，服务端可能只看到 FRPC 的地址。此时按地址封禁或限流容易影响其他玩家。要获取玩家 IP，FRPC 与接收连接的第一层程序必须同时支持并启用相同版本的 [Proxy Protocol](/use/proxy-protocol)。只允许受信任的 FRPC 连接该监听端口。

如果使用 Velocity 或 BungeeCord，请在它们接收 FRPC 连接的入口配置。后端玩家信息转发由代理单独处理。若直接连接 Paper，只需核对 Paper 的监听配置。请先备份配置，修改已有字段，避免重复创建相同的配置段。

### 代理端方面设置一览

#### **Velocity**

打开 `velocity.toml` 文件，找到 `[advanced]` 下的 `haproxy-protocol`，将其修改为 `true` 后保存。

```toml
[advanced]
connection-timeout = 5000
# ...(略)

haproxy-protocol = true # 启用对 HAProxy 的兼容 (默认为Proxy-Protocol-V2)
```

#### **BungeeCord**

打开 `config.yml` 文件，在对应的 `listeners` 配置中将 `proxy_protocol` 修改为 `true` 后保存。

```yaml
listeners:
- query_port: 25577
# ...(略)

  proxy_protocol: true # 将此项值改为 `true`
```


#### **Paper (游戏版本>=1.19 且单端模式)**

打开 `config/paper-global.yml` 文件，将 `proxies` 下的 `proxy-protocol` 修改为 `true` 后保存。

```yaml
# ...(略)
proxies:
  proxy-protocol: true
# ...(略)
```

## FRPC 端设置

在「隧道管理」编辑相应的 TCP 隧道，打开「高级配置」中的 Proxy Protocol V2，保存并重新启动对应客户端。使用 TOML 文件时，在对应代理条目中写入下列设置。

```toml
transport.proxyProtocolVersion = "v2"
```

旧版 INI 的对应键为 `proxy_protocol_version = v2`。不要在同一文件中混用两种格式。

### 开启后玩家无法连接 {#开启后所有人都掉线了}

1. 在 [Frpc 运行日志](/use/frpc#logs)中检查该隧道的启动结果。若提示「无法连接到本地服务」，请先检查日志中的本地端口是否与启用 Proxy Protocol 的服务端口一致。
2. 确认两端版本相符。普通游戏客户端直连仅接受代理头的端口也会失败，应从隧道外部入口验证。
3. 若需恢复，先停止这条隧道，再在两端同时关闭该选项，恢复原有配置后重启。只关闭一端可能仍然无法连接。

## 使用 Geyser 实现 Java 版与基岩版互通 {#geyser-je-be}

[Geyser](https://geysermc.org/) 让基岩版玩家加入 Java 服务端。支持的平台和安装方式见 [Geyser 安装指南](https://geysermc.org/wiki/geyser/setup/)。若 Java 版原本能加入，请保持该 TCP 隧道的设置不变。

- 检查 Geyser 的基岩入口监听地址和 UDP 端口，常见值为 `19132`。核对是否启用了端口跟随设置。
- 将 UDP 隧道指向基岩入口。Java 玩家仍通过原有的 Java 入口加入。详见[两种游戏版本的连接方式](/use/configuration/minecraft#check)。
- 仅基岩版失败时，查看 Geyser 日志。如果没有连接记录，先检查 UDP 与远程端口。如果已进入登录流程，检查服务端、插件和客户端版本，再检查认证设置。

### 是否可以同时使用外置登录？ {#我可以与外置一起用吗}

使用 Floodgate 或其他认证插件时，先按照相应项目的文档完成内网登录测试，再开放入口。认证、UUID 和密钥配置依代理、后端及插件版本而异。不要把后端服务器直接暴露到公网，也不要为解决超时关闭身份验证。

- Velocity 管理员请查阅 [玩家信息转发文档](https://docs.papermc.io/velocity/player-information-forwarding/)。
- 使用 Floodgate 时，请查看 [Floodgate 安装文档](https://geysermc.org/wiki/floodgate/setup/)。密钥文件请仅提供给您所管理且需要使用该密钥的组件。
- 涉及外置登录，请核对 [authlib-injector 项目文档](https://github.com/yushijinhun/authlib-injector/wiki) 与实际游戏版本。
