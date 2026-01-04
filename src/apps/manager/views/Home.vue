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
        <!-- 每个模块拆分为：模块头部（控制展开/收起） + 子路由列表 -->
        <div
          class="module-item"
          v-for="module in moduleList"
          :key="module.key"
          :class="{ expanded: isExpanded(module.key) }"
        >
          <!-- 模块头部 - 点击切换展开/收起（增加stop阻止冒泡） -->
          <div
            class="module-header"
            @click.stop="toggleModuleExpand(module.key)"
          >
            <div class="module-icon-wrapper">
              <span class="module-icon">{{ module.icon }}</span>
              <div class="module-info">
                <div class="module-title">{{ module.title }}</div>
                <div class="module-desc">{{ module.desc }}</div>
              </div>
            </div>
            <!-- 展开/收起箭头（强制与状态绑定） -->
            <span class="module-arrow">
              {{ isExpanded(module.key) ? '▼' : '▶' }}
            </span>
          </div>

          <!-- 子路由列表 - 仅展开时显示（增加v-show双重保障） -->
          <div
            class="module-sub-routes"
            v-if="isExpanded(module.key)"
            v-show="isExpanded(module.key)"
          >
            <div
              class="sub-route-item"
              v-for="route in module.subRoutes"
              :key="route.path"
              @click.stop="navigateTo(route.path)"
            >
              {{ route.name }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { onMounted, ref, watch, reactive, nextTick } from 'vue'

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


interface ModuleSubRoute {
  name: string
  path: string
}

interface ModuleItem {
  key: string
  icon: string
  title: string
  desc: string
  subRoutes: ModuleSubRoute[]
}

// 2. 模块配置（确保key唯一且无重复）
const moduleList: ModuleItem[] = reactive([
  {
    key: 'auth', // 简化key，避免过长导致匹配问题
    icon: '🔐',
    title: '认证模块',
    desc: '用户/角色管理',
    subRoutes: [
      { name: '用户管理', path: '/manager/authentication/users' },
      { name: '角色管理', path: '/manager/authentication/roles' },
      { name: '权限配置', path: '/manager/authentication/userroles' }
    ]
  },
  {
    key: 'product',
    icon: '🛍️',
    title: '商品模块',
    desc: '商品与分类',
    subRoutes: [
      { name: '商品管理', path: '/manager/product/products' },
      { name: '品牌管理', path: '/manager/product/brands' },
      { name: '商品分类', path: '/manager/product/productcategory' }
    ]
  },
  {
    key: 'order',
    icon: '📋',
    title: '订单模块',
    desc: '订单与详情',
    subRoutes: [
      { name: '订单管理', path: '/manager/order/orders' },
      { name: '订单详情管理', path: '/manager/order/orderItems' }
    ]
  },
  {
    key: 'cart',
    icon: '🛒',
    title: '购物车模块',
    desc: '购物车管理',
    subRoutes: [
      { name: '购物车列表', path: '/manager/cart' }
    ]
  },
  {
    key: 'seckill',
    icon: '⏰',
    title: '秒杀模块',
    desc: '秒杀活动管理',
    subRoutes: [
      { name: '秒杀场次', path: '/manager/secondkill/session' },
      { name: '秒杀商品', path: '/manager/secondkill/sku' }
    ]
  }
])

// 3. 核心：仅存储「当前唯一展开的模块key」（初始为空）
const currentExpandedKey = ref<string>('')

// 4. 加固切换逻辑：强制单一展开（使用nextTick确保DOM更新）
const toggleModuleExpand = async (targetKey: string) => {
  await nextTick() // 等待DOM更新完成
  // 逻辑：点击已展开的 → 收起；点击未展开的 → 仅展开当前，强制清空其他
  currentExpandedKey.value = currentExpandedKey.value === targetKey ? '' : targetKey
}

// 5. 严格判断展开状态（无歧义）
const isExpanded = (moduleKey: string): boolean => {
  return currentExpandedKey.value === moduleKey
}

// 6. 路由跳转（阻止冒泡，避免触发模块收起）
const navigateTo = (path: string) => {
  router.push(path)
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
  /* 确保模块高度一致，避免展开后布局错乱 */
  align-items: start;
}

/* 模块容器 - 强制溢出隐藏，避免子路由穿透 */
.module-item {
  background: white;
  border: 1px solid #eaeaea;
  border-radius: 10px;
  padding: 0;
  text-align: left;
  cursor: default;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden !important; /* 强制隐藏溢出 */
  height: fit-content; /* 高度自适应，仅展开时增高 */
}

/* 模块头部 - 布局重构，避免点击区域混乱 */
.module-header {
  padding: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  border: none;
  background: transparent;
  width: 100%;
  box-sizing: border-box;
}

.module-header:hover {
  background: #f8f9fa;
}

.module-icon-wrapper {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.module-icon {
  font-size: 1.8rem;
  flex-shrink: 0;
}

.module-info {
  flex: 1;
  min-width: 0; /* 防止文字溢出 */
}

.module-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #131921;
  margin: 0;
  line-height: 1.2;
}

.module-desc {
  font-size: 0.9rem;
  color: #666;
  margin-top: 0.3rem;
  line-height: 1.2;
}

/* 箭头样式 - 强制对齐，视觉统一 */
.module-arrow {
  font-size: 1rem;
  color: #666;
  flex-shrink: 0;
  width: 20px;
  text-align: center;
  transition: transform 0.2s ease;
  /* 确保箭头不被挤压 */
}

/* 子路由列表 - 强制隐藏/显示，无样式漏洞 */
.module-sub-routes {
  background: #fafbfc;
  border-top: 1px solid #eaeaea;
  padding: 0.5rem 0;
  /* 强制隐藏时高度为0，避免占位 */
  display: block;
  height: auto;
  max-height: none;
}

/* 子路由选项 - 独立点击区域，避免触发模块收起 */
.sub-route-item {
  padding: 0.8rem 1.5rem;
  font-size: 0.95rem;
  color: #333;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sub-route-item:hover {
  background: #eef2f7;
  color: #667eea;
}

/* 移动端适配 */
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

  .module-grid {
    grid-template-columns: 1fr;
  }
}
</style>
