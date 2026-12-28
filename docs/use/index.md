---
description: 以一个本地网页为例，教你创建并启动一条 TCP 隧道，让朋友也能打开这个网页。
---

# 创建第一条隧道

你使用 FRPC，总会有自己的目的，对吧？

比如，你在自己电脑上搭了个网站，浏览器里输入 `http://127.0.0.1:8088/` 就能打开。于是你把这个网址发给了朋友……

很显然，他打不开。因为他访问的 `127.0.0.1` 是他自己的电脑。

那么，怎么让他也能看到你的网站呢？这里我们用 OpenFrp 建一条 TCP 隧道试试。你不需要准备域名，你的朋友也不用下载启动器。

::: tip 我想和朋友联机
可以直接看 [Minecraft 联机教程](/use/configuration/minecraft) 或 [泰拉瑞亚开服教程](/use/configuration/terraria)，不用跟着我们搭网站。
:::

## 1. 先在自己的电脑上打开网站 {#local}

首先用浏览器在内网访问一下你的网站，然后查看地址栏。

以 `http://127.0.0.1:8088/` 为例，`127.0.0.1` 就是我们一会儿要填的**本地地址**，`8088` 就是**本地端口**。记下这两项，就可以[下载启动器](#download)了。

### 我还没有网站，能试试吗？

当然可以。如果你的电脑上装了 Python 3，打开 PowerShell 或终端，复制下面对应你系统的几行命令运行即可。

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

现在再访问一下 `http://127.0.0.1:8088/`，如果一切正常，页面上会出现 `OpenFrp OK` 几个字。

**这个窗口先别关！** 关了它，你刚刚搭好的网站也就没了。如果提示 `8088` 已经被占用，换个空闲的端口即可，后面记得一起改。

::: warning
上面的命令单独建了一个临时目录，里面只有一个网页。请不要图省事，直接在桌面或项目目录里运行 `python -m http.server`，否则别人可能把里面的文件也下载下来。

使用前请阅读我们的[服务条款](https://www.openfrp.net/policy/)及[内容策略](https://www.openfrp.net/content/)。这里用的是明文 HTTP，有登录、支付等功能的网站请看 [HTTPS 配置](/use/configuration/advanced)。
:::

## 2. 下载启动器 {#download}

登录 [OpenFrp 管理面板](https://console.openfrp.net/)，按页面提示完成验证。随后前往[软件下载](https://console.openfrp.net/download)，选择你的操作系统，下载 **CPL 跨平台启动器**。

打开启动器，登录你刚才在网页上用的账号。具体下载哪一个、在哪里登录，见 [CPL 使用教程](/use/desktop-launcher#frpc)。

如果你在用没有图形界面的 Linux 服务器，我们也给 FRPC 做了个 [TUI（终端交互界面）](/use/frpc#flags)。在 NAS 上用 Docker 的朋友请先看[这里](/use/configuration/docker#address)。

## 3. 创建隧道 {#create}

在管理面板中点击「创建隧道」，看一下各个节点的介绍，选一个你能用、允许建站且支持 TCP 的节点。

| 要填的内容 | 这里怎么填 |
| --- | --- |
| 隧道名称 | 随便起个自己认得的名字，这里叫 `web-demo` |
| 隧道类型 | 选 `TCP`。至于为什么网站也能选 TCP，见[这篇教程](/use/tunnel#protocol) |
| 本地地址 | `127.0.0.1`，前面不用加 `http://` |
| 本地端口 | `8088`，还记得刚才地址栏里那串数字吗？ |
| 远程端口 | 选随机远程端口即可，创建好以后再看分到了哪个端口 |
| 高级配置 | 保持默认即可 |

![创建 TCP 隧道时填写本地地址和本地端口](./configuration/image/of5.png)

> 图里是另一条隧道，别把图上的端口也照抄过去了。

填好后提交。如果你已经打开了 CPL，也可以[直接在启动器里创建](/use/desktop-launcher#create)，两边选一个地方建就行。

## 4. 启动隧道 {#start}

回到启动器，点击左侧「隧道管理」，找到刚才创建的 `web-demo`，打开它右边的开关。[点此查看启动器截图](/use/desktop-launcher#start)。

如果你用的是命令行版，在交互界面选择这条隧道，或[用隧道 ID 启动](/use/frpc#flags)即可。已经用启动器开过的就不用再开一遍了。

稍等片刻，网页面板里应该就能看到这条隧道在线了。点击下图所示的「详情」，记下**节点地址和远程端口**。日志中 `proxy is available now` 那一行也会告诉你连接地址。

![从隧道管理的操作菜单打开详情](./configuration/image/of6.png)

## 5. 朋友该访问哪个网址？ {#check}

假设刚才分到的节点地址是 `node.example.com`，远程端口是 `37658`，那么我们就把 `http://node.example.com:37658/` 发给朋友。

你也可以把手机的 Wi-Fi 关掉，用流量打开这个网址试试看。记得换成自己隧道的地址和远程端口，开头的 `http://` 也别漏了。

如果手机上也出现了 **OpenFrp OK**，恭喜你，第一条隧道就这么开好了！

- [隧道一直显示离线？](/use/manage#state) 看看启动器有没有报错，节点是否[在线](https://frptz.com/status/of)。
- [隧道在线，网页打不开？](/problems/diagnose) 先看看自己电脑上还能不能打开刚才的网页，再看看手机浏览器有没有自动把 `http://` 改成 `https://`。
- 打开的是别的页面？先把隧道关掉，看看 `8088` 端口上跑的是什么，再对照一下远程端口。

## 6. 用完了怎么关？ {#stop}

把启动器里 `web-demo` 的开关关掉。用命令行启动的，回到运行 FRPC 的窗口按 `Ctrl+C`。刚才开了 Python 的朋友，在 Python 那个窗口也按一下 `Ctrl+C`。

等面板显示离线，再用手机刷新一下网页，应该已经打不开了。以后用不到的话，可以删掉这条隧道和刚才新建的临时目录。

对了，关闭管理面板的网页并不会关掉隧道。打算一直开着用的朋友，请看[开机自启](/use/boot-on-startup)和[使用时的注意事项](/use/security)。
