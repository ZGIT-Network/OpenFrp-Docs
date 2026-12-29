---
description: 本文以发布本地网站为例，介绍 TCP 隧道的创建方法及外网访问方式。
---

# 创建第一条隧道

::: tip 适用场景
您已经搭建好网站，可以在本机或局域网内访问，现需要通过外网访问该网站。

本篇以 TCP 隧道为例，无需自备域名。如需绑定域名，请参阅[发布网站](/use/configuration/others)。游戏联机请参阅 [Minecraft](/use/configuration/minecraft) 或 [泰拉瑞亚](/use/configuration/terraria) 的相关教程。
:::

## 1. 查看本地地址及端口 {#local}

首先，在准备运行 FRPC 的电脑上，使用浏览器访问您的网站，查看地址栏。

假设访问时的网址为 `http://127.0.0.1:8088/`，则创建隧道时，**本地地址**填写 `127.0.0.1`，**本地端口**填写 `8088`。

其中，`127.0.0.1` 代表本机。在其他电脑上访问该地址，连接到的是那台电脑本身。因此，稍后需要将隧道的**远程地址**提供给访问者。

### 临时搭建测试页面

已有网站的用户可跳过以下步骤，直接[下载启动器](#download)。

如您尚未搭建网站，且已安装 Python 3，可根据操作系统选择以下任意一组命令运行。下列命令会新建一个临时目录，并在该目录下生成 `index.html`。

#### Windows PowerShell

```powershell
$demo = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
Set-Content -Path (Join-Path $demo.FullName 'index.html') -Value 'OpenFrp OK' -Encoding ascii
py -3 -m http.server 8088 --bind 127.0.0.1 --directory $demo.FullName
```

#### Linux 或 macOS

```sh
demo=$(mktemp -d) && printf 'OpenFrp OK\n' > "$demo/index.html" &&
  python3 -m http.server 8088 --bind 127.0.0.1 --directory "$demo"
```

随后使用浏览器访问 `http://127.0.0.1:8088/`，如页面显示 `OpenFrp OK`，则表示本地网站已启动。

> 测试期间请勿关闭上述窗口。若提示端口已被占用，请将命令及下文中的 `8088` 一并修改为其他空闲端口。

::: warning 注意
文件服务器会提供指定目录下的文件供访问者下载。请勿直接在存有个人文件或配置文件的目录下启动文件服务器。

使用前请阅读我们的[服务条款](https://www.openfrp.net/policy/)及[内容策略](https://www.openfrp.net/content/)。本例使用明文 HTTP，涉及账号登录等操作的网站请参阅 [HTTPS 配置](/use/configuration/advanced)。
:::

## 2. 下载启动器 {#download}

登录 [OpenFrp 管理面板](https://console.openfrp.net/)，按页面提示完成验证。前往[软件下载](https://console.openfrp.net/download)，选择您使用的操作系统，下载 **CPL 跨平台启动器**。

打开启动器，按提示[下载 Frpc 并登录](/use/desktop-launcher#frpc)。请使用与管理面板相同的账号。

如您使用的是无图形界面的服务器，可使用 [FRPC 命令行客户端](/use/frpc#flags)。使用 Docker 部署时，请注意[本地地址的填写方式](/use/configuration/docker#address)。

## 3. 创建隧道 {#create}

在管理面板中点击「创建隧道」，查看节点介绍，选择允许建站且支持 TCP 的节点。

这里仍以上文的 `http://127.0.0.1:8088/` 为例。

| 配置项 | 填写内容 | 说明 |
| --- | --- | --- |
| 隧道名称 | `web-demo` | 可自行命名，便于区分不同的隧道 |
| 隧道类型 | `TCP` | 其他类型的区别请参阅[隧道类型与填写示例](/use/tunnel#protocol) |
| 本地地址 | `127.0.0.1` | 网站与 FRPC 在同一台电脑上运行，无需填写 `http://` |
| 本地端口 | `8088` | 即上文中访问网站所使用的端口 |
| 远程端口 | 随机远程端口 | 创建成功后可在隧道详情中查看 |
| 高级配置 | 保持默认 | 本例无需修改 |

![创建 TCP 隧道时填写本地地址和本地端口](./configuration/image/of5.png)

> 图中的本地端口仅供参考，请以您的网站实际使用的端口为准。

填写完成后提交即可。您也可以[在 CPL 中直接创建隧道](/use/desktop-launcher#create)，两种方式任选其一，无需重复创建。

## 4. 启动隧道 {#start}

打开启动器，点击左侧「隧道管理」，找到刚才创建的 `web-demo`，点击右下角的开关启动隧道。[点此查看启动器截图](/use/desktop-launcher#start)。

命令行用户可直接在交互界面中选择该隧道，或[指定隧道 ID 启动](/use/frpc#flags)。同一条隧道请勿重复启动。

若一切正常，您可以在管理面板中看到该隧道已上线。点击对应隧道右侧的「操作」，选择「详情」，如下图所示。

![从隧道管理的操作菜单打开详情](./configuration/image/of6.png)

在详情中查看**节点地址**及**远程端口**。您也可以在启动器日志中找到包含 `proxy is available now` 的一行，查看连接地址。

## 5. 从外网访问网站 {#check}

假设节点地址为 `node.example.com`，远程端口为 `37658`，则网站的外网访问地址为 `http://node.example.com:37658/`。

请将上述地址及端口替换为您在隧道详情中看到的内容。关闭手机的 Wi-Fi，使用移动网络访问该网址。如页面同样显示 `OpenFrp OK`，则说明已可以通过外网访问您的网站。访问者无需安装启动器。

- **隧道离线**，请查看[启动器日志](/use/desktop-launcher#logs)及[节点状态](https://frptz.com/status/of)。
- **隧道在线，但网站无法访问**，请先确认本地网站仍可访问，并检查浏览器是否自动将 `http://` 更改为了 `https://`。其他情况请参阅[连接失败的排查方法](/problems/diagnose)。
- **访问到了其他网站**，请先停止隧道，检查本地端口对应的网站及访问时填写的远程端口。

## 6. 停止隧道 {#stop}

在启动器的「隧道管理」中关闭对应隧道的开关即可。使用命令行在前台运行 FRPC 时，按 `Ctrl+C` 即可退出。仅关闭管理面板所在的网页不会停止隧道。

如您使用了本文提供的测试页面，请在运行 Python 的窗口中同样按下 `Ctrl+C`。待隧道离线后，再次从外网访问，确认已无法打开测试页面，即可删除测试隧道及临时目录。

如需长期使用，请参阅[开机自启动](/use/boot-on-startup)及[使用时的注意事项](/use/security)。
