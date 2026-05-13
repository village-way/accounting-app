import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'accounting-app-records'

const expenseCategories = [
  { id: 'food', name: '餐饮', icon: 'utensils', color: '#FF6B6B' },
  { id: 'transport', name: '交通', icon: 'car', color: '#4ECDC4' },
  { id: 'shopping', name: '购物', icon: 'shopping-bag', color: '#FFE66D' },
  { id: 'entertainment', name: '娱乐', icon: 'gamepad-2', color: '#A855F7' },
  { id: 'medical', name: '医疗', icon: 'pill', color: '#3B82F6' },
  { id: 'education', name: '教育', icon: 'graduation-cap', color: '#F59E0B' },
  { id: 'housing', name: '居住', icon: 'home', color: '#10B981' },
  { id: 'communication', name: '通讯', icon: 'smartphone', color: '#64748B' },
  { id: 'other', name: '其他', icon: 'package', color: '#94A3B8' },
]

const incomeCategories = [
  { id: 'salary', name: '工资', icon: 'wallet', color: '#10B981' },
  { id: 'bonus', name: '奖金', icon: 'gift', color: '#8B5CF6' },
  { id: 'investment', name: '投资', icon: 'trending-up', color: '#3B82F6' },
  { id: 'exchange', name: '兑换', icon: 'repeat', color: '#F59E0B' },
  { id: 'other-income', name: '其他', icon: 'banknote', color: '#64748B' },
]

function loadFromStorage() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveToStorage(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
}

export const useStore = defineStore('app', () => {
  const records = ref(loadFromStorage())
  const theme = ref('light')

  const expenseCategoriesList = computed(() => expenseCategories)
  const incomeCategoriesList = computed(() => incomeCategories)

  const currentMonthRecords = computed(() => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    return records.value.filter(r => {
      const d = new Date(r.date)
      return d.getFullYear() === year && d.getMonth() === month
    })
  })

  const monthlyExpense = computed(() => {
    return currentMonthRecords.value
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0)
  })

  const monthlyIncome = computed(() => {
    return currentMonthRecords.value
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0)
  })

  const recentRecords = computed(() => {
    return [...records.value]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 50)
  })

  const expenseByCategory = computed(() => {
    const map = {}
    currentMonthRecords.value
      .filter(r => r.type === 'expense')
      .forEach(r => {
        if (!map[r.category]) map[r.category] = 0
        map[r.category] += r.amount
      })
    return map
  })

  const incomeByCategory = computed(() => {
    const map = {}
    currentMonthRecords.value
      .filter(r => r.type === 'income')
      .forEach(r => {
        if (!map[r.category]) map[r.category] = 0
        map[r.category] += r.amount
      })
    return map
  })

  const dailyExpense = computed(() => {
    const now = new Date()
    const result = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const dayExpenses = records.value
        .filter(r => r.date === dateStr && r.type === 'expense')
        .reduce((sum, r) => sum + r.amount, 0)
      result.push({
        date: dateStr,
        day: d.getDate(),
        amount: dayExpenses
      })
    }
    return result
  })

  function addRecord(record) {
    const newRecord = {
      ...record,
      id: Date.now().toString(),
      createdAt: Date.now()
    }
    records.value.unshift(newRecord)
    saveToStorage(records.value)
    return newRecord
  }

  function deleteRecord(id) {
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value.splice(index, 1)
      saveToStorage(records.value)
    }
  }

  function getCategoryById(id) {
    return [...expenseCategories, ...incomeCategories].find(c => c.id === id)
  }

  function exportData() {
    return JSON.stringify(records.value, null, 2)
  }

  return {
    records,
    theme,
    expenseCategoriesList,
    incomeCategoriesList,
    currentMonthRecords,
    monthlyExpense,
    monthlyIncome,
    recentRecords,
    expenseByCategory,
    incomeByCategory,
    dailyExpense,
    addRecord,
    deleteRecord,
    getCategoryById,
    exportData,
  }
})