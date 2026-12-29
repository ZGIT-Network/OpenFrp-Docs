---
description: 介绍 CPL、systemd、Docker、WinSW 及 launchd 的开机自启动配置方法。
---

# FRPC 开机自启动

::: tip 使用 CPL 跨平台启动器
请前往「设置 → 启动器设置」，开启「开机自启动」及「开机时恢复上次运行的隧道」。[点此查看图文说明](/use/desktop-launcher#boot)。

若已通过 CPL 配置开机自启动，无需再按下文为同一条隧道添加启动项。
:::

使用命令行客户端时，建议先手动启动 FRPC，确认[外网可以正常访问](/use/#check)后再退出，随后根据您的操作系统选择对应的配置方法。

以下系统服务示例均使用本地配置文件 `frpc.toml`。请保留管理面板提供的配置格式，直接修改文件扩展名无法将 INI 配置转换为 TOML。

## Linux 下自启动 {#linux下自启动}

这里以使用 systemd 的 Linux x86_64 系统为例。首先[下载并解压 FRPC](/use/frpc#linux)，将 `frpc.toml` 放入同一目录，执行 `./frpc_linux_amd64 verify --config ./frpc.toml` 检查配置文件。

下列命令将创建用于运行 FRPC 的系统用户 `frpc`，并安装程序及配置文件。请先确认系统中 `nologin` 的路径。若已有对应用户，请跳过第一条命令。已有配置文件请先备份。

```bash
sudo useradd --system --user-group --shell /usr/sbin/nologin frpc
sudo install -d -o root -g frpc -m 750 /etc/openfrp
sudo install -o root -g frpc -m 750 ./frpc_linux_amd64 /usr/local/bin/openfrpc
sudo install -o root -g frpc -m 640 ./frpc.toml /etc/openfrp/frpc.toml
```

创建 `/etc/systemd/system/openfrp.service`，写入以下内容。若使用相对路径引用证书或日志，请核对工作目录和权限。

```ini
[Unit]
Description=OpenFrp client
Wants=network-online.target
After=network-online.target

[Service]
User=frpc
Group=frpc
WorkingDirectory=/etc/openfrp
ExecStart=/usr/local/bin/openfrpc --config /etc/openfrp/frpc.toml
Restart=on-failure
RestartSec=10
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
```

### 管理自启动服务

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now openfrp
systemctl is-active openfrp
sudo journalctl -u openfrp -n 50 --no-pager
```

若第三条命令返回 `active`，表示系统服务正在运行。请在最后一条命令输出的[运行日志](/use/frpc#logs)中查看对应隧道是否显示「启动成功」。若提示 `AutoTLS 初始化失败`，请检查证书文件是否位于 `WorkingDirectory` 所指定的目录，且用户 `frpc` 有读取权限。

| 操作 | 命令 |
| --- | --- |
| 修改 `frpc.toml` 后重启服务 | `sudo systemctl restart openfrp` |
| 修改 `openfrp.service` 后重新加载 | 先执行 `sudo systemctl daemon-reload`，再重启服务 |
| 停止服务并取消开机自启动 | `sudo systemctl disable --now openfrp`，该命令会保留配置文件 |

## Docker 下自启动 {#docker下自启动}

Docker 容器的默认重启策略为 `no`。创建时可指定 `--restart unless-stopped`，已有容器可用以下命令调整。请将 `of` 替换为实际名称。

```sh
docker update --restart unless-stopped of
docker inspect --format '{{.HostConfig.RestartPolicy.Name}}' of
```

若容器此前被手动停止，还需要 `docker start of`。取消自动重启用 `docker update --restart=no of`。完整过程见 [Docker 部署](/use/configuration/docker)。

## Windows 下自启动 {#windows下自启动}

如需将命令行客户端作为 Windows 服务运行，可使用 [WinSW](https://github.com/winsw/winsw/releases)。以下以 WinSW 2.x 的独立包装方式为例。

1. 新建固定目录，限制为管理员和服务账户可访问。放入解压后的 `frpc_windows_amd64.exe` 和已验证的 `frpc.toml`。
2. 下载适合系统的 WinSW 发行版，重命名为 `openfrp.exe`。在同目录新建 `openfrp.xml`，内容如下。

```xml
<service>
  <id>openfrp_frpc_service</id>
  <name>OpenFrp Client</name>
  <description>OpenFrp client service</description>
  <executable>%BASE%\frpc_windows_amd64.exe</executable>
  <arguments>--config "%BASE%\frpc.toml"</arguments>
  <startmode>Automatic</startmode>
</service>
```

在该目录以管理员身份打开 PowerShell。检查服务的登录账户，仅授予运行所需权限。

```powershell
.\openfrp.exe install
.\openfrp.exe start
.\openfrp.exe status
```

启动失败时检查同目录日志和 Windows 事件查看器。更新配置后用 `.\openfrp.exe restart`。需要卸载时，依次运行 `.\openfrp.exe stop` 和 `.\openfrp.exe uninstall`。

## macOS 下自启动 {#macos下自启动}

下面使用用户级 LaunchAgent，在**用户登录图形桌面后**启动。注销后会停止。把程序和配置放在固定目录，使用绝对路径，将下方 `alice` 和文件名改为自己的用户名与架构。不要在 plist 中使用 `~` 代替用户目录。

创建 `~/Library/LaunchAgents/net.openfrp.client.plist`，目录不存在时先创建。确保程序可执行，配置文件仅本人可读。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0">
<dict>
  <key>Label</key><string>net.openfrp.client</string>
  <key>WorkingDirectory</key><string>/Users/alice/OpenFrp</string>
  <key>ProgramArguments</key>
  <array>
    <string>/Users/alice/OpenFrp/frpc_darwin_arm64</string>
    <string>--config</string>
    <string>/Users/alice/OpenFrp/frpc.toml</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>ThrottleInterval</key><integer>15</integer>
</dict>
</plist>
```

在本人登录的桌面终端中执行，检查首条命令通过后再加载。

```sh
file="$HOME/Library/LaunchAgents/net.openfrp.client.plist"
plutil -lint "$file"
launchctl bootstrap "gui/$(id -u)" "$file"
launchctl print "gui/$(id -u)/net.openfrp.client"
```

停止使用 `launchctl bootout "gui/$(id -u)/net.openfrp.client"`。若要取消下次登录自动启动，将 plist 移出 LaunchAgents 目录。每次修改后先卸载旧任务，再重新加载并验证。
