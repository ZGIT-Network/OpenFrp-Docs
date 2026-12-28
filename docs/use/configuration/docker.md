---
description: 在 Docker 或 NAS 上启动 OpenFrpc，区分宿主机、容器端口和远程端口，检查日志及自动重启。
---

# Docker 部署与容器网络

下文以 Linux 上的 Docker Engine 为例。请先在面板[创建隧道](/use/#create)，记下隧道 ID。暂时不用启动其他客户端。

## 本地地址写什么 {#address}

容器内的 `127.0.0.1` 指向容器本身。先确定 FRPC 在哪里，再找它能访问的地址。下表假设网页容器发布端口 `127.0.0.1:8088:80`，即宿主机 8088 转到容器 80。

| FRPC 所在位置 | 应用位置 | 本地地址和端口示例 |
| --- | --- | --- |
| 宿主机进程 | 网页容器 | `127.0.0.1:8088`，使用宿主机发布端口 |
| 与应用在同一自定义 Docker 网络 | 名为 `web` 的服务 | `web:80`，使用服务名和容器内端口，客户端配置需支持主机名 |
| Docker Desktop 容器 | 宿主机进程 | `host.docker.internal:8088`，先确认应用在该地址可达 |
| Linux bridge 容器 | 宿主机进程 | 使用容器能到达的宿主机地址和应用端口，不能假定网关总是 `172.17.0.1` |
| Linux host 网络容器 | 同一宿主机进程 | `127.0.0.1:8088`，容器与宿主机共享网络，隔离范围会变化 |

如果面板只接受 IP，可以把客户端放到宿主机并使用已发布的本地端口。Linux 上支持 `host-gateway` 的 Docker 版本也可在创建容器时加 `--add-host=host.docker.internal:host-gateway`。这只提供名称解析。宿主机应用若仅监听回环地址，从桥接网络仍可能无法访问。

## 运行一条隧道

确认官方镜像支持当前架构。使用 Bash 在本机输入密钥，替换示例 ID。以下假定应用在默认桥接网络可达，若需要加入已有网络，可在镜像名前加 `--network 网络名`。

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

## 查看状态和排障

```sh
docker ps -a --filter name=of
docker logs --tail 50 of
docker inspect --format '{{.HostConfig.NetworkMode}}' of
docker inspect --format '{{.HostConfig.RestartPolicy.Name}}' of
```

- **容器不断重启**：查看第一条失败日志，核对镜像架构、凭据、隧道 ID 和其他实例。重启策略不会修复错误配置。
- **在线但提示无法连接到本地服务**：确认容器所在网络。若容器自带 Shell 和 HTTP 工具，可从容器内请求目标地址。宿主机浏览器成功只能说明宿主机可达。
- **游戏连不上**：检查 TCP 与 UDP 是否匹配。若应用容器需要向宿主机发布 UDP 端口，发布规则也要声明 `/udp`。FRPC 主动连接节点，通常无需把节点远程端口发布到 FRPC 容器。

## 停止、更新和恢复

`docker stop of` 可以临时停止，`docker start of` 可重新启动。`unless-stopped` 会保留手动停止的状态。Docker 服务本身也需要随系统启动。

更新前保存原部署参数、挂载文件和镜像版本。先拉取新镜像，再停止旧容器并保留它以便恢复。

```sh
docker pull openfrp/frpc:latest
docker stop of
docker rename of of-backup
```

确认 `of-backup` 这个名称未占用。用原来的网络与参数重新创建名为 `of` 的容器，检查日志、在线状态和外部连接。若新容器失败，先停止并重命名新容器，再把 `of-backup` 改名为 `of` 并启动。确认稳定后再清理备份。
