<template>
  <div class="product-detail">
    <!-- 商品详情头部 -->
    <div class="detail-header">
      <div class="breadcrumb">
        <RouterLink to="/user/mall/explore">商城</RouterLink>
        <span class="separator">/</span>
        <span>{{ product?.categoryName || '商品详情' }}</span>
        <span class="separator">/</span>
        <span>{{ product?.name || '加载中...' }}</span>
      </div>
    </div>

    <!-- 商品主要内容区域 -->
    <div class="detail-content" v-if="product">
      <!-- 左侧商品图片 -->
      <div class="product-images">
        <div class="main-image">
          <img :src="currentImage || product.mainImage || '/placeholder.jpg'" :alt="product.name" />
        </div>
        <div class="thumbnail-list" v-if="product.images && product.images.length > 0">
          <div
            v-for="(img, index) in product.images"
            :key="index"
            class="thumbnail"
            :class="{ active: currentImage === img }"
            @click="currentImage = img"
          >
            <img :src="img" :alt="`${product.name} - 图片${index + 1}`" />
          </div>
        </div>
      </div>

      <!-- 右侧商品信息 -->
      <div class="product-info">
        <h1 class="product-title">{{ product.name }}</h1>
        <div class="product-subtitle" v-if="product.subtitle">{{ product.subtitle }}</div>

        <!-- 价格信息 -->
        <div class="price-section">
          <div class="current-price">
            <span class="currency">¥</span>
            <span class="amount">{{ product.price || '0.00' }}</span>
          </div>
          <div class="original-price" v-if="product.originalPrice && product.originalPrice > product.price">
            <span class="label">原价：</span>
            <span class="price">¥{{ product.originalPrice }}</span>
          </div>
        </div>

        <!-- 商品属性 -->
        <div class="product-attributes">
          <div class="attribute-item" v-if="product.brand">
            <span class="label">品牌：</span>
            <span class="value">{{ product.brand }}</span>
          </div>
          <div class="attribute-item" v-if="product.categoryName">
            <span class="label">分类：</span>
            <span class="value">{{ product.categoryName }}</span>
          </div>
          <div class="attribute-item" v-if="product.stock !== undefined">
            <span class="label">库存：</span>
            <span class="value" :class="{ 'low-stock': product.stock < 10 }">
              {{ product.stock > 0 ? `${product.stock}件` : '缺货' }}
            </span>
          </div>
        </div>

        <!-- 购买操作 -->
        <div class="purchase-section">
          <div class="quantity-selector">
            <label>数量：</label>
            <div class="quantity-controls">
              <button class="btn-quantity" @click="decreaseQuantity" :disabled="quantity <= 1">-</button>
              <input
                type="number"
                v-model.number="quantity"
                min="1"
                :max="product.stock"
                class="quantity-input"
              />
              <button class="btn-quantity" @click="increaseQuantity" :disabled="quantity >= product.stock">+</button>
            </div>
            <span class="stock-info">库存{{ product.stock }}件</span>
          </div>

          <div class="action-buttons">
            <button class="btn btn-cart" @click="addToCart" :disabled="product.stock === 0">
              <span class="icon">🛒</span>
              加入购物车
            </button>
            <button class="btn btn-buy" @click="buyNow" :disabled="product.stock === 0">
              立即购买
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div class="loading" v-else>
      <div class="loading-spinner"></div>
      <p>加载商品信息中...</p>
    </div>

    <!-- 商品详情标签页 -->
    <div class="detail-tabs" v-if="product">
      <div class="tabs-header">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="tab-button"
          :class="{ active: activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="tabs-content">
        <!-- 商品详情 -->
        <div v-show="activeTab === 'detail'" class="tab-panel">
          <div class="detail-description" v-html="product.description || '暂无商品详情'"></div>
        </div>

        <!-- 规格参数 -->
        <div v-show="activeTab === 'specs'" class="tab-panel">
          <div class="specs-table" v-if="product.specs && product.specs.length > 0">
            <table>
              <tr v-for="(spec, index) in product.specs" :key="index">
                <td class="spec-label">{{ spec.name }}</td>
                <td class="spec-value">{{ spec.value }}</td>
              </tr>
            </table>
          </div>
          <div v-else class="no-specs">暂无规格参数</div>
        </div>

        <!-- 用户评价 -->
        <div v-show="activeTab === 'reviews'" class="tab-panel">
          <div class="reviews-section">
            <div class="reviews-summary">
              <div class="rating-overview">
                <div class="rating-score">{{ product.rating || 0 }}</div>
                <div class="rating-stars">★★★★★</div>
                <div class="rating-count">共{{ product.reviewCount || 0 }}条评价</div>
              </div>
            </div>
            <div class="reviews-list" v-if="reviews && reviews.length > 0">
              <div v-for="review in reviews" :key="review.id" class="review-item">
                <div class="review-header">
                  <span class="reviewer-name">{{ review.userName || '匿名用户' }}</span>
                  <span class="review-date">{{ formatDate(review.createTime) }}</span>
                </div>
                <div class="review-rating">★★★★★</div>
                <div class="review-content">{{ review.content }}</div>
              </div>
            </div>
            <div v-else class="no-reviews">暂无评价</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'

