<template>
  <div class="home">
    <!-- 头部标题 -->
    <header class="header">
      <h1>商城管理系统 - 数据统计</h1>
      <p>实时监控系统核心指标</p>
    </header>

    <!-- 图表区域 -->
    <div class="charts-container">
      <!-- 横向条形图 -->
      <div class="chart-item">
        <h3>核心数据概览</h3>
        <div ref="barChartRef" class="chart"></div>
      </div>

      <!-- 折线图 -->
      <div class="chart-item">
        <h3>订单趋势（近7天）</h3>
        <div ref="lineChartRef" class="chart"></div>
      </div>

      <!-- 饼图 -->
      <div class="chart-item">
        <h3>用户角色分布</h3>
        <div ref="pieChartRef" class="chart"></div>
      </div>
    </div>

    <!-- 功能模块入口 -->
    <div class="modules-section">
      <h2>功能模块</h2>
      <div class="module-grid">
        <div class="module-item" @click="handleAdminLogin">
          <div class="module-icon">🔐</div>
          <div class="module-title">认证模块</div>
          <div class="module-desc">用户/角色管理</div>
        </div>

        <div class="module-item" @click="navigateTo('/product/products')">
          <div class="module-icon">🛍️</div>
          <div class="module-title">商品模块</div>
          <div class="module-desc">商品与分类</div>
        </div>

        <div class="module-item" @click="navigateTo('/order/orders')">
          <div class="module-icon">📋</div>
          <div class="module-title">订单模块</div>
          <div class="module-desc">订单与详情</div>
        </div>

        <div class="module-item" @click="navigateTo('/cart')">
          <div class="module-icon">🛒</div>
          <div class="module-title">购物车模块</div>
          <div class="module-desc">购物车管理</div>
        </div>

        <div class="module-item" @click="navigateTo('/secondkill/session')">
          <div class="module-icon">⏰</div>
          <div class="module-title">秒杀模块</div>
          <div class="module-desc">秒杀活动管理</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { getToken } from '@/shared/utils/cache'
import * as echarts from 'echarts'
import { onMounted, ref, watch } from 'vue'

const router = useRouter()

// 模拟统计数据
const userCount = 1247
const productCount = 892
const orderCount = 2345
const secondkillCount = 15

// 模拟订单趋势数据（近7天）
const orderTrend = [
  { day: '周一', value: 120 },
  { day: '周二', value: 150 },
  { day: '周三', value: 130 },
  { day: '周四', value: 180 },
  { day: '周五', value: 200 },
  { day: '周六', value: 250 },
  { day: '周日', value: 300 }
]

// 模拟用户角色分布
const roleDistribution = [
  { name: '普通用户', value: 850 },
  { name: 'VIP用户', value: 300 },
  { name: '管理员', value: 47 }
]

// 初始化图表
const barChartRef = ref<HTMLDivElement | null>(null)
const lineChartRef = ref<HTMLDivElement | null>(null)
const pieChartRef = ref<HTMLDivElement | null>(null)

let barInstance: any = null
let lineInstance: any = null
let pieInstance: any = null

onMounted(() => {
  initBarChart()
  initLineChart()
  initPieChart()
})

watch(
  () => [userCount, productCount, orderCount, secondkillCount],
  () => {
    if (barInstance) barInstance.setOption(getBarOptions())
  }
)

watch(
  () => orderTrend,
  () => {
    if (lineInstance) lineInstance.setOption(getLineOptions())
  }
)

watch(
  () => roleDistribution,
  () => {
    if (pieInstance) pieInstance.setOption(getPieOptions())
  }
)

function initBarChart() {
  if (!barChartRef.value) return
  barInstance = echarts.init(barChartRef.value)
  barInstance.setOption(getBarOptions())
}

function initLineChart() {
  if (!lineChartRef.value) return
  lineInstance = echarts.init(lineChartRef.value)
  lineInstance.setOption(getLineOptions())
}

function initPieChart() {
  if (!pieChartRef.value) return
  pieInstance = echarts.init(pieChartRef.value)
  pieInstance.setOption(getPieOptions())
}

function getBarOptions() {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '10%',
      right: '10%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}'
      },
      splitLine: {
        show: false
      }
    },
    yAxis: {
      type: 'category',
      data: ['用户总数', '商品总数', '订单总数', '秒杀活动'],
      axisLabel: {
        color: '#333'
      }
    },
    series: [
      {
        name: '数量',
        type: 'bar',
        barWidth: '30%',
        data: [userCount, productCount, orderCount, secondkillCount],
        itemStyle: {
          color: '#667eea'
        },
        emphasis: {
          itemStyle: {
            color: '#764ba2'
          }
        }
      }
    ]
  }
}

function getLineOptions() {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '10%',
      right: '10%',
      bottom: '15%'
    },
    xAxis: {
      type: 'category',
      data: orderTrend.map(item => item.day),
      axisLabel: {
        color: '#333'
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        data: orderTrend.map(item => item.value),
        lineStyle: {
          color: '#667eea'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#b3d8ff' }
          ])
        }
      }
    ]
  }
}

function getPieOptions() {
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      top: '5%',
      left: 'center',
      data: roleDistribution.map(item => item.name)
    },
    series: [
      {
        name: '用户角色',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '14',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: roleDistribution
      }
    ]
  }
}

// 跳转到对应模块
const navigateTo = (path: string) => {
    router.push(`/manager${path}`)
}

// 管理员登录处理
const handleAdminLogin = () => {
  router.push('/manager/authentication/users')
}
</script>

<style scoped>
.home {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  background-color: #f9fafa;
  min-height: 100vh;
}

.header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.header h1 {
  color: #131921;
  font-size: 2.2rem;
  margin: 0;
}

.header p {
  color: #666;
  font-size: 1.1rem;
}

.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.chart-item {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.chart-item h3 {
  color: #131921;
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.chart {
  width: 100%;
  height: 250px;
}

.modules-section {
  margin-top: 2rem;
}

.modules-section h2 {
  color: #131921;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}

.module-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.2rem;
}

.module-item {
  background: white;
  border: 1px solid #eaeaea;
  border-radius: 10px;
  padding: 1.2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.module-item:hover {
  transform: scale(1.02);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
  background: #f8f9fa;
}

.module-icon {
  font-size: 2rem;
  margin-bottom: 0.8rem;
}

.module-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #131921;
  margin: 0;
}

.module-desc {
  font-size: 0.9rem;
  color: #666;
  margin-top: 0.3rem;
}

@media (max-width: 768px) {
  .home {
    padding: 1rem;
  }

  .header h1 {
    font-size: 1.8rem;
  }

  .charts-container {
    grid-template-columns: 1fr;
  }

  .chart {
    height: 200px;
  }
}
</style>
