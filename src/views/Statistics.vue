<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from '../stores/app'
import BottomNav from '../components/BottomNav.vue'
import PieChart from '../components/PieChart.vue'
import BarChart from '../components/BarChart.vue'

const store = useStore()
const activeTab = ref('expense')

const chartData = computed(() => {
  const data = activeTab.value === 'expense' ? store.expenseByCategory : store.incomeByCategory
  const categories = activeTab.value === 'expense' ? store.expenseCategoriesList : store.incomeCategoriesList

  return Object.entries(data).map(([id, amount]) => {
    const cat = categories.find(c => c.id === id)
    return {
      id,
      name: cat?.name || id,
      amount,
      color: cat?.color || '#94A3B8',
      icon: cat?.icon || 'circle'
    }
  }).sort((a, b) => b.amount - a.amount)
})

const total = computed(() => {
  return chartData.value.reduce((sum, item) => sum + item.amount, 0)
})

const formatMoney = (amount) => {
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const getPercentage = (amount) => {
  if (total.value === 0) return 0
  return ((amount / total.value) * 100).toFixed(1)
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-background via-white to-primary/5 pb-20">
    <header class="px-5 pt-12 pb-6">
      <h1 class="text-2xl font-semibold text-text-primary">统计</h1>
      <p class="text-text-muted text-sm mt-1">查看你的收支情况</p>
    </header>

    <section class="px-5 mb-6">
      <div class="bg-surface rounded-2xl p-5 shadow-card">
        <div class="flex gap-2 mb-6">
          <button
            @click="activeTab = 'expense'"
            class="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
            :class="activeTab === 'expense' ? 'bg-expense/10 text-expense' : 'bg-gray-50 text-text-muted'"
          >
            支出统计
          </button>
          <button
            @click="activeTab = 'income'"
            class="flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
            :class="activeTab === 'income' ? 'bg-success/10 text-success' : 'bg-gray-50 text-text-muted'"
          >
            收入统计
          </button>
        </div>

        <div v-if="chartData.length === 0" class="text-center py-12">
          <p class="text-text-muted">暂无{{ activeTab === 'expense' ? '支出' : '收入' }}数据</p>
        </div>

        <div v-else>
          <PieChart :data="chartData" :total="total" :type="activeTab" />

          <div class="mt-6 space-y-3">
            <div
              v-for="item in chartData"
              :key="item.id"
              class="flex items-center gap-3 p-3 rounded-xl bg-gray-50 transition-all duration-200 active:bg-gray-100"
            >
              <div
                class="w-10 h-10 rounded-lg flex items-center justify-center"
                :style="{ backgroundColor: item.color + '20' }"
              >
                <div class="w-3 h-3 rounded-full" :style="{ backgroundColor: item.color }"></div>
              </div>

              <div class="flex-1">
                <div class="flex items-center justify-between">
                  <span class="font-medium text-text-primary">{{ item.name }}</span>
                  <span class="font-mono font-semibold" :class="activeTab === 'expense' ? 'text-expense' : 'text-success'">
                    ¥{{ formatMoney(item.amount) }}
                  </span>
                </div>
                <div class="mt-1.5 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all duration-500"
                    :style="{ width: getPercentage(item.amount) + '%', backgroundColor: item.color }"
                  ></div>
                </div>
                <p class="text-xs text-text-muted mt-1">{{ getPercentage(item.amount) }}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="px-5">
      <h2 class="text-lg font-semibold text-text-primary mb-4">支出趋势</h2>
      <div class="bg-surface rounded-2xl p-5 shadow-card">
        <BarChart :data="store.dailyExpense" />
      </div>
    </section>

    <BottomNav current="/statistics"/>
  </div>
</template>