interface Product {
  id: number
  name: string
  subtitle?: string
  price: number
  originalPrice?: number
  mainImage?: string
  images?: string[]
  description?: string
  brand?: string
  categoryName?: string
  stock: number
  rating?: number
  reviewCount?: number
  specs?: Array<{ name: string; value: string }>
}

interface Review {
  id: number
  userName: string
  content: string
  createTime: string
}

const route = useRoute()
const product = ref<Product | null>(null)
const quantity = ref(1)
const currentImage = ref<string>('')
const activeTab = ref('detail')
const reviews = ref<Review[]>([])

const tabs = [
  { key: 'detail', label: '商品详情' },
  { key: 'specs', label: '规格参数' },
  { key: 'reviews', label: '用户评价' }
]

// 加载商品详情
const loadProductDetail = async () => {
  const productId = route.params.id
  if (!productId) {
    console.error('商品ID不存在')
    return
  }

  try {
    // TODO: 调用实际的API获取商品详情
    // const response = await fetch(`/api/products/${productId}`)
    // product.value = await response.json()

    // 模拟数据
    product.value = {
      id: Number(productId),
      name: '示例商品名称',
      subtitle: '这是商品的副标题描述',
      price: 299.00,
      originalPrice: 399.00,
      mainImage: '/placeholder.jpg',
      images: ['/placeholder.jpg', '/placeholder.jpg', '/placeholder.jpg'],
      description: '<p>这是商品的详细描述内容，可以包含HTML格式的富文本。</p>',
      brand: '示例品牌',
      categoryName: '电子产品',
      stock: 100,
      rating: 4.5,
      reviewCount: 128,
      specs: [
        { name: '品牌', value: '示例品牌' },
        { name: '型号', value: 'XXX-123' },
        { name: '颜色', value: '黑色' },
        { name: '尺寸', value: '标准尺寸' }
      ]
    }

    if (product.value.mainImage) {
      currentImage.value = product.value.mainImage
    } else if (product.value.images && product.value.images.length > 0) {
      currentImage.value = product.value.images[0]
    }

    // 加载评价数据
    loadReviews()
  } catch (error) {
    console.error('加载商品详情失败:', error)
  }
}

// 加载评价数据
const loadReviews = async () => {
  try {
    // TODO: 调用实际的API获取评价
    // const response = await fetch(`/api/products/${route.params.id}/reviews`)
    // reviews.value = await response.json()

    // 模拟数据
    reviews.value = [
      {
        id: 1,
        userName: '用户1',
        content: '商品质量很好，物流也很快，非常满意！',
        createTime: new Date().toISOString()
      },
      {
        id: 2,
        userName: '用户2',
        content: '性价比很高，推荐购买。',
        createTime: new Date().toISOString()
      }
    ]
  } catch (error) {
    console.error('加载评价失败:', error)
  }
}

// 增加数量
const increaseQuantity = () => {
  if (product.value && quantity.value < product.value.stock) {
    quantity.value++
  }
}

// 减少数量
const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--
  }
}

// 加入购物车
const addToCart = () => {
  if (!product.value) return

  // TODO: 调用实际的API添加到购物车
  console.log('添加到购物车:', {
    productId: product.value.id,
    quantity: quantity.value
  })

  alert(`已将 ${quantity.value} 件商品加入购物车`)
}

// 立即购买
const buyNow = () => {
  if (!product.value) return

  // TODO: 跳转到支付页面
  console.log('立即购买:', {
    productId: product.value.id,
    quantity: quantity.value
  })

  alert('跳转到支付页面')
}

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

onMounted(() => {
  loadProductDetail()
})
</script>

<style scoped>
.product-detail {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background: #fff;
}

.detail-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e5e5e5;
}

.breadcrumb {
  font-size: 14px;
  color: #666;
}

.breadcrumb a {
  color: #1890ff;
  text-decoration: none;
}

.breadcrumb a:hover {
  text-decoration: underline;
}

.separator {
  margin: 0 8px;
  color: #999;
}

.detail-content {
  display: flex;
  gap: 30px;
  margin-bottom: 40px;
  padding-bottom: 30px;
  border-bottom: 1px solid #e5e5e5;
}

.product-images {
  flex: 0 0 400px;
}

