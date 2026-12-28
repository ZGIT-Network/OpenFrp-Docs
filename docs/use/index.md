---
description: 从下载客户端、创建 TCP 隧道到外网验证，用一个本地测试页走通 OpenFrp。
---

# 快速开始：创建第一条隧道

想让朋友访问电脑上的网页？先在电脑上运行网页，再让 OpenFrp 客户端（FRPC）连接节点。朋友只需要打开节点提供的地址，无需安装 FRPC。电脑需要保持开机、联网，网页和 FRPC 都要持续运行。

希望把当前教程交给 AI 助手？可以[复制单页 Markdown 或读取文档索引](/ai/)。

本例使用 **同一台电脑** 上的 HTTP 服务和 **TCP 隧道**，适合临时演示无需登录的公开内容，无需自备域名。已有服务可以直接跳到[填写隧道信息](#create)。如需绑定域名或传输敏感数据，请先看 [HTTPS 配置](/use/configuration/advanced)。

## 1. 准备一个能访问的页面 {#local}

已有网页时，在准备运行 FRPC 的设备上打开它，记下地址和端口。例如 `http://127.0.0.1:8088/` 对应本地地址 `127.0.0.1` 和本地端口 `8088`。

没有现成网页？如果已安装 Python 3，可以在终端中运行下面**一组**命令。命令会新建一个临时目录，只在里面放一张测试页。请保留这个终端窗口。

### Windows PowerShell

```powershell
$demo = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
Set-Content -Path (Join-Path $demo.FullName 'index.html') -Value 'OpenFrp OK' -Encoding ascii
py -3 -m http.server 8088 --bind 127.0.0.1 --directory $demo.FullName
```

### Linux 或 macOS

```sh
demo=$(mktemp -d) && printf 'OpenFrp OK\n' > "$demo/index.html" &&
  python3 -m http.server 8088 --bind 127.0.0.1 --directory "$demo"
```

在本机浏览器打开 `http://127.0.0.1:8088/`。看到 **OpenFrp OK** 再继续。如果提示端口被占用，换一个空闲端口，后面的本地端口也要一起修改。

::: warning 只开放测试内容
请勿在主目录、项目根目录或包含配置文件的目录直接启动文件服务器。公网入口可能被其他人访问。使用前请阅读[服务条款](https://www.openfrp.net/policy/)与[内容策略](https://www.openfrp.net/content/)。
:::

## 2. 登录并下载客户端 {#download}

登录 [OpenFrp 管理面板](https://console.openfrp.net/)，按提示完成账号和节点所需的验证。在[下载页](https://console.openfrp.net/download)选择运行 FRPC 的系统。

- **有桌面环境**：选择 [CPL 跨平台启动器](/use/desktop-launcher)，安装或解压后登录同一账号。
- **服务器或终端**：下载 [OpenFrpc 命令行客户端](/use/frpc)，按系统架构解压。首次使用可直接进入交互界面。
- **容器或 NAS**：请先看 [Docker 网络与部署](/use/configuration/docker)，确认容器内能访问目标服务。

## 3. 填写隧道信息 {#create}

进入管理面板的「创建隧道」，选择一台账号可用、支持 TCP 且允许该用途的节点。按下表填写并提交。

| 面板字段 | 本例填写 | 如何确定 |
| --- | --- | --- |
| 隧道名称 | `web-demo` | 起一个自己能辨认的名字 |
| 隧道类型 | `TCP` | 直接转发本例的 HTTP 流量，其他用途见[协议选择](/use/tunnel) |
| 本地地址 | `127.0.0.1` | 仅限 FRPC 与网页在同一个网络环境中，不含 `http://` |
| 本地端口 | `8088` | 第一步浏览器使用的端口 |
| 远程端口 | 选择随机或可用端口 | 由节点对外提供，提交后记下实际数值 |
| 高级配置 | 保持默认 | 本例不启用自动 TLS 或 Proxy Protocol |

![创建 TCP 隧道时，本地地址和本地端口分别填写](./configuration/image/of5.png)

图中地址和端口仅示范字段位置。界面随版本变化，以当前面板为准。

## 4. 启动并找到外部地址 {#start}

1. 在「隧道管理」找到 `web-demo`，确认已启用。创建记录后，还需要在本地启动它。
2. 在启动器中刷新隧道列表，打开这条隧道。命令行用户可在交互界面选择它，或按 [FRPC 参数说明](/use/frpc#flags)用隧道 ID 启动。两种方式选一种即可。
3. 在面板中确认隧道在线，打开「详情」或查看启动日志，记下 **节点地址和远程端口**。日志中出现 `proxy is available now` 等成功提示，表示已连到节点，下一步要确认网页也能访问。

![从隧道管理的操作菜单打开详情](./configuration/image/of6.png)

## 5. 用另一张网络验证 {#check}

假设详情显示节点地址 `node.example.com`，远程端口 `37658`。在手机上关闭 Wi-Fi，使用移动网络访问 `http://node.example.com:37658/`。请替换成你的实际地址和端口，保留开头的 `http://`。

- **看到 OpenFrp OK**：整条链路已连通。只把这个外部网址发给需要访问的人。
- **隧道离线**：检查启动器日志、[节点状态](https://frptz.com/status/of)和账号权限。
- **在线但打不开**：确认本地测试页仍能访问，核对浏览器是否自动升级到 HTTPS，再按[分步排障](/problems/diagnose)检查。
- **打开了别的页面**：先停用隧道，检查本地端口对应的进程和远程端口。

## 6. 结束测试 {#stop}

关闭启动器里的这条隧道，或在运行前台 FRPC 的终端按 `Ctrl+C`。回到运行 Python 的终端也按 `Ctrl+C`。确认隧道离线，并用手机重新请求确认入口不再返回测试页。不再需要时，删除这条测试隧道和刚创建的临时目录。

准备长期使用？接下来可了解[隧道管理与迁移](/use/manage)、[HTTPS 与证书](/use/configuration/advanced)、[开机启动](/use/boot-on-startup)，并完成[公开前的安全检查](/use/security)。
