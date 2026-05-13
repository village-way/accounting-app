<script setup>
import { ref, computed, onMounted, watch } from 'vue'

const props = defineProps({
  data: Array,
  total: Number,
  type: String
})

const canvasRef = ref(null)
const animatedData = ref([])

const formatMoney = (amount) => {
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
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
  const centerX = width / 2
  const centerY = height / 2
  const radius = Math.min(width, height) / 2 - 20
  const innerRadius = radius * 0.6

  ctx.clearRect(0, 0, width, height)

  let startAngle = -Math.PI / 2

  animatedData.value.forEach((item, index) => {
    const sliceAngle = (item.amount / props.total) * 2 * Math.PI

    ctx.beginPath()
    ctx.moveTo(centerX + innerRadius * Math.cos(startAngle), centerY + innerRadius * Math.sin(startAngle))
    ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle)
    ctx.arc(centerX, centerY, innerRadius, startAngle + sliceAngle, startAngle, true)
    ctx.closePath()

    const gradient = ctx.createLinearGradient(
      centerX - radius, centerY - radius,
      centerX + radius, centerY + radius
    )
    gradient.addColorStop(0, item.color)
    gradient.addColorStop(1, adjustColor(item.color, -30))

    ctx.fillStyle = gradient
    ctx.fill()

    startAngle += sliceAngle
  })

  ctx.fillStyle = props.type === 'expense' ? '#EF4444' : '#10B981'
  ctx.font = `600 ${28 * (window.devicePixelRatio || 1)}px Inter`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`¥${formatMoney(props.total)}`, centerX, centerY - 10 * (window.devicePixelRatio || 1))

  ctx.fillStyle = '#64748B'
  ctx.font = `12px Inter`
  ctx.fillText('总计', centerX, centerY + 16 * (window.devicePixelRatio || 1))
}

const adjustColor = (color, amount) => {
  const hex = color.replace('#', '')
  const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount))
  const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount))
  const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount))
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

onMounted(() => {
  setTimeout(() => {
    animatedData.value = [...props.data]
    drawChart()
  }, 100)
})

watch(() => props.data, () => {
  animatedData.value = []
  setTimeout(() => {
    animatedData.value = [...props.data]
    drawChart()
  }, 50)
}, { deep: true })
</script>

<template>
  <div class="relative">
    <canvas ref="canvasRef" class="w-full h-48"></canvas>
  </div>
</template>