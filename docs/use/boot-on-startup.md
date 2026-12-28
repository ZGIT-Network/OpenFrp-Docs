---
description: 配置 systemd、Docker、Windows WinSW 和 macOS launchd，检查启动结果并安全停用。
---

# FRPC 开机启动

设置开机自启前，先在前台启动并完成一次[外部访问验证](/use/#check)，再退出前台实例。**同一条隧道只由一个启动方式管理。** 以下示例使用当前 OpenFrpc 的 `--config` 参数，假设你已从面板取得兼容的完整本地配置文件 `frpc.toml`。请保留文件原始格式，切勿只改扩展名。

## Linux 下自启动 {#linux下自启动}

以下适用于使用 systemd 的 Linux。首先[解压程序](/use/frpc#linux)，把配置放在同一工作目录，运行 `./frpc_linux_amd64 verify --config ./frpc.toml`。以下以新安装、专用账户 `frpc` 和 x86_64 为例，已有服务请先备份配置，复用合适的账户。

```bash
sudo useradd --system --user-group --shell /usr/sbin/nologin frpc
sudo install -d -o root -g frpc -m 750 /etc/openfrp
sudo install -o root -g frpc -m 750 ./frpc_linux_amd64 /usr/local/bin/openfrpc
sudo install -o root -g frpc -m 640 ./frpc.toml /etc/openfrp/frpc.toml
```

确认系统的 `nologin` 路径。创建 `/etc/systemd/system/openfrp.service`，写入以下内容。若使用相对路径引用证书或日志，请核对工作目录和权限。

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

`active` 表示进程在运行，仍需确认面板在线和外部访问结果。只修改 TOML 时运行 `sudo systemctl restart openfrp`。修改服务文件后，先运行 `sudo systemctl daemon-reload`。停止并取消自动启动用 `sudo systemctl disable --now openfrp`，配置文件会保留。

## Docker 下自启动 {#docker下自启动}

Docker 容器的默认重启策略为 `no`。创建时可指定 `--restart unless-stopped`，已有容器可用以下命令调整。请将 `of` 替换为实际名称。

```sh
docker update --restart unless-stopped of
docker inspect --format '{{.HostConfig.RestartPolicy.Name}}' of
```

若容器此前被手动停止，还需要 `docker start of`。取消自动重启用 `docker update --restart=no of`。完整过程见 [Docker 部署](/use/configuration/docker)。

## Windows 下自启动 {#windows下自启动}

如果使用桌面启动器，优先检查其启动设置，不要另装重复服务。命令行用户可使用 [WinSW](https://github.com/winsw/winsw/releases)。以下以 WinSW 2.x 的独立包装方式为例。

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
