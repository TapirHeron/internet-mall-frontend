<template>
  <div class="jd-mall-container">
    <!-- 1. 顶部搜索与工具栏 (统一导航栏) -->
    <div class="jd-header-bar">
      <div class="w-1200 search-row">
        <RouterLink to="/user/product/products" class="logo-text">91商城</RouterLink>
        <div class="search-input-group">
          <input
            v-model="searchKey"
            @keyup.enter="handleSearch"
            placeholder="请输入商品名称"
            class="jd-input"
          />
          <button @click="handleSearch" class="jd-search-btn">
            <el-icon><Search /></el-icon> 搜索
          </button>
        </div>
      </div>
      <div class="user-avatar-container">
        <UserAvatar></UserAvatar>
      </div>
    </div>
    <!-- 2. 分类导航栏 -->
    <div class="category-nav">
      <div class="w-1200">
        <div class="category-list">
          <RouterLink to="/user/cart" class="category-item">
            <span>我的购物车</span>
          </RouterLink>
          <RouterLink to="/user/orders" class="category-item">
            <span>我的订单</span>
          </RouterLink>
        </div>
      </div>
    </div>
  <div class="mod-config">
    <!-- 页面标题 -->
    <el-card class="search-card" shadow="never">
      <div class="page-title">
        <h2>订单支付</h2>
        <p class="subtitle">请确认订单信息并完成支付</p>
      </div>
    </el-card>

    <!-- 订单信息 -->
    <el-card class="table-card" shadow="never" v-loading="dataListLoading">
      <div v-if="orderInfo.orderId" class="order-detail">
        <!-- 订单基本信息 -->
        <div class="order-header">
          <div class="order-sn">
            <span class="label">订单号：</span>
            <span class="value">{{ orderInfo.orderSn }}</span>
          </div>
          <div class="order-status">
            <el-tag type="warning" size="large">待支付</el-tag>
          </div>
        </div>

        <!-- 订单商品列表 -->
        <div class="order-items">
          <h3 class="section-title">订单商品</h3>
          <el-table :data="orderItems" border style="width: 100%">
            <el-table-column label="商品信息" min-width="300">
              <template #default="scope">
                <div class="product-item">
                  <img
                    :src="scope.row.productPic || '/images/default-product.png'"
                    alt="商品图"
                    class="product-img"
                  />
                  <div class="product-info">
                    <div class="product-name">{{ scope.row.productName }}</div>
                    <div class="product-sku" v-if="scope.row.skuDesc">
                      {{ scope.row.skuDesc }}
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="单价" width="120" align="center">
              <template #default="scope">
                ¥{{ Number(scope.row.productPrice || 0).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="productQuantity" label="数量" width="100" align="center" />
            <el-table-column label="小计" width="120" align="center">
              <template #default="scope">
                <span class="price-text">
                  ¥{{ (Number(scope.row.productPrice || 0) * (scope.row.productQuantity || 0)).toFixed(2) }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 订单金额汇总 -->
        <div class="order-summary">
          <h3 class="section-title">费用明细</h3>
          <div class="summary-item">
            <span class="label">商品总价：</span>
            <span class="value">¥{{ Number(orderInfo.totalAmount || 0).toFixed(2) }}</span>
          </div>
          <div class="summary-item">
            <span class="label">运费：</span>
            <span class="value">¥{{ Number(orderInfo.freightAmount || 0).toFixed(2) }}</span>
          </div>
          <div class="summary-item" v-if="orderInfo.promotionAmount">
            <span class="label">优惠金额：</span>
            <span class="value discount">-¥{{ Number(orderInfo.promotionAmount).toFixed(2) }}</span>
          </div>
          <div class="summary-item total">
            <span class="label">应付总额：</span>
            <span class="value total-price">¥{{ Number(orderInfo.payAmount || orderInfo.totalAmount || 0).toFixed(2) }}</span>
          </div>
        </div>

        <!-- 支付倒计时提示 -->
        <div class="payment-timer" v-if="orderInfo.orderId && !showPaymentDialog">
          <div class="timer-content">
            <el-icon class="timer-icon"><Clock /></el-icon>
            <span class="timer-text">请在 <strong class="timer-countdown">{{ formatTime(countdown) }}</strong> 内完成支付，超时订单将自动取消</span>
          </div>
        </div>

        <!-- 支付方式 -->
        <div class="payment-methods" v-if="!showPaymentDialog">
          <h3 class="section-title">选择支付方式</h3>
          <el-radio-group v-model="paymentMethod" class="payment-options">
            <el-radio label="alipay" size="large" class="payment-radio">
              <div class="payment-option">
                <div class="payment-icon alipay-icon">
                  <svg viewBox="0 0 1024 1024" width="32" height="32">
                    <path fill="#1677FF" d="M789.12 138.24c-51.2-51.2-115.2-76.8-192-76.8H138.24c-35.84 0-64 28.16-64 64v691.2c0 35.84 28.16 64 64 64h458.88c76.8 0 140.8-25.6 192-76.8l192-192c51.2-51.2 76.8-115.2 76.8-192V256c0-76.8-25.6-140.8-76.8-192l-192-192zM512 768c-35.84 0-64-28.16-64-64s28.16-64 64-64 64 28.16 64 64-28.16 64-64 64zm192-192c-35.84 0-64-28.16-64-64s28.16-64 64-64 64 28.16 64 64-28.16 64-64 64z"/>
                  </svg>
                </div>
                <span>支付宝</span>
              </div>
            </el-radio>
            <el-radio label="wechat" size="large" class="payment-radio">
              <div class="payment-option">
                <div class="payment-icon wechat-icon">
                  <svg viewBox="0 0 1024 1024" width="32" height="32">
                    <path fill="#07C160" d="M512 64C264.96 64 64 264.96 64 512s200.96 448 448 448 448-200.96 448-448S759.04 64 512 64zm-64 512c-35.84 0-64-28.16-64-64s28.16-64 64-64 64 28.16 64 64-28.16 64-64 64zm128 0c-35.84 0-64-28.16-64-64s28.16-64 64-64 64 28.16 64 64-28.16 64-64 64z"/>
                  </svg>
                </div>
                <span>微信支付</span>
              </div>
            </el-radio>
            <el-radio label="balance" size="large" class="payment-radio">
              <div class="payment-option">
                <div class="payment-icon balance-icon">
                  <el-icon :size="32"><Wallet /></el-icon>
                </div>
                <span>账户余额</span>
              </div>
            </el-radio>
          </el-radio-group>
        </div>

        <!-- 支付对话框 -->
        <el-dialog
          v-model="showPaymentDialog"
          :title="paymentDialogTitle"
          width="500px"
          :close-on-click-modal="false"
          :close-on-press-escape="false"
          :show-close="!paying"
        >
          <!-- 支付二维码 -->
          <div class="payment-qrcode-container" v-if="paymentMethod !== 'balance' && !paymentSuccess && !paymentFailed">
            <div class="qrcode-wrapper">
              <div class="qrcode-placeholder" v-if="!qrcodeUrl">
                <el-icon class="is-loading" :size="48"><Loading /></el-icon>
                <p>正在生成支付二维码...</p>
              </div>
              <div class="qrcode-image" v-else>
                <img :src="qrcodeUrl" alt="支付二维码" />
                <div class="qrcode-overlay">
                  <div class="qrcode-tips">
                    <p class="tip-title">请使用{{ paymentMethod === 'alipay' ? '支付宝' : '微信' }}扫码支付</p>
                    <p class="tip-amount">¥{{ Number(orderInfo.payAmount || orderInfo.totalAmount || 0).toFixed(2) }}</p>
                  </div>
                </div>
              </div>
            </div>
            <div class="payment-status">
              <el-icon v-if="checkingPayment" class="is-loading" :size="20"><Loading /></el-icon>
              <span v-if="checkingPayment">正在检测支付状态...</span>
              <span v-else>请使用{{ paymentMethod === 'alipay' ? '支付宝' : '微信' }}扫描上方二维码完成支付</span>
            </div>
          </div>

          <!-- 账户余额支付 -->
          <div class="balance-payment" v-if="paymentMethod === 'balance' && !paymentSuccess && !paymentFailed">
            <div class="balance-info">
              <p>账户余额：<strong>¥{{ userBalance.toFixed(2) }}</strong></p>
              <p>支付金额：<strong class="pay-amount">¥{{ Number(orderInfo.payAmount || orderInfo.totalAmount || 0).toFixed(2) }}</strong></p>
              <p v-if="userBalance < (orderInfo.payAmount || orderInfo.totalAmount || 0)" class="balance-warning">
                <el-icon><Warning /></el-icon>
                余额不足，请选择其他支付方式
              </p>
            </div>
          </div>

          <!-- 支付成功 -->
          <div class="payment-result success" v-if="paymentSuccess">
            <div class="result-icon">
              <el-icon :size="80" color="#67c23a"><CircleCheck /></el-icon>
            </div>
            <h3>支付成功！</h3>
            <p>订单号：{{ orderInfo.orderSn }}</p>
            <p>支付金额：¥{{ Number(orderInfo.payAmount || orderInfo.totalAmount || 0).toFixed(2) }}</p>
            <p class="redirect-tip">页面将在 <strong>{{ redirectCountdown }}</strong> 秒后自动跳转...</p>
          </div>

          <!-- 支付失败 -->
          <div class="payment-result failed" v-if="paymentFailed">
            <div class="result-icon">
              <el-icon :size="80" color="#f56c6c"><CircleClose /></el-icon>
            </div>
            <h3>支付失败</h3>
            <p>{{ paymentErrorMsg || '支付过程中出现错误，请重试' }}</p>
          </div>

          <template #footer v-if="!paymentSuccess">
            <el-button @click="handleClosePaymentDialog" :disabled="paying">取消支付</el-button>
            <el-button 
              v-if="paymentMethod === 'balance' && userBalance >= (orderInfo.payAmount || orderInfo.totalAmount || 0)"
              type="primary" 
              @click="handleConfirmBalancePay"
              :loading="paying"
            >
              确认支付
            </el-button>
          </template>
        </el-dialog>

        <!-- 操作按钮 -->
        <div class="action-buttons" v-if="!showPaymentDialog">
          <el-button @click="handleCancel">取消订单</el-button>
          <el-button type="primary" size="large" @click="handlePay" :loading="paying" :disabled="countdown <= 0">
            {{ countdown <= 0 ? '订单已超时' : `确认支付 ¥${Number(orderInfo.payAmount || orderInfo.totalAmount || 0).toFixed(2)}` }}
          </el-button>
        </div>
      </div>

      <el-empty v-else description="订单不存在或已失效" />
    </el-card>
  </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, CreditCard, Wallet, Search, Clock, Loading, Warning, CircleCheck, CircleClose } from '@element-plus/icons-vue'
import { useHttp } from '@shared/composables/useHttp'
import type { IHttpResponse } from '@/types/interface'
import { BusinessCode } from '@/constants/response'
import { useRouter, useRoute } from 'vue-router'
import UserAvatar from '@shared/components/UserAvatar.vue'

const http = useHttp()
const router = useRouter()
const route = useRoute()

const dataListLoading = ref(false)
const paying = ref(false)
const paymentMethod = ref('alipay')
const searchKey = ref('')
const showPaymentDialog = ref(false)
const qrcodeUrl = ref('')
const checkingPayment = ref(false)
const paymentSuccess = ref(false)
const paymentFailed = ref(false)
const paymentErrorMsg = ref('')
const countdown = ref(15 * 60) // 15分钟倒计时（秒）
const redirectCountdown = ref(3)
const userBalance = ref(1000.00) // 模拟用户余额
const paymentCheckInterval = ref<any>(null)
const countdownInterval = ref<any>(null)

const orderInfo = reactive({
  orderId: null as number | null,
  orderSn: '',
  totalAmount: 0,
  payAmount: 0,
  freightAmount: 0,
  promotionAmount: 0,
  orderStatus: 0
})

const orderItems = ref<any[]>([])

// 格式化倒计时时间
const formatTime = (seconds: number) => {
  if (seconds <= 0) return '00:00'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

// 生成支付二维码（模拟）
const generateQrcode = () => {
  return new Promise<string>((resolve) => {
    // 模拟生成二维码的延迟
    setTimeout(() => {
      // 生成一个模拟的二维码数据URL（实际应该从后端获取）
      const qrData = `orderId=${orderInfo.orderId}&amount=${orderInfo.payAmount}&method=${paymentMethod.value}&timestamp=${Date.now()}`
      // 这里使用一个在线二维码生成API的示例，实际应该使用后端返回的二维码
      qrcodeUrl.value = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}`
      resolve(qrcodeUrl.value)
    }, 1500)
  })
}

// 检查支付状态（模拟）
const checkPaymentStatus = () => {
  if (paymentMethod.value === 'balance') return
  
  checkingPayment.value = true
  // 模拟支付状态检查
  setTimeout(() => {
    // 这里应该调用后端API检查支付状态
    // 模拟：30%概率支付成功（用于测试）
    const isSuccess = Math.random() > 0.7
    
    if (isSuccess) {
      handlePaymentSuccess()
    } else {
      checkingPayment.value = false
      // 继续轮询
      if (paymentCheckInterval.value) {
        clearInterval(paymentCheckInterval.value)
      }
      paymentCheckInterval.value = setInterval(() => {
        checkPaymentStatus()
      }, 3000) // 每3秒检查一次
    }
  }, 2000)
}

// 处理支付成功
const handlePaymentSuccess = () => {
  checkingPayment.value = false
  paymentSuccess.value = true
  paying.value = false
  
  if (paymentCheckInterval.value) {
    clearInterval(paymentCheckInterval.value)
    paymentCheckInterval.value = null
  }
  
  // 调用后端API更新订单状态
  // 支付方式：1-支付宝，2-微信，3-余额
  const payTypeMap: Record<string, number> = {
    'alipay': 1,
    'wechat': 2,
    'balance': 3
  }
  
  http.request({
    url: http.adornUrl('/order/orders/update'),
    method: 'post',
    data: {
      orderId: orderInfo.orderId,
      status: 1, // 待发货（已支付）
      payType: payTypeMap[paymentMethod.value] || 1,
      paymentTime: new Date().toISOString()
    }
  }).then((res: IHttpResponse) => {
    if (res.code === BusinessCode.SUCCESS) {
      // 开始倒计时跳转
      const redirectTimer = setInterval(() => {
        redirectCountdown.value--
        if (redirectCountdown.value <= 0) {
          clearInterval(redirectTimer)
          router.push('/user/orders')
        }
      }, 1000)
    }
  }).catch(() => {
    // 即使更新失败，也显示支付成功（因为可能已经支付了）
  })
}

// 获取订单信息
const getOrderInfo = () => {
  let orderId = route.query.orderId as string
  
  // 如果没有订单ID，使用默认测试订单ID
  if (!orderId) {
    orderId = '1' // 默认测试订单ID
    ElMessage.info('使用默认测试订单进行支付测试')
  }

  dataListLoading.value = true
  http.request({
    url: http.adornUrl(`/order/orders/info/${orderId}`),
    method: 'get'
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      const order = response.data?.orders
      if (order) {
        Object.assign(orderInfo, {
          orderId: order.orderId,
          orderSn: order.orderSn || '',
          totalAmount: order.totalAmount || 0,
          payAmount: order.payAmount || order.totalAmount || 0,
          freightAmount: order.freightAmount || 0,
          promotionAmount: order.promotionAmount || 0,
          orderStatus: order.status || order.orderStatus || 0 // 兼容两种字段名
        })
        
        // 如果订单不是待支付状态，跳转到订单列表
        // 订单状态：0-待支付，1-待发货，2-已发货，3-已完成，4-已取消
        const currentStatus = order.status || order.orderStatus || 0
        if (currentStatus !== 0 && currentStatus !== 1) {
          ElMessage.warning('该订单已处理，无法支付')
          router.push('/user/orders')
          return
        }
        
        // 启动支付倒计时（15分钟）
        startPaymentCountdown()
      }
      return
    }
    throw new Error(response?.msg || '获取订单信息失败')
  }).then(() => {
    // 获取订单项
    return http.request({
      url: http.adornUrl('/order/orderitems/list'),
      method: 'get',
      params: http.adornParams({
        page: 1,
        limit: 100,
        orderId: orderInfo.orderId
      })
    })
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      orderItems.value = response.data?.page?.records || []
    }
  }).catch((error: Error) => {
    ElMessage.error(error.message)
    router.push('/user/orders')
  }).finally(() => {
    dataListLoading.value = false
  })
}

// 启动支付倒计时
const startPaymentCountdown = () => {
  if (countdownInterval.value) {
    clearInterval(countdownInterval.value)
  }
  
  countdownInterval.value = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(countdownInterval.value!)
      countdownInterval.value = null
      ElMessage.warning('订单已超时，自动取消')
      // 自动取消订单
      handleCancelOrderSilent()
    }
  }, 1000)
}

// 静默取消订单（超时自动取消）
const handleCancelOrderSilent = () => {
  http.request({
    url: http.adornUrl('/order/orders/update'),
    method: 'post',
    data: {
      orderId: orderInfo.orderId,
      status: 4 // 已取消
    }
  }).then(() => {
    router.push('/user/orders')
  })
}

// 确认支付
const handlePay = () => {
  if (!orderInfo.orderId) {
    ElMessage.error('订单信息不完整')
    return
  }

  if (countdown.value <= 0) {
    ElMessage.error('订单已超时，无法支付')
    return
  }

  // 打开支付对话框
  showPaymentDialog.value = true
  paymentSuccess.value = false
  paymentFailed.value = false
  qrcodeUrl.value = ''
  redirectCountdown.value = 3
  
  // 如果是余额支付，直接显示确认按钮
  if (paymentMethod.value === 'balance') {
    return
  }
  
  // 生成支付二维码
  paying.value = true
  generateQrcode().then(() => {
    paying.value = false
    // 开始检查支付状态
    checkPaymentStatus()
    // 设置轮询检查
    if (paymentCheckInterval.value) {
      clearInterval(paymentCheckInterval.value)
    }
    paymentCheckInterval.value = setInterval(() => {
      checkPaymentStatus()
    }, 3000) // 每3秒检查一次
  })
}

// 确认余额支付
const handleConfirmBalancePay = () => {
  if (userBalance.value < (orderInfo.payAmount || orderInfo.totalAmount || 0)) {
    ElMessage.error('账户余额不足')
    return
  }

  paying.value = true
  
  // 支付方式：1-支付宝，2-微信，3-余额
  const payTypeMap: Record<string, number> = {
    'alipay': 1,
    'wechat': 2,
    'balance': 3
  }
  
  http.request({
    url: http.adornUrl('/order/orders/update'),
    method: 'post',
    data: {
      orderId: orderInfo.orderId,
      status: 1, // 待发货（已支付）
      payType: payTypeMap[paymentMethod.value] || 3,
      paymentTime: new Date().toISOString()
    }
  }).then((res: IHttpResponse) => {
    if (res.code === BusinessCode.SUCCESS) {
      userBalance.value -= (orderInfo.payAmount || orderInfo.totalAmount || 0)
      handlePaymentSuccess()
      return
    }
    throw new Error(res.msg || '支付失败')
  }).catch((error: Error) => {
    paymentFailed.value = true
    paymentErrorMsg.value = error.message || '支付失败，请稍后重试'
    paying.value = false
  })
}

// 关闭支付对话框
const handleClosePaymentDialog = () => {
  if (paymentCheckInterval.value) {
    clearInterval(paymentCheckInterval.value)
    paymentCheckInterval.value = null
  }
  showPaymentDialog.value = false
  paymentSuccess.value = false
  paymentFailed.value = false
  checkingPayment.value = false
  qrcodeUrl.value = ''
}

// 计算支付对话框标题
const paymentDialogTitle = computed(() => {
  if (paymentSuccess.value) return '支付成功'
  if (paymentFailed.value) return '支付失败'
  return paymentMethod.value === 'alipay' ? '支付宝支付' : paymentMethod.value === 'wechat' ? '微信支付' : '账户余额支付'
})

// 取消订单
const handleCancel = () => {
  ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    http.request({
      url: http.adornUrl('/order/orders/update'),
      method: 'post',
      data: {
        orderId: orderInfo.orderId,
        status: 4 // 已取消
      }
    }).then((res: IHttpResponse) => {
      if (res.code === BusinessCode.SUCCESS) {
        ElMessage.success('订单已取消')
        router.push('/user/orders')
        return
      }
      throw new Error(res.msg || '取消订单失败')
    }).catch((error: Error) => {
      ElMessage.error(error.message || '取消订单失败')
    })
  })
}

// 搜索
const handleSearch = () => {
  if (searchKey.value.trim()) {
    router.push({
      path: '/user/product/products',
      query: { key: searchKey.value }
    })
  } else {
    router.push('/user/product/products')
  }
}

onMounted(() => {
  getOrderInfo()
})

onUnmounted(() => {
  // 清理定时器
  if (countdownInterval.value) {
    clearInterval(countdownInterval.value)
  }
  if (paymentCheckInterval.value) {
    clearInterval(paymentCheckInterval.value)
  }
})
</script>

<style scoped>
/* --- 基础重置与布局 --- */
.jd-mall-container {
  background-color: #f4f4f4;
  min-height: 100vh;
  font-family: "Microsoft YaHei", tahoma, arial, sans-serif;
  color: #666;
  padding-bottom: 40px;
}
.w-1200 { width: 1200px; margin: 0 auto; }

/* --- 头部搜索栏 --- */
.jd-header-bar { 
  background: #fff; 
  border-bottom: 1px solid #ddd; 
  padding: 20px 0; 
  margin-bottom: 10px; 
  position: relative;
}
.search-row { 
  display: flex; 
  align-items: center; 
}
.user-avatar-container {
  position: absolute;
  right: calc((100% - 1200px) / 2);
  top: 50%;
  transform: translateY(-50%);
}
.logo-text { 
  font-size: 36px; 
  font-weight: bold; 
  color: #e4393c; 
  margin-right: 60px;
  text-decoration: none;
  transition: opacity 0.3s;
}
.logo-text:hover {
  opacity: 0.8;
}
.search-input-group { 
  display: flex; 
  flex: 1; 
  max-width: 600px; 
  min-width: 600px;
  border: 2px solid #e4393c; 
}
.jd-input { 
  flex: 1; 
  border: none; 
  padding: 8px 10px; 
  outline: none; 
  height: 36px; 
}
.jd-search-btn { 
  background: #e4393c; 
  color: #fff; 
  border: none; 
  width: 80px; 
  font-size: 16px; 
  cursor: pointer; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  gap: 5px;
  transition: background 0.3s;
}
.jd-search-btn:hover {
  background: #cd2a2c;
}

/* 分类导航栏 */
.category-nav {
  background: #e3393c;
  color: #fff;
  padding: 10px 0;
  position: relative;
  z-index: 100;
}

.category-nav .w-1200 {
  display: flex;
  justify-content: flex-start;
}

.category-list {
  display: flex;
  flex-wrap: wrap;
}

.category-item {
  position: relative;
  padding: 0 15px;
  height: 40px;
  line-height: 40px;
  cursor: pointer;
  transition: background 0.3s;
  text-decoration: none;
  color: #fff;
  font-size: 14px;
}

.category-item:hover {
  background: #cd2a2c;
}

.category-item.active {
  background: #cd2a2c;
  font-weight: 600;
}

.mod-config {
  background: white;
  border-radius: 4px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin: 0 auto;
  max-width: 1200px;
}

.page-title {
  margin-bottom: 0;
}

.page-title h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #333;
}

.subtitle {
  margin: 0;
  color: #999;
  font-size: 14px;
}

.order-detail {
  padding: 1rem 0;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8f8f8;
  border-radius: 4px;
  margin-bottom: 1.5rem;
}

.order-sn {
  font-size: 16px;
}

.label {
  color: #666;
}

.value {
  color: #333;
  font-weight: 600;
}

.section-title {
  font-size: 18px;
  color: #333;
  margin: 1.5rem 0 1rem 0;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e4393c;
}

.product-item {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.product-img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-weight: 500;
  font-size: 14px;
  margin-bottom: 4px;
}

.product-sku {
  font-size: 12px;
  color: #999;
}

.price-text {
  color: #e62d2d;
  font-weight: 600;
}

.order-summary {
  margin-top: 1.5rem;
  padding: 1rem;
  background: #f8f8f8;
  border-radius: 4px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  font-size: 14px;
}

.summary-item.total {
  margin-top: 0.5rem;
  padding-top: 1rem;
  border-top: 2px solid #ddd;
  font-size: 18px;
}

.discount {
  color: #67c23a;
}

.total-price {
  color: #e62d2d;
  font-size: 24px;
  font-weight: 700;
}

.payment-methods {
  margin-top: 2rem;
}

.payment-options {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.payment-radio {
  margin-right: 0;
  margin-bottom: 1rem;
}

.payment-radio :deep(.el-radio__input) {
  display: none;
}

.payment-radio :deep(.el-radio__label) {
  padding-left: 0;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 1rem 1.5rem;
  border: 2px solid #e5e5e5;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 150px;
  background: #fff;
}

.payment-radio.is-checked .payment-option {
  border-color: #e4393c;
  background: #fff5f5;
  box-shadow: 0 2px 8px rgba(228, 57, 60, 0.2);
}

.payment-option:hover {
  border-color: #e4393c;
  background: #fff5f5;
}

.payment-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #f5f5f5;
}

.alipay-icon {
  background: #e6f4ff;
}

.wechat-icon {
  background: #e6f7ed;
}

.balance-icon {
  background: #fff7e6;
  color: #faad14;
}

.payment-option span {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.action-buttons {
  margin-top: 2rem;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
}

/* 支付倒计时 */
.payment-timer {
  margin: 1.5rem 0;
  padding: 1rem;
  background: linear-gradient(135deg, #fff5f5 0%, #ffe6e6 100%);
  border-left: 4px solid #e4393c;
  border-radius: 4px;
}

.timer-content {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #e4393c;
  font-size: 14px;
}

.timer-icon {
  font-size: 20px;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.timer-countdown {
  color: #e4393c;
  font-size: 18px;
  font-weight: 700;
  margin: 0 4px;
}

/* 支付对话框样式 */
.payment-qrcode-container {
  text-align: center;
  padding: 20px 0;
}

.qrcode-wrapper {
  position: relative;
  display: inline-block;
  padding: 20px;
  background: #fff;
  border: 2px solid #e5e5e5;
  border-radius: 8px;
  margin-bottom: 20px;
}

.qrcode-placeholder {
  width: 300px;
  height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
}

.qrcode-placeholder p {
  margin-top: 16px;
  font-size: 14px;
}

.qrcode-image {
  position: relative;
  width: 300px;
  height: 300px;
}

.qrcode-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.qrcode-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.qrcode-wrapper:hover .qrcode-overlay {
  opacity: 1;
}

.qrcode-tips {
  text-align: center;
  color: #fff;
}

.tip-title {
  font-size: 16px;
  margin-bottom: 8px;
}

.tip-amount {
  font-size: 24px;
  font-weight: 700;
}

.payment-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
  margin-top: 16px;
}

/* 余额支付 */
.balance-payment {
  padding: 20px;
  text-align: center;
}

.balance-info {
  background: #f8f8f8;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.balance-info p {
  margin: 12px 0;
  font-size: 16px;
  color: #333;
}

.balance-info strong {
  color: #e4393c;
  font-size: 18px;
}

.pay-amount {
  color: #e4393c;
  font-size: 24px;
}

.balance-warning {
  color: #f56c6c;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
  padding: 12px;
  background: #fef0f0;
  border-radius: 4px;
}

/* 支付结果 */
.payment-result {
  text-align: center;
  padding: 40px 20px;
}

.payment-result.success {
  color: #67c23a;
}

.payment-result.failed {
  color: #f56c6c;
}

.result-icon {
  margin-bottom: 20px;
  animation: scaleIn 0.5s ease-out;
}

@keyframes scaleIn {
  from {
    transform: scale(0);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.payment-result h3 {
  font-size: 24px;
  margin: 16px 0;
  font-weight: 600;
}

.payment-result p {
  margin: 8px 0;
  font-size: 14px;
  color: #666;
}

.redirect-tip {
  margin-top: 24px;
  color: #999;
}

.redirect-tip strong {
  color: #e4393c;
  font-size: 18px;
}

@media (max-width: 768px) {
  .mod-config {
    padding: 1rem;
  }
  
  .order-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .payment-options {
    flex-direction: column;
  }
  
  .action-buttons {
    flex-direction: column-reverse;
  }
  
  .action-buttons .el-button {
    width: 100%;
  }

  .qrcode-wrapper,
  .qrcode-image {
    width: 250px;
    height: 250px;
  }

  .qrcode-placeholder {
    width: 250px;
    height: 250px;
  }
}
</style>

