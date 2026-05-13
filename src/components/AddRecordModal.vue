<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from '../stores/app'

const emit = defineEmits(['close', 'success'])
const store = useStore()

const type = ref('expense')
const amount = ref('')
const selectedCategory = ref('')
const note = ref('')
const selectedDate = ref(new Date().toISOString().split('T')[0])
const isSubmitting = ref(false)
const showSuccess = ref(false)
const showDatePicker = ref(false)

const categories = computed(() => {
  return type.value === 'expense' ? store.expenseCategoriesList : store.incomeCategoriesList
})

const displayAmount = computed(() => {
  if (!amount.value) return '0.00'
  const num = parseFloat(amount.value)
  if (isNaN(num)) return '0.00'
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
})

const canSubmit = computed(() => {
  const num = parseFloat(amount.value)
  return num > 0 && selectedCategory.value
})

const handleKey = (key) => {
  if (key === 'backspace') {
    amount.value = amount.value.slice(0, -1)
  } else if (key === 'clear') {
    amount.value = ''
  } else if (key === '.') {
    if (!amount.value.includes('.')) {
      amount.value += amount.value ? '.' : '0.'
    }
  } else {
    if (amount.value.includes('.')) {
      const parts = amount.value.split('.')
      if (parts[1].length < 2) {
        amount.value += key
      }
    } else {
      if (amount.value.length < 10) {
        amount.value += key
      }
    }
  }
}

const handleSubmit = async () => {
  if (!canSubmit.value || isSubmitting.value) return

  isSubmitting.value = true

  store.addRecord({
    type: type.value,
    amount: parseFloat(amount.value),
    category: selectedCategory.value,
    note: note.value,
    date: selectedDate.value
  })

  showSuccess.value = true

  await new Promise(resolve => setTimeout(resolve, 800))

  emit('success')
}

const changeType = (newType) => {
  type.value = newType
  selectedCategory.value = ''
}

const selectCategory = (id) => {
  selectedCategory.value = id
}

const formatDateDisplay = (dateStr) => {
  const d = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (dateStr === today.toISOString().split('T')[0]) return '今天'
  if (dateStr === yesterday.toISOString().split('T')[0]) return '昨天'

  return d.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })
}

const getCategoryIcon = (cat) => {
  const icons = {
    food: '🍜',
    transport: '🚗',
    shopping: '🛍️',
    entertainment: '🎮',
    medical: '💊',
    education: '📚',
    housing: '🏠',
    communication: '📱',
    other: '📦',
    salary: '💰',
    bonus: '🎁',
    investment: '📈',
    exchange: '🔄',
    'other-income': '💵',
  }
  return icons[cat.id] || '📌'
}

onMounted(() => {
  if (categories.value.length > 0) {
    selectedCategory.value = categories.value[0].id
  }
})
</script>

