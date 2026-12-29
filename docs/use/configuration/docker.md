---
description: 在 Docker 或 NAS 上启动 OpenFrpc，区分宿主机、容器端口和远程端口，检查日志及自动重启。
---

# Docker 部署与容器网络

下文以 Linux 上的 Docker Engine 为例。请先在面板[创建隧道](/use/#create)，记下隧道 ID。暂时不用启动其他客户端。

## 本地地址写什么 {#address}

使用 Docker 部署时，最常见的问题是隧道已上线，但访问时提示「无法连接到本地服务」。

例如，您的网站运行在 Docker 容器内，端口映射为 `127.0.0.1:8088:80`。在宿主机上访问 `http://127.0.0.1:8088/`，实际访问的是网站容器的 `80` 端口。

此时隧道的本地端口应填写 `8088` 还是 `80`，取决于 FRPC 的运行位置。若 FRPC 直接运行在宿主机上，应填写 `8088`。若 FRPC 与网站分别运行在同一自定义网络的两个容器中，使用服务名直接访问网站时，应填写 `80`。

> 上述端口仅供 Frpc 在本地连接网站使用。中国大陆节点会屏蔽 TCP 隧道中的明文 HTTP 流量。外网请使用 [HTTP 或 HTTPS 隧道](/use/configuration/others)，或为 TCP 隧道映射的网站[配置 TLS](/use/configuration/advanced#tcp-tls)。

> 桥接模式下，FRPC 容器内的 `127.0.0.1` 代表该容器本身，无法通过此地址访问宿主机上的网站。

| FRPC 所在位置 | 应用位置 | 本地地址和端口示例 |
| --- | --- | --- |
| 宿主机进程 | 网页容器 | `127.0.0.1:8088`，使用宿主机发布端口 |
| 与应用在同一自定义 Docker 网络 | 名为 `web` 的服务 | `web:80`，使用服务名和容器内端口，客户端配置需支持主机名 |
| Docker Desktop 容器 | 宿主机进程 | `host.docker.internal:8088`，先确认应用在该地址可达 |
| Linux bridge 容器 | 宿主机进程 | 使用容器能到达的宿主机地址和应用端口，不能假定网关总是 `172.17.0.1` |
| Linux host 网络容器 | 同一宿主机进程 | `127.0.0.1:8088`，容器与宿主机共享网络，隔离范围会变化 |

如果面板只接受 IP，可以把客户端放到宿主机并使用已发布的本地端口。Linux 上支持 `host-gateway` 的 Docker 版本也可在创建容器时加 `--add-host=host.docker.internal:host-gateway`。这只提供名称解析。宿主机应用若仅监听回环地址，从桥接网络仍可能无法访问。

## 启动隧道

请先确认镜像支持您所使用的系统架构。这里以容器名称 `of`、隧道 ID `12345` 为例，在 Bash 中运行下列命令。出现 `OpenFrp UserToken` 提示时，输入您的用户密钥并回车，输入的内容不会显示在终端中。

若需要让 FRPC 加入已有的自定义网络，请在镜像名称前添加 `--network 网络名`。例如，网站容器所在网络为 `my-web`，则填写 `--network my-web`。

```bash
docker pull openfrp/frpc:latest
read -rsp 'OpenFrp UserToken: ' token
echo
docker run -d --name of --restart unless-stopped \
  openfrp/frpc:latest -u "${token:?密钥不能为空}" -p 12345
unset token
docker logs --tail 50 of
```

::: warning 谁能看到密钥
`read -s` 避免把输入直接显示在终端，但 Docker 仍会保存容器启动参数。有 Docker 管理权限的人能读取它们。不要公开完整的 `docker inspect` 输出。多人管理的主机可考虑使用受限配置文件，避免共享账号。
:::

### 已有配置文件

如果使用支持默认读取 `/run/frpc.ini` 的镜像和匹配的 INI 配置，可改用下面的方式。先确认文件存在，限制读取权限，并确保容器的运行用户可以读取。两种方式选一种。

```sh
docker run -d --name of --restart unless-stopped \
  --mount "type=bind,source=$PWD/frpc.ini,target=/run/frpc.ini,readonly" \
  openfrp/frpc:latest
```

## 查看容器状态及日志

下列命令依次用于查看容器状态、最近 50 行日志、网络模式及重启策略。若您的容器名称为 `OpenFrp`，请将命令中的 `of` 替换为 `OpenFrp`，注意大小写。

```sh
docker ps -a --filter name=of
docker logs --tail 50 of
docker inspect --format '{{.HostConfig.NetworkMode}}' of
docker inspect --format '{{.HostConfig.RestartPolicy.Name}}' of
```

请在 `docker logs` 中查找对应隧道的「启动成功」或「启动失败」提示。仅显示 `登入成功: RunID:` 时，请继续查看[后续日志](/use/frpc#logs)。

- **容器不断重启**：查看第一条失败日志，核对镜像架构、凭据、隧道 ID 和其他实例。重启策略不会修复错误配置。
- **在线但提示无法连接到本地服务**：确认容器所在网络。若容器自带 Shell 和 HTTP 工具，可从容器内请求目标地址。宿主机浏览器成功只能说明宿主机可达。
- **游戏连不上**：检查 TCP 与 UDP 是否匹配。若应用容器需要向宿主机发布 UDP 端口，发布规则也要声明 `/udp`。FRPC 主动连接节点，通常无需把节点远程端口发布到 FRPC 容器。

## 停止、更新和恢复

`docker stop of` 可以临时停止，`docker start of` 可重新启动。`unless-stopped` 会保留手动停止的状态。Docker 服务本身也需要随系统启动。

更新前请保存原有启动参数、挂载文件及镜像版本，并确认没有名为 `of-backup` 的容器。下列命令将下载新镜像，并将原容器停止后重命名为 `of-backup`。

```sh
docker pull openfrp/frpc:latest
docker stop of
docker rename of of-backup
```

按原有网络及启动参数重新创建名为 `of` 的容器。请先查看日志，并在外网确认服务可以正常访问，再删除备份容器。

若新版无法正常使用，请先停止并重命名新容器，再将 `of-backup` 改回 `of` 并启动。
