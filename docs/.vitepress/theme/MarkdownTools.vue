<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'

const { page } = useData()
const href = computed(() => withBase('/' + page.value.relativePath))
const label = ref('复制 Markdown')
const busy = ref(false)
const built = import.meta.env.PROD
watch(href, () => { label.value = '复制 Markdown' })

async function copy() {
  const current = href.value
  busy.value = true
  try {
    const response = await fetch(current)
    if (!response.ok) throw new Error('Markdown unavailable')
    const text = await response.text()
    if (href.value !== current) return
    if (!text.startsWith('# ')) throw new Error('Invalid Markdown')
    await navigator.clipboard.writeText(text)
    label.value = '已复制'
  } catch {
    label.value = '请打开原文手动复制'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div v-if="built" class="markdown-tools">
    <button type="button" :disabled="busy" @click="copy" aria-live="polite">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>
      </svg>{{ label }}
    </button>
    <a :href="href" type="text/markdown" target="_blank" rel="noopener" aria-label="查看 Markdown 原文">查看原文 ↗</a>
  </div>
</template>

<style scoped>
.markdown-tools, button { display: flex; align-items: center; gap: 7px }
.markdown-tools { gap: 16px; margin-bottom: 19px; font-size: 13px; color: var(--vp-c-text-2) }
button { background: var(--vp-c-bg-soft); border: 1px solid var(--vp-c-divider); padding: 4px 10px; border-radius: 7px }
button:hover, a:hover { color: var(--vp-c-brand-1) }
</style>
