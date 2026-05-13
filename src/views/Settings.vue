<script setup>
import BottomNav from '../components/BottomNav.vue'

const settings = [
  { id: 'categories', name: '分类管理', desc: '管理支出和收入分类', icon: 'grid' },
  { id: 'budget', name: '预算设置', desc: '设置每月预算提醒', icon: 'target' },
  { id: 'export', name: '数据导出', desc: '导出为JSON文件', icon: 'download' },
  { id: 'theme', name: '主题切换', desc: '切换应用主题', icon: 'moon' },
]

const handleClick = (id) => {
  console.log('Settings item clicked:', id)
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-background via-white to-primary/5 pb-20">
    <header class="px-5 pt-12 pb-6">
      <h1 class="text-2xl font-semibold text-text-primary">设置</h1>
      <p class="text-text-muted text-sm mt-1">管理你的应用偏好</p>
    </header>

    <section class="px-5">
      <div class="bg-surface rounded-2xl shadow-card overflow-hidden">
        <div
          v-for="(item, index) in settings"
          :key="item.id"
          @click="handleClick(item.id)"
          class="flex items-center gap-4 p-4 transition-all duration-200 active:bg-gray-50"
          :class="index < settings.length - 1 ? 'border-b border-border' : ''"
        >
          <div class="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <svg class="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </div>
          <div class="flex-1">
            <p class="font-medium text-text-primary">{{ item.name }}</p>
            <p class="text-sm text-text-muted">{{ item.desc }}</p>
          </div>
          <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </div>
      </div>

      <div class="mt-8 text-center">
        <p class="text-sm text-text-muted">记账本 v1.0.0</p>
        <p class="text-xs text-text-muted/60 mt-1">Made with Vue3 + Tailwind CSS</p>
      </div>
    </section>

    <BottomNav current="/settings"/>
  </div>
</template>