.main-image {
  width: 100%;
  height: 400px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 15px;
  background: #f5f5f5;
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.thumbnail-list {
  display: flex;
  gap: 10px;
}

.thumbnail {
  width: 80px;
  height: 80px;
  border: 2px solid #e5e5e5;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  background: #f5f5f5;
}

.thumbnail:hover {
  border-color: #1890ff;
}

.thumbnail.active {
  border-color: #1890ff;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.product-info {
  flex: 1;
}

.product-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 10px 0;
}

.product-subtitle {
  font-size: 14px;
  color: #999;
  margin-bottom: 20px;
}

.price-section {
  padding: 20px;
  background: #fff3e0;
  border-radius: 8px;
  margin-bottom: 20px;
}

.current-price {
  display: flex;
  align-items: baseline;
  margin-bottom: 10px;
}

.currency {
  font-size: 18px;
  color: #ff5722;
  font-weight: 600;
}

.amount {
  font-size: 36px;
  color: #ff5722;
  font-weight: 700;
  margin-left: 4px;
}

.original-price {
  font-size: 14px;
  color: #999;
}

.original-price .price {
  text-decoration: line-through;
  margin-left: 5px;
}

.product-attributes {
  margin-bottom: 30px;
}

.attribute-item {
  display: flex;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
}

.attribute-item .label {
  color: #666;
  width: 80px;
}

.attribute-item .value {
  color: #333;
  flex: 1;
}

.attribute-item .value.low-stock {
  color: #ff5722;
}

.purchase-section {
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
}

.quantity-selector {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.quantity-selector label {
  font-size: 14px;
  color: #666;
}

.quantity-controls {
  display: flex;
  align-items: center;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.btn-quantity {
  width: 36px;
  height: 36px;
  border: none;
  background: #fff;
  cursor: pointer;
  font-size: 18px;
  color: #333;
  transition: background 0.3s;
}

.btn-quantity:hover:not(:disabled) {
  background: #f0f0f0;
}

.btn-quantity:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.quantity-input {
  width: 60px;
  height: 36px;
  border: none;
  border-left: 1px solid #ddd;
  border-right: 1px solid #ddd;
  text-align: center;
  font-size: 14px;
}

.stock-info {
  font-size: 14px;
  color: #666;
}

.action-buttons {
  display: flex;
  gap: 15px;
}

.btn {
  flex: 1;
  height: 48px;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-cart {
  background: #ff9800;
  color: #fff;
}

.btn-cart:hover:not(:disabled) {
  background: #f57c00;
}

.btn-buy {
  background: #ff5722;
  color: #fff;
}

.btn-buy:hover:not(:disabled) {
  background: #e64a19;
}

.btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.loading {
  text-align: center;
  padding: 60px 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.detail-tabs {
  margin-top: 40px;
}

.tabs-header {
  display: flex;
  border-bottom: 2px solid #e5e5e5;
  margin-bottom: 20px;
}

.tab-button {
  padding: 12px 24px;
  border: none;
  background: transparent;
  font-size: 16px;
  color: #666;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  transition: all 0.3s;
}

.tab-button:hover {
  color: #1890ff;
}

.tab-button.active {
  color: #1890ff;
  border-bottom-color: #1890ff;
  font-weight: 600;
}

.tabs-content {
  min-height: 300px;
}

.tab-panel {
  padding: 20px 0;
}

.detail-description {
  line-height: 1.8;
  color: #333;
}

.specs-table {
  width: 100%;
}

.specs-table table {
  width: 100%;
  border-collapse: collapse;
}

.specs-table tr {
  border-bottom: 1px solid #f0f0f0;
}

.specs-table td {
  padding: 12px;
}

.spec-label {
  width: 150px;
  color: #666;
  background: #f9f9f9;
}

.spec-value {
  color: #333;
}

.no-specs,
.no-reviews {
  text-align: center;
  padding: 40px;
  color: #999;
}

.reviews-section {
  padding: 20px 0;
}

.reviews-summary {
  margin-bottom: 30px;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
}

.rating-overview {
  display: flex;
  align-items: center;
  gap: 20px;
}

.rating-score {
  font-size: 48px;
  font-weight: 700;
  color: #ff5722;
}

.rating-stars {
  font-size: 20px;
  color: #ffc107;
}

.rating-count {
  color: #666;
  font-size: 14px;
}

.reviews-list {
  margin-top: 20px;
}

.review-item {
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.review-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.reviewer-name {
  font-weight: 600;
  color: #333;
}

.review-date {
  color: #999;
  font-size: 14px;
}

.review-rating {
  color: #ffc107;
  margin-bottom: 10px;
}

.review-content {
  color: #666;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .detail-content {
    flex-direction: column;
  }

  .product-images {
    flex: 1;
  }

  .main-image {
    height: 300px;
  }

  .action-buttons {
    flex-direction: column;
  }
}
</style>

