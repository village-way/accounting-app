<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'

const props = defineProps({
  data: Array
})

const canvasRef = ref(null)

const maxAmount = ref(0)

const formatMoney = (amount) => {
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

const drawChart = () => {
  if (!canvasRef.value || !props.data.length) return

  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  const dpr = window.devicePixelRatio || 1

  canvas.width = canvas.offsetWidth * dpr
  canvas.height = canvas.offsetHeight * dpr
  ctx.scale(dpr, dpr)

  const width = canvas.offsetWidth
  const height = canvas.offsetHeight
  const padding = { top: 20, right: 10, bottom: 30, left: 10 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  maxAmount.value = Math.max(...props.data.map(d => d.amount), 100)

  ctx.clearRect(0, 0, width, height)

  const barWidth = chartWidth / props.data.length - 8
  const gap = 8

  props.data.forEach((item, index) => {
    const barHeight = (item.amount / maxAmount.value) * chartHeight
    const x = padding.left + index * (barWidth + gap) + gap / 2
    const y = padding.top + chartHeight - barHeight

    const gradient = ctx.createLinearGradient(x, y + barHeight, x, y)
    gradient.addColorStop(0, '#6366F1')
    gradient.addColorStop(1, '#8B5CF6')

    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.roundRect(x, y, barWidth, barHeight, [6, 6, 0, 0])
    ctx.fill()

    ctx.fillStyle = '#64748B'
    ctx.font = `10px Inter`
    ctx.textAlign = 'center'
    ctx.fillText(item.day + '日', x + barWidth / 2, height - 8)
  })
}

onMounted(() => {
  nextTick(() => {
    drawChart()
  })
})

watch(() => props.data, () => {
  nextTick(() => {
    drawChart()
  })
}, { deep: true })
</script>

<template>
  <div>
    <canvas ref="canvasRef" class="w-full h-36"></canvas>
    <div class="flex justify-between mt-2 px-2 text-xs text-text-muted">
      <span>近7天</span>
      <span>日均 ¥{{ formatMoney(data.reduce((sum, d) => sum + d.amount, 0) / 7) }}</span>
    </div>
  </div>
</template>