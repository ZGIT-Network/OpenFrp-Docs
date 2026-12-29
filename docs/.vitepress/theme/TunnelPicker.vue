<script setup lang="ts">
import { computed, ref } from 'vue'

const choices = [
  { title: 'HTTP 网站（绑定域名）', protocol: 'HTTP', port: 8088, address: 'http://app.example.com/', path: '/use/' },
  { title: '已有 HTTPS 的网站', protocol: 'HTTPS', port: 443, address: 'https://app.example.com/', path: '/use/configuration/others' },
  { title: 'Minecraft Java 版', protocol: 'TCP', port: 25565, address: 'example.ofalias.com:37658', path: '/use/configuration/minecraft' },
  { title: '基岩版 / Geyser', protocol: 'UDP', port: 19132, address: 'example.ofalias.com（端口 39876）', path: '/use/configuration/minecraft' },
  { title: 'Terraria', protocol: 'TCP', port: 7777, address: 'node.example.com:37658', path: '/use/configuration/terraria' },
  { title: 'SSH', protocol: 'TCP', port: 22, address: 'ssh -p 37658 user@node.example.com', path: '/use/configuration/ssh' },
  { title: 'Windows 远程桌面', protocol: 'TCP', port: 3389, address: 'node.example.com:37658', path: '/use/configuration/rdp' },
  { title: '本地 HTTP，外网 HTTPS', protocol: 'HTTPS', port: 8088, address: 'https://app.example.com/', path: '/use/configuration/advanced', tls: true },
  { title: 'HTTPS 网站（带远程端口）', protocol: 'TCP', port: 443, address: 'https://app.example.com:37658/', path: '/use/configuration/advanced#tcp-tls', tls: true }
]
const selected = ref(0)
const local = ref('127.0.0.1')
const service = computed(() => choices[selected.value])
</script>

<template>
  <section class="picker" aria-label="隧道配置示例">
    <div class="fields">
      <label>需要映射的服务
        <select v-model="selected">
          <option v-for="(option, i) in choices" :key="option.title" :value="i">{{ option.title }}</option>
        </select>
      </label>
      <label>服务与 FRPC 的运行位置
        <select v-model="local">
          <option value="127.0.0.1">同一台设备</option>
          <option value="192.168.1.20">局域网内不同设备</option>
          <option value="">使用 Docker 部署</option>
        </select>
      </label>
    </div>
    <dl aria-live="polite">
      <dt>隧道类型</dt><dd>{{ service.protocol }}</dd>
      <dt>本地地址</dt><dd v-if="local">{{ local }}</dd><dd v-else><a href="/use/configuration/docker#address">查看 Docker 网络配置</a></dd>
      <dt>本地端口</dt><dd>{{ service.port }}</dd>
      <template v-if="service.protocol === 'HTTP' || service.protocol === 'HTTPS'">
        <dt>绑定域名</dt><dd>app.example.com</dd>
      </template>
      <template v-if="service.tls">
        <dt>TLS</dt><dd>{{ service.protocol === 'TCP' ? '本地网站已配置 HTTPS' : '在 Frpc 中配置自动 TLS 及证书' }}</dd>
      </template>
      <dt>外网访问</dt><dd>{{ service.address }}</dd>
    </dl>
    <small>以上地址及端口仅供参考。<a :href="service.path">查看对应教程</a></small>
  </section>
</template>

<style scoped>
.picker { border: 1px solid var(--vp-c-divider); border-radius: 14px; background: var(--vp-c-bg-soft); padding: 20px; margin: 24px 0 }
.fields { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,210px),1fr)); gap: 14px }
label { font-size: 14px; font-weight: 600; min-width: 0 }
select { display: block; appearance: auto; width: 100%; margin-top: 6px; font: inherit; font-weight: 400; color: var(--vp-c-text-1); padding: 10px; background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 7px }
dl { display: grid; grid-template-columns: 76px 1fr; gap: 6px; font-size: 14px; padding: 16px 0; margin: 0 }
dt, small { color: var(--vp-c-text-2) }
dd { margin: 0; font-family: var(--vp-font-family-mono); overflow-wrap: anywhere }
@media (max-width: 480px) {
  .picker { padding: 16px }
  dl { grid-template-columns: 66px 1fr }
  dd { font-size: 13px }
  dt:last-of-type, dd:last-of-type { grid-column: 1 / -1 }
  small a { display: block }
}
</style>