<template>
  <div
    class="fixed inset-0 bg-black/50 z-50 flex items-end justify-center animate-[fadeIn_0.2s_ease-out]"
    @click.self="emit('close')"
  >
    <div class="w-full max-w-[480px] bg-surface rounded-t-3xl animate-[slideUp_0.3s_ease-out]">
      <div class="w-12 h-1 bg-gray-300 rounded-full mx-auto mt-3"></div>

      <div class="p-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-text-primary">记一笔</h2>
          <button @click="emit('close')" class="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div class="flex gap-2 mb-6">
          <button
            @click="changeType('expense')"
            class="flex-1 py-3 rounded-xl text-sm font-medium transition-all duration-200"
            :class="type === 'expense' ? 'bg-expense text-white shadow-lg' : 'bg-gray-100 text-text-muted'"
          >
            支出
          </button>
          <button
            @click="changeType('income')"
            class="flex-1 py-3 rounded-xl text-sm font-medium transition-all duration-200"
            :class="type === 'income' ? 'bg-success text-white shadow-lg' : 'bg-gray-100 text-text-muted'"
          >
            收入
          </button>
        </div>

        <div class="text-center mb-6">
          <p class="text-sm text-text-muted mb-1">{{ type === 'expense' ? '支出金额' : '收入金额' }}</p>
          <p class="text-4xl font-mono font-semibold" :class="type === 'expense' ? 'text-expense' : 'text-success'">
            ¥{{ displayAmount }}
          </p>
        </div>

        <div class="flex gap-2 mb-4 overflow-x-auto pb-2 -mx-5 px-5">
          <button
            v-for="cat in categories"
            :key="cat.id"
            @click="selectCategory(cat.id)"
            class="flex-shrink-0 flex flex-col items-center gap-1 p-3 rounded-xl transition-all duration-200"
            :class="selectedCategory === cat.id ? 'bg-primary/10 ring-2 ring-primary' : 'bg-gray-50'"
          >
            <span class="text-2xl">{{ getCategoryIcon(cat) }}</span>
            <span class="text-xs" :class="selectedCategory === cat.id ? 'text-primary font-medium' : 'text-text-muted'">
              {{ cat.name }}
            </span>
          </button>
        </div>

        <div class="mb-4">
          <button
            @click="showDatePicker = !showDatePicker"
            class="w-full flex items-center justify-between p-4 bg-gray-50 rounded-xl transition-colors hover:bg-gray-100"
          >
            <span class="text-text-primary">日期</span>
            <span class="text-primary font-medium">{{ formatDateDisplay(selectedDate) }}</span>
          </button>

          <div v-if="showDatePicker" class="mt-2 p-4 bg-gray-50 rounded-xl">
            <input
              type="date"
              v-model="selectedDate"
              class="w-full p-2 bg-surface rounded-lg border border-border text-text-primary"
            />
          </div>
        </div>

        <div class="mb-6">
          <input
            v-model="note"
            type="text"
            placeholder="添加备注（选填）"
            maxlength="50"
            class="w-full p-4 bg-gray-50 rounded-xl text-text-primary placeholder-text-muted/50 transition-colors focus:bg-gray-100"
          />
        </div>

        <div class="grid grid-cols-4 gap-2 mb-6">
          <button
            v-for="key in ['7', '8', '9', 'backspace']"
            :key="key"
            @click="handleKey(key)"
            class="h-14 rounded-xl text-lg font-medium transition-all duration-150 active:scale-95"
            :class="key === 'backspace' ? 'bg-gray-100 text-text-muted' : 'bg-gray-50 text-text-primary'"
          >
            <template v-if="key === 'backspace'">
              <svg class="w-6 h-6 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z"/>
              </svg>
            </template>
            <template v-else>{{ key }}</template>
          </button>
          <button
            v-for="key in ['4', '5', '6', 'clear']"
            :key="key"
            @click="handleKey(key)"
            class="h-14 rounded-xl text-lg font-medium transition-all duration-150 active:scale-95"
            :class="key === 'clear' ? 'bg-gray-100 text-text-muted' : 'bg-gray-50 text-text-primary'"
          >
            <template v-if="key === 'clear'">C</template>
            <template v-else>{{ key }}</template>
          </button>
          <button
            v-for="key in ['1', '2', '3', '.']"
            :key="key"
            @click="handleKey(key)"
            class="h-14 rounded-xl text-lg font-medium transition-all duration-150 active:scale-95"
            :class="key === '.' ? 'bg-gray-100 text-text-muted' : 'bg-gray-50 text-text-primary'"
          >
            {{ key }}
          </button>
          <button
            @click="handleKey('0')"
            class="h-14 rounded-xl text-lg font-medium bg-gray-50 text-text-primary transition-all duration-150 active:scale-95"
          >
            0
          </button>
          <button
            @click="handleKey('00')"
            class="h-14 rounded-xl text-lg font-medium bg-gray-50 text-text-primary transition-all duration-150 active:scale-95"
          >
            00
          </button>
          <div></div>
          <button
            @click="handleSubmit"
            :disabled="!canSubmit || isSubmitting"
            class="h-14 rounded-xl text-lg font-medium transition-all duration-200 flex items-center justify-center"
            :class="canSubmit && !isSubmitting ? (type === 'expense' ? 'bg-expense text-white' : 'bg-success text-white') : 'bg-gray-200 text-gray-400'"
          >
            <template v-if="showSuccess">
              <svg class="w-7 h-7 animate-[bounceIn_0.5s_ease-out]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
              </svg>
            </template>
            <template v-else>完成</template>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

@keyframes bounceIn {
  0% { transform: scale(0); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}
</style>