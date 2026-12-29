---
description: 以本地 HTTP 网站为例，介绍创建 HTTP 隧道、绑定域名、设置解析及查看 Frpc 启动日志的方法。
---

# 创建第一条隧道

::: tip 适用场景
您需要将本地网站提供给外网访问，且有一个可以自行设置解析的域名。本文以 HTTP 隧道为例，如需使用 HTTPS，请参阅[自动 TLS 与证书](/use/configuration/advanced)。

若您需要映射游戏服务端，请直接参阅 [Minecraft](/use/configuration/minecraft) 或 [泰拉瑞亚](/use/configuration/terraria) 教程，无需按本文搭建网站。
:::

::: warning 使用中国大陆节点建站请注意
中国大陆节点会屏蔽通过 TCP 隧道传输的明文 HTTP 流量。请创建 **HTTP 或 HTTPS 隧道**，如需使用 TCP 隧道提供网站服务，请先[配置 TLS](/use/configuration/advanced#tcp-tls)，通过 HTTPS 访问。

请按节点要求完成实名认证及域名备案。无论使用何种节点、隧道及加密方式，穿透内容均须符合我们的[内容策略](https://www.openfrp.net/content/)。
:::

## 1. 查看本地地址及端口 {#local}

首先，在准备运行 FRPC 的电脑上，使用浏览器访问您的网站，查看地址栏。

假设访问时的网址为 `http://127.0.0.1:8088/`，则创建隧道时，**本地地址**填写 `127.0.0.1`，**本地端口**填写 `8088`。

其中，`127.0.0.1` 代表本机。在其他电脑上访问该地址，连接到的是那台电脑本身。外网访问时，请使用下文中绑定的域名。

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

在管理面板中点击「创建隧道」，选择允许建站且支持 HTTP 的节点。若您使用中国大陆节点，请按面板提示添加已备案的域名。

假设您的网站在本机的访问地址为 `http://127.0.0.1:8088/`，希望在外网通过 `http://app.example.com/` 访问，则按下表填写。

| 配置项 | 填写内容 | 说明 |
| --- | --- | --- |
| 隧道名称 | `web-demo` | 可自行命名 |
| 隧道类型 | `HTTP` | 本例中的本地网站使用 HTTP |
| 本地地址 | `127.0.0.1` | 网站与 FRPC 在同一台电脑上运行 |
| 本地端口 | `8088` | 即访问本地网站时使用的端口 |
| 绑定域名 | `app.example.com` | 请替换为您自己的域名，无需填写协议、端口或路径 |

![管理面板中的本地地址、本地端口及绑定域名](./configuration/image/of8.png)

上图以本地端口 `80` 为例。若您使用的是第一步中的测试页面，请填写 `8088`。

填写完成后提交。您也可以[直接在 CPL 中创建隧道](/use/desktop-launcher#create)，无需重复创建。

### 设置域名解析 {#dns}

在「隧道管理」中找到 `web-demo`，点击右侧的「操作」，选择「详情」，查看 CNAME 地址。

![从隧道管理的操作菜单打开详情](./configuration/image/of6.png)

以 `app.example.com` 为例，请登录域名解析服务商控制台，在 `example.com` 下添加一条 `CNAME` 记录，主机记录填写 `app`，记录值填写**隧道详情中提供的 CNAME 地址**。

> 绑定域名是您准备访问的网址中的域名，CNAME 记录值则由节点提供。详细填写方法请参阅[设置域名解析](/use/configuration/others#设置解析)。

## 4. 启动隧道 {#start}

打开启动器，点击左侧「隧道管理」，找到刚才创建的 `web-demo`，点击右下角的开关启动隧道。[点此查看启动器截图](/use/desktop-launcher#start)。

命令行用户可直接在交互界面中选择该隧道，或[指定隧道 ID 启动](/use/frpc#flags)。同一条隧道请勿重复启动。

若一切正常，您可以在日志中看到以下提示。

```text
[http] 隧道 [web-demo] 启动成功, 请使用 [http://app.example.com] 来连接服务.
```

若日志中只出现了 `登入成功`，请继续查看下方是否有该隧道的启动结果。相关说明请参阅 [Frpc 运行日志](/use/frpc#logs)。

## 5. 从外网访问网站 {#check}

待解析生效后，关闭手机的 Wi-Fi，使用移动网络访问 `http://app.example.com/`。请换成您绑定的域名，无需在域名后添加本地端口 `8088`。

如页面同样显示 `OpenFrp OK`，则表示外网已可以访问您的网站。访问者无需安装启动器。

| 提示或现象 | 处理方法 |
| --- | --- |
| `无法连接到节点` | 请查看[节点状态及连接错误](/problems/#登录节点失败-请检查网络连接) |
| `未解析到节点域名` | 请检查[域名解析](/problems/web#dns)是否正确并已生效 |
| `无法连接到本地服务` | 请确认运行 Python 的窗口未关闭，再次访问[本地测试页面](#local) |
| 隧道在线，访问网站时仍提示错误 | 请检查访问时使用的协议及域名，参阅[网站访问常见问题](/problems/web) |

## 6. 停止隧道 {#stop}

在启动器的「隧道管理」中关闭对应隧道的开关即可。使用命令行在前台运行 FRPC 时，按 `Ctrl+C` 即可退出。仅关闭管理面板所在的网页不会停止隧道。

如您使用了本文提供的测试页面，请在运行 Python 的窗口中同样按下 `Ctrl+C`。待隧道离线后，再次从外网访问，确认已无法打开测试页面，请移除本次添加的域名解析，再删除测试隧道及临时目录。

如需长期使用，请参阅[开机自启动](/use/boot-on-startup)及[使用时的注意事项](/use/security)。
