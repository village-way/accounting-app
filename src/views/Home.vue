<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../stores/app'
import BottomNav from '../components/BottomNav.vue'
import AddRecordModal from '../components/AddRecordModal.vue'

const store = useStore()
const showAddModal = ref(false)

const showType = ref('expense')

const currentAmount = computed(() => {
  if (showType.value === 'expense') {
    return store.monthlyExpense
  }
  return store.monthlyIncome
})

const formatMoney = (amount) => {
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const formatTime = (timestamp) => {
  const now = Date.now()
  const diff = now - timestamp
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < minute) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / minute)}分钟前`
  if (diff < day) return `${Math.floor(diff / hour)}小时前`
  if (diff < 2 * day) return '昨天'
  return `${Math.floor(diff / day)}天前`
}

const getCategory = (id) => store.getCategoryById(id)

const handleDelete = (id) => {
  store.deleteRecord(id)
}

const handleAddSuccess = () => {
  showAddModal.value = false
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-background via-white to-primary/5 pb-20">
    <header class="px-5 pt-12 pb-6">
      <div class="flex items-center justify-between mb-8">
        <div>
          <p class="text-text-muted text-sm">本月{{ showType === 'expense' ? '支出' : '收入' }}</p>
          <h1 class="text-4xl font-semibold font-mono mt-1"
              :class="showType === 'expense' ? 'text-expense' : 'text-success'">
            ¥{{ formatMoney(currentAmount) }}
          </h1>
        </div>
        <div class="flex gap-2">
          <button
            @click="showType = 'expense'"
            class="px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
            :class="showType === 'expense' ? 'bg-expense/10 text-expense' : 'bg-gray-100 text-text-muted'"
          >
            支出
          </button>
          <button
            @click="showType = 'income'"
            class="px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
            :class="showType === 'income' ? 'bg-success/10 text-success' : 'bg-gray-100 text-text-muted'"
          >
            收入
          </button>
        </div>
      </div>

      <div class="flex items-center gap-3 text-sm text-text-muted">
        <span>收入 ¥{{ formatMoney(store.monthlyIncome) }}</span>
        <span class="text-border">|</span>
        <span>支出 ¥{{ formatMoney(store.monthlyExpense) }}</span>
      </div>
    </header>

    <section class="px-5 mb-6">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-semibold text-text-primary">最近记录</h2>
        <span class="text-sm text-text-muted">{{ store.currentMonthRecords.length }} 笔</span>
      </div>

      <div v-if="store.recentRecords.length === 0" class="text-center py-16">
        <div class="w-24 h-24 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
          <svg class="w-12 h-12 text-primary/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
          </svg>
        </div>
        <p class="text-text-muted">还没有记账记录</p>
        <p class="text-text-muted text-sm mt-1">点击下方按钮开始记录</p>
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="record in store.recentRecords.slice(0, 20)"
          :key="record.id"
          class="bg-surface rounded-2xl p-4 shadow-card flex items-center gap-4 transition-all duration-200 active:scale-[0.98]"
        >
          <div
            class="w-12 h-12 rounded-xl flex items-center justify-center"
            :style="{ backgroundColor: getCategory(record.category)?.color + '20' }"
          >
            <component
              :is="getCategory(record.category)?.icon"
              class="w-6 h-6"
              :style="{ color: getCategory(record.category)?.color }"
              v-if="getCategory(record.category)"
            />
          </div>

          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="font-medium text-text-primary">
                {{ getCategory(record.category)?.name || '未知' }}
              </span>
              <span v-if="record.note" class="text-sm text-text-muted truncate">
                - {{ record.note }}
              </span>
            </div>
            <p class="text-xs text-text-muted mt-0.5">
              {{ new Date(record.date).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' }) }}
            </p>
          </div>

          <div class="text-right">
            <p
              class="font-mono font-semibold"
              :class="record.type === 'expense' ? 'text-expense' : 'text-success'"
            >
              {{ record.type === 'expense' ? '-' : '+' }}¥{{ formatMoney(record.amount) }}
            </p>
            <p class="text-xs text-text-muted mt-0.5">{{ formatTime(record.createdAt) }}</p>
          </div>
        </div>
      </div>
    </section>

    <button
      @click="showAddModal = true"
      class="fixed bottom-24 left-1/2 -translate-x-1/2 w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full shadow-elevated flex items-center justify-center transition-transform duration-200 active:scale-95 z-40"
    >
      <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
      </svg>
    </button>

    <BottomNav current="/"/>

    <AddRecordModal
      v-if="showAddModal"
      @close="showAddModal = false"
      @success="handleAddSuccess"
    />
  </div>
</template>