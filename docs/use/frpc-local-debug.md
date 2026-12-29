---
description: 通过公开接口获取发行包，联调本地 Web 项目、热更新和 Webhook。
---

# FRPC 本地开发联调

本指南适用于用 OpenFrp 发行的 FRPC（OpenFrpc）临时联调本地 Web 项目或 Webhook。流程包括验证本地服务、下载客户端、准备隧道、前台启动、验证外部访问，以及结束联调后停止隧道。

## 1. 验证本地服务

在 **FRPC 将要运行的设备或容器**内，请求目标应用的实际地址。下例假定应用监听 `127.0.0.1:5173`，并提供 `/health`。把端口和路径换成项目实际使用的值。

```sh
curl -i http://127.0.0.1:5173/health
```

在 Windows PowerShell 中使用 `curl.exe`。确认 HTTP 响应和内容来自预期的应用。FRPC 与应用分处不同容器或设备时，填写 FRPC 能访问的地址。容器里的 `127.0.0.1` 指向容器自身。

## 2. 下载并解包 OpenFrpc

手动下载可以在 [OpenFrp 管理面板](https://console.openfrp.net/) 的「软件下载」中按系统和架构选择发行包。自动化可以匿名读取 [软件下载接口](https://api.openfrp.net/commonQuery/get?key=software)。检查 HTTP 响应及 `flag`，以 `data.latest_full` 为版本目录，以 `data.source[].value` 为下载源。下载地址按 `<下载源>/<版本目录>/<文件名>` 拼接。

| FRPC 运行环境 | 常见架构 | 包名 |
| --- | --- | --- |
| Windows | `amd64`、`arm64`、`386` | `frpc_windows_<arch>.zip` |
| Linux | `amd64`、`arm64` | `frpc_linux_<arch>.tar.gz` |
| macOS | Intel `amd64`、Apple Silicon `arm64` | `frpc_darwin_<arch>.tar.gz` |

其他架构请核对 [FRPC 使用教程](/use/frpc) 与实际发行包。在 WSL 和容器里运行 FRPC 时，按它所在环境选择安装包。镜像不可用时可以改用下载接口列出的其他 HTTPS 镜像。复现旧问题时，使用已确认的发行版本。

### Windows PowerShell

以下示例读取发行元数据，将 FRPC 解包到临时目录，并输出可执行文件路径。在同一个 PowerShell 会话里，后文可继续使用 `$frpc`。

```powershell
$ErrorActionPreference = 'Stop'
$metadataUrl = 'https://api.openfrp.net/commonQuery/get?key=software'
$meta = Invoke-RestMethod -Uri $metadataUrl
$version = $meta.data.latest_full
$mirror = [string]($meta.data.source[0].value)
if ($meta.flag -ne $true -or $version -notmatch '^[A-Za-z0-9][A-Za-z0-9._-]*$' -or $mirror -notmatch '^https://') {
    throw 'OpenFrp 下载元数据无效'
}

$arch = switch ([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString()) {
    'X64'   { 'amd64' }
    'Arm64' { 'arm64' }
    'X86'   { '386' }
    default { throw '请在 OpenFrp 下载中心核对该架构的安装包' }
}
$work = Join-Path ([System.IO.Path]::GetTempPath()) ('openfrp-debug-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $work | Out-Null
$file = "frpc_windows_$arch.zip"
$archive = Join-Path $work $file
Invoke-WebRequest -Uri "$($mirror.TrimEnd('/'))/$version/$file" -OutFile $archive -UseBasicParsing
Expand-Archive -LiteralPath $archive -DestinationPath $work
$frpc = Join-Path $work "frpc_windows_$arch.exe"
Get-Item -LiteralPath $frpc | Select-Object -ExpandProperty FullName
```

### Linux 或 macOS

以下示例需要 `curl`、`jq` 和 `tar`。可用独立 Shell 执行下载脚本，之后将最后输出的路径赋给联调会话中的 `frpc` 变量。

```sh
set -eu
case "$(uname -s)" in
  Linux) platform=linux ;;
  Darwin) platform=darwin ;;
  *) echo '请在 OpenFrp 下载中心核对此操作系统' >&2; exit 1 ;;
esac
case "$(uname -m)" in
  x86_64|amd64) arch=amd64 ;;
  aarch64|arm64) arch=arm64 ;;
  *) echo '请在 OpenFrp 下载中心核对此架构' >&2; exit 1 ;;
esac

metadata_url='https://api.openfrp.net/commonQuery/get?key=software'
meta=$(curl -fsSL --proto '=https' --proto-redir '=https' "$metadata_url")
version=$(printf '%s' "$meta" | jq -er 'select(.flag == true) | .data.latest_full | strings | select(test("^[A-Za-z0-9][A-Za-z0-9._-]*$"))')
mirror=$(printf '%s' "$meta" | jq -er '.data.source[0].value | strings | select(startswith("https://"))')
work=$(mktemp -d)
name="frpc_${platform}_${arch}"
file="$name.tar.gz"
curl -fsSL --proto '=https' --proto-redir '=https' "${mirror%/}/$version/$file" -o "$work/$file"
tar -xzf "$work/$file" -C "$work"
frpc="$work/$name"
chmod +x "$frpc"
printf '%s\n' "$frpc"
```

## 3. 准备一条测试隧道

本例中的 `http://127.0.0.1:5173/health` 是本地测试地址。若要将测试地址提供给外网用户，建议创建 HTTPS 隧道，绑定您用于测试的域名，并为本地 HTTP 服务[配置自动 TLS 及证书](/use/configuration/advanced)。本地端口仍填写 `5173`。

中国大陆节点会屏蔽 TCP 隧道中的明文 HTTP 流量，临时预览及 Webhook 同样适用。若需保留 TCP 远程端口，请[配置 TLS](/use/configuration/advanced#tcp-tls)。外网仅需 HTTP 时，请创建 HTTP 隧道并绑定域名。

请记录隧道 ID，按[网站配置指南](/use/configuration/others)设置域名解析，确认开发服务器仅允许所需域名及用户访问。请勿公开调试控制台、配置文件及项目源码。穿透内容须符合[内容策略](https://www.openfrp.net/content/)。

应用代用户新建隧道时，先按 [公开 API 文档](https://github.com/ZGIT-Network/OPENFRP-APIDOC) 发起远程安全登录。把返回的 `authorization_url` 交给用户，用户在官方页面确认授权。应用按文档轮询取得有效的 `Authorization` 后，查询用户可用的节点并调用 `POST /frp/api/newProxy`。创建后调用 `POST /frp/api/getUserProxies`，核对本次隧道并读取 `data.list[].id`。等待授权期间先暂停创建。授权到期或用户拒绝时结束本次操作。已有有效授权的应用可以在用户授予的范围内使用现有会话。

## 4. 以前台模式免配置启动

由用户在受信任的本机环境准备 OpenFrp 用户密钥（`UserToken`）和隧道 ID。启动格式为 `frpc -u USER_TOKEN -p PROXY_ID`，其中 `frpc` 指解包后的实际文件。多个隧道 ID 用逗号隔开，例如 `-p 12345,67890`。短时联调可以只启动这次测试需要的隧道。

Windows PowerShell 示例使用已准备好的 `$userToken` 和 `$proxyId`。

```powershell
& $frpc -u $userToken -p $proxyId
```

Linux 或 macOS 示例使用已准备好的 `user_token` 和 `proxy_id`。

```sh
"$frpc" -u "$user_token" -p "$proxy_id"
```

手动操作时也可以直接运行 OpenFrpc，在终端交互界面输入用户密钥并选择隧道，或使用官方启动器。API 的 `Authorization` 用于应用请求，传给 `-u` 的是 OpenFrp 用户密钥。`-u` 的值会出现在进程参数中。真实密钥通过本机交互或受控运行环境提供，日志和聊天使用脱敏信息。需要文件时请先检查所用版本的 `--help`，参见[配置文件启动](/use/frpc#config)。

## 5. 验证外部访问并结束联调

1. 查看[运行日志](/use/frpc#logs)，确认对应的隧道显示「启动成功」。若使用 HTTPS 隧道，绑定域名为 `app.example.com`，请从外网访问 `https://app.example.com/health`，检查证书、状态码及返回内容。
2. Web 预览需要热更新时，用浏览器开发者工具检查资源加载和 WebSocket 连接。Webhook 联调用服务商的测试事件，核对签名校验及处理结果。HTTP 首页可以打开时，仍需分别验证这些应用功能。
3. 完成后在启动 FRPC 的终端按 `Ctrl+C`。如果本次使用独立容器，停止该容器。复查隧道状态和外部入口，按需在面板停用或移除这次创建的测试隧道。

## 快速排障

| 现象 | 优先检查 |
| --- | --- |
| 本地请求失败 | 应用是否已启动、监听地址和端口是否正确、FRPC 所在网络能否访问应用 |
| `无法连接到节点` 或 `首次连接节点失败` | [节点状态](https://frptz.com/status/of)、本机网络、认证信息和节点限制 |
| `启动失败`，提示 `already exists` 或 `proxy conflict` | 其他设备、启动器或容器是否已运行同一隧道 |
| `无法连接到本地服务` | 从运行 Frpc 的环境访问第一步中的测试地址，核对本地 IP 及端口 |
| 面板在线，但外网无法访问 | 实际外部域名与端口、DNS、HTTPS 证书、应用的 Host 校验及代理设置 |
| 页面正常，热更新或回调失败 | 浏览器的 WebSocket 地址、回调路径、签名校验及应用日志 |

反馈问题时，附上平台、FRPC 版本、隧道协议、失败阶段、时间和最小日志片段。先去除用户密钥、API 授权头、Cookie、证书私钥和用户数据。更多错误信息见 [常见问题](/problems/)。
