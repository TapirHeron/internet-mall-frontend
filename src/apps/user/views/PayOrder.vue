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

        <!-- 支付方式 -->
        <div class="payment-methods">
          <h3 class="section-title">选择支付方式</h3>
          <el-radio-group v-model="paymentMethod" class="payment-options">
            <el-radio label="alipay" size="large">
              <div class="payment-option">
                <el-icon :size="24"><CreditCard /></el-icon>
                <span>支付宝</span>
              </div>
            </el-radio>
            <el-radio label="wechat" size="large">
              <div class="payment-option">
                <el-icon :size="24"><CreditCard /></el-icon>
                <span>微信支付</span>
              </div>
            </el-radio>
            <el-radio label="balance" size="large">
              <div class="payment-option">
                <el-icon :size="24"><Wallet /></el-icon>
                <span>账户余额</span>
              </div>
            </el-radio>
          </el-radio-group>
        </div>

        <!-- 操作按钮 -->
        <div class="action-buttons">
          <el-button @click="handleCancel">取消订单</el-button>
          <el-button type="primary" size="large" @click="handlePay" :loading="paying">
            确认支付 ¥{{ Number(orderInfo.payAmount || orderInfo.totalAmount || 0).toFixed(2) }}
          </el-button>
        </div>
      </div>

      <el-empty v-else description="订单不存在或已失效" />
    </el-card>
  </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, CreditCard, Wallet, Search } from '@element-plus/icons-vue'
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

// 获取订单信息
const getOrderInfo = () => {
  const orderId = route.query.orderId as string
  if (!orderId) {
    ElMessage.error('订单ID不存在')
    router.push('/user/orders')
    return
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
          orderStatus: order.orderStatus || 0
        })
        
        // 如果订单不是待支付状态，跳转到订单列表
        if (order.orderStatus !== 0) {
          ElMessage.warning('该订单已处理，无法支付')
          router.push('/user/orders')
          return
        }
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

// 确认支付
const handlePay = () => {
  if (!orderInfo.orderId) {
    ElMessage.error('订单信息不完整')
    return
  }

  ElMessageBox.confirm(
    `确认使用${paymentMethod.value === 'alipay' ? '支付宝' : paymentMethod.value === 'wechat' ? '微信支付' : '账户余额'}支付 ¥${Number(orderInfo.payAmount || orderInfo.totalAmount || 0).toFixed(2)}吗？`,
    '确认支付',
    {
      confirmButtonText: '确认支付',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    paying.value = true
    http.request({
      url: http.adornUrl('/order/orders/update'),
      method: 'post',
      data: {
        orderId: orderInfo.orderId,
        orderStatus: 1, // 待发货
        payType: paymentMethod.value
      }
    }).then((res: IHttpResponse) => {
      if (res.code === BusinessCode.SUCCESS) {
        ElMessage.success('支付成功！')
        setTimeout(() => {
          router.push('/user/orders')
        }, 1500)
        return
      }
      throw new Error(res.msg || '支付失败')
    }).catch((error: Error) => {
      ElMessage.error(error.message || '支付失败，请稍后重试')
    }).finally(() => {
      paying.value = false
    })
  })
}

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
        orderStatus: 4 // 已取消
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

.payment-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0.5rem 1rem;
}

.action-buttons {
  margin-top: 2rem;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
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
}
</style>

