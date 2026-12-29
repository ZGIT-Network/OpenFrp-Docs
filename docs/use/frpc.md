---
description: 在 Windows、Linux 和 macOS 下载并启动 OpenFrpc，核对命令行参数、交互模式及配置文件。
---

# FRPC 命令行客户端

本文介绍 OpenFrp 提供的命令行客户端 OpenFrpc 的使用方法。若您使用的是其他发行版的 FRP 客户端，请注意各版本所支持的参数可能有所不同。

如需使用图形界面，请参阅 [CPL 跨平台启动器使用教程](/use/desktop-launcher)。临时开放本地 Web 项目或调试 Webhook，请参阅 [FRPC 本地开发联调](/use/frpc-local-debug)。

## 选择安装包

前往[软件下载](https://console.openfrp.net/download)，选择您的操作系统，在「Frpc」一栏中下载与系统架构对应的压缩包。若在 WSL 或容器中运行，请以 WSL 或容器内的系统及架构为准。

Linux 及 macOS 用户可执行 `uname -m` 查看架构。例如，若输出为 `x86_64`，则应下载文件名中带有 `amd64` 的版本。

| 运行环境 | 架构 | 常见文件名 |
| --- | --- | --- |
| Windows | x64 / ARM64 / x86 | `frpc_windows_amd64.zip`、`frpc_windows_arm64.zip`、`frpc_windows_386.zip` |
| Linux | x86_64 / aarch64 | `frpc_linux_amd64.tar.gz`、`frpc_linux_arm64.tar.gz` |
| macOS | Apple 芯片 / Intel | `frpc_darwin_arm64.tar.gz`、`frpc_darwin_amd64.tar.gz` |

下载页还列有其他平台。架构不匹配常见提示为 `Exec format error`。以下命令都在安装包或解压文件所在目录执行，请按实际文件名替换。

## Windows

将 ZIP 解压到单独的文件夹，在该文件夹打开 PowerShell。以 x64 为例，第一行显示版本，第二行启动交互界面。

```powershell
.\frpc_windows_amd64.exe --version
.\frpc_windows_amd64.exe
```

## Linux

以 x86_64 为例，选择 Linux → Frpc AMD64，点击「下载」。自动化下载示例见[读取官方发行元数据](/use/frpc-local-debug#_2-下载并解包-openfrpc)。

![下载页选中 Linux 的 Frpc AMD64 后，右上角显示下载按钮](./image/download-linux.png)

```sh
tar -xzf frpc_linux_amd64.tar.gz
chmod u+x ./frpc_linux_amd64
./frpc_linux_amd64 --version
./frpc_linux_amd64
```

## macOS {#mac-os}

下面以 Apple 芯片为例。Intel 机型把文件名中的 `arm64` 换为 `amd64`。如果浏览器已自动解包，从第二行开始。

```sh
tar -xzf frpc_darwin_arm64.tar.gz
chmod u+x ./frpc_darwin_arm64
./frpc_darwin_arm64 --version
./frpc_darwin_arm64
```

## 交互启动与参数 {#flags}

### 使用交互界面启动

按上文所示直接运行可执行文件，无需附加参数。在 `OpenFRP TerminalUI Login` 界面中输入您的用户密钥（UserToken），随后选择需要启动的隧道即可。

> 若运行后直接读取了配置文件，请检查当前目录下是否存在 `frpc.ini`。您可以保留原配置文件，将可执行文件单独复制到其他空目录中运行。

### 指定隧道 ID 启动

如需通过命令行直接启动隧道，或配置[开机自启动](/use/boot-on-startup)，可以使用以下参数。

- `-u` 后填写您的用户密钥。
- `-p` 后填写[隧道 ID](/use/manage#details)。若需启动多条隧道，多个 ID 之间使用英文逗号分隔。

假设您已在本机设置好环境变量 `OPENFRP_TOKEN`。下方 Linux 示例将同时启动 ID 为 `12345`、`67890` 的两条隧道，Windows 示例仅启动 ID 为 `12345` 的隧道。请替换为您自己的隧道 ID，并先退出已启动相同隧道的客户端。

```sh
# Linux，以 Bash 为例
./frpc_linux_amd64 -u "${OPENFRP_TOKEN:?请先在本机设置用户密钥}" -p 12345,67890
```

```powershell
# Windows PowerShell
if (!$env:OPENFRP_TOKEN) { throw '请先在本机设置用户密钥' }
.\frpc_windows_amd64.exe -u $env:OPENFRP_TOKEN -p 12345
```

::: warning 保护用户密钥
即使通过环境变量传入密钥，其他有权限的用户仍可能在进程列表、日志或容器管理界面中看到启动参数。多人共用的设备建议使用仅允许运行用户读取的配置文件。请勿将完整启动命令或配置文件发送给他人。
:::

### 常用参数

| 参数 | 用途 |
| --- | --- |
| `--version`、`-v` | 输出发行版本，反馈问题时附上 |
| `--help`、`-h` | 查看当前版本的命令和选项 |
| `--user`、`-u` | 指定 OpenFrp 用户密钥，不能用登录密码或 API 授权头代替 |
| `--remote-proxy`、`-p` | 选择要启动的隧道 ID |
| `--config` | 指定本地配置文件路径 |
| `--debug` | 输出调试日志，反馈前请移除密钥等敏感信息 |
| `--disable-log-color` | 关闭控制台日志颜色，便于查看文本 |

## 本地配置文件 {#config}

如果使用面板提供的完整配置，请按原格式保存到只有运行用户可读的文件。下面以 TOML 为例。先执行语法检查，成功后再启动。

```sh
chmod 600 ./frpc.toml
./frpc_linux_amd64 verify --config ./frpc.toml
./frpc_linux_amd64 --config ./frpc.toml
```

在 Linux AMD64 发行版 `OF_0.72.1_e260f95c_261204` 上，`verify --config` 读取指定文件并在通过时显示 `syntax is ok`。该版本帮助中 `-c` 对应 `--nc`，使用 `verify -c` 仍可能读取默认的 `./frpc.ini`。不同发行版请先核对 `--help`。

`syntax is ok` 仅表示配置文件语法正确。运行最后一条命令启动 FRPC 后，请在管理面板查看隧道是否在线，并[从外网访问一次](/use/#check)。如需停止，在当前窗口按 `Ctrl+C` 即可。

使用本地配置文件时，若您在管理面板中修改了隧道，请一并修改本地配置文件，随后重新启动 FRPC。

## Docker 容器

详见 [Docker 部署与容器网络](/use/configuration/docker)，包括启动、日志、更新、重启策略与容器内的本地地址。长期运行可参考[开机启动](/use/boot-on-startup)。

## FRPC 的 HTTPS 功能

使用本地 HTTP 服务提供 HTTPS、选择证书和强制跳转，请看 [自动 TLS 与证书](/use/configuration/advanced)。维护旧版 INI 时参见[旧版 HTTPS 参数](/use/other/frpc-old)。
