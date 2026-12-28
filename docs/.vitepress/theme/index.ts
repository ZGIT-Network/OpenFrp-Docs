import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import TunnelPicker from './TunnelPicker.vue'
import MarkdownTools from './MarkdownTools.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(MarkdownTools) }),
  enhanceApp({ app }) {
    app.component('TunnelPicker', TunnelPicker)
  }
} satisfies Theme
