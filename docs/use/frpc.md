---
description: 在 Windows、Linux 和 macOS 下载并启动 OpenFrpc，核对命令行参数、交互模式及配置文件。
---

# FRPC 命令行客户端

OpenFrpc 是 OpenFrp 发行的 FRP 客户端。它支持终端交互和按隧道 ID 启动。上游 FRP 的参数可能不同。图形界面请看[桌面启动器](/use/desktop-launcher)，临时分享 Web 项目请看[本地开发联调](/use/frpc-local-debug)。

## 选择安装包

在[官方下载页](https://console.openfrp.net/download)选择系统和 **Frpc** 项。WSL 或容器中运行时，按实际运行环境选包。Linux 和 macOS 可以使用 `uname -m` 查看架构。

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

**第一次运行**时，在空白工作目录中只放解压后的程序，不带参数启动。在 `OpenFRP TerminalUI Login` 中按提示输入自己的用户密钥（UserToken），再选择已创建的隧道。如果直接读取了配置文件，请检查当前目录是否存在 `frpc.ini`，保留原文件并换一个目录测试。交互界面需要可用的终端，后台服务请使用非交互方式。

**按 ID 运行**时，先退出同一隧道的交互实例。`-u` 接收用户密钥，`-p` 接收面板「隧道管理」中的 ID。多个 ID 用英文逗号分隔，例如 `12345,67890`，只启动一条时写 `12345`。下例假设已在本机安全设置变量 `OPENFRP_TOKEN`，请替换示例 ID。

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
命令行参数可能被本机进程列表、日志或容器管理界面记录，即使用变量传入也有这个风险。共享设备优先使用受限配置文件。不要把密钥、启动命令或完整配置发给他人。
:::

| 参数 | 用途 |
| --- | --- |
| `--version`、`-v` | 输出发行版本，反馈问题时附上 |
| `--help`、`-h` | 查看当前版本的命令和选项 |
| `--user`、`-u` | 指定 OpenFrp 用户密钥，不能用登录密码或 API 授权头代替 |
| `--remote-proxy`、`-p` | 选择要启动的隧道 ID |
| `--config` | 指定本地配置文件路径 |
| `--debug` | 临时输出调试日志，分享前先脱敏 |
| `--disable-log-color` | 关闭控制台日志颜色，便于查看文本 |

## 本地配置文件 {#config}

如果使用面板提供的完整配置，请按原格式保存到只有运行用户可读的文件。下面以 TOML 为例。先执行语法检查，成功后再启动。

```sh
chmod 600 ./frpc.toml
./frpc_linux_amd64 verify --config ./frpc.toml
./frpc_linux_amd64 --config ./frpc.toml
```

在 Linux AMD64 发行版 `OF_0.72.1_e260f95c_261204` 上，`verify --config` 读取指定文件并在通过时显示 `syntax is ok`。该版本帮助中 `-c` 对应 `--nc`，使用 `verify -c` 仍可能读取默认的 `./frpc.ini`。不同发行版请先核对 `--help`。

**语法通过后还需验证连通性。** 确认面板在线，按[外网验证步骤](/use/#check)连接应用。前台模式按 `Ctrl+C` 停止。配置文件模式下，在面板修改隧道后要同步更新本地文件，再重新启动。

## Docker 容器

详见 [Docker 部署与容器网络](/use/configuration/docker)，包括启动、日志、更新、重启策略与容器内的本地地址。长期运行可参考[开机启动](/use/boot-on-startup)。

## FRPC 的 HTTPS 功能

使用本地 HTTP 服务提供 HTTPS、选择证书和强制跳转，请看 [自动 TLS 与证书](/use/configuration/advanced)。维护旧版 INI 时参见[旧版 HTTPS 参数](/use/other/frpc-old)。
