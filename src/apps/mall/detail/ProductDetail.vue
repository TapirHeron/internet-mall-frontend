<template xmlns="http://www.w3.org/1999/html">
  <div class="jd-mall-container">
    <!-- 1. 顶部搜索与工具栏 (与商品列表页保持一致) -->
    <div class="jd-header-bar">
      <div class="w-1200 search-row">
        <RouterLink to="/mall/products" class="logo-text">91商城</RouterLink>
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
    
    <!-- 2. 分类导航栏 (与商品列表页保持一致) -->
    <div class="category-nav">
      <div class="w-1200">
        <RouterLink to="/mall/products" class="all-category-title">
          <span>全部商品分类</span>
        </RouterLink>
        <div class="category-list">
          <RouterLink to="/mall/products" class="category-item">首页</RouterLink>
          <RouterLink to="/mall/products" class="category-item">热销商品</RouterLink>
          <RouterLink to="/mall/products" class="category-item">新品上架</RouterLink>
          <RouterLink to="/mall/products" class="category-item">限时特价</RouterLink>
        </div>
      </div>
    </div>
    
    <!-- 3. 商品详情内容 -->
    <div class="product-detail w-1200">
      <!-- 面包屑导航 -->
      <div class="detail-header">
        <div class="breadcrumb">
          <RouterLink to="/mall/products">商城</RouterLink>
          <span class="separator">/</span>
          <span>{{ product?.categoryName || '商品详情' }}</span>
          <span class="separator">/</span>
          <span>{{ product?.productName || '加载中...' }}</span>
        </div>
      </div>
    <!-- 商品主要内容区域 -->
    <div class="detail-content" v-if="product">
      <!-- 左侧商品图片 -->
      <div class="product-images">
        <div class="main-image">
          <img :src="currentImage || product.mainImage || '/placeholder.jpg'" :alt="product.productName" />
        </div>
        <div class="thumbnail-list" v-if="product.imagesJson && product.imagesJson.length > 0">
          <div
            v-for="(img, index) in product.imagesJson"
            :key="index"
            class="thumbnail"
            :class="{ active: currentImage === img }"
            @click="currentImage = img"
          >
            <img :src="img" :alt="`${product.productName} - 图片${index + 1}`" />
          </div>
        </div>
      </div>

      <!-- 右侧商品信息 -->
      <div class="product-info">
        <h1 class="product-title">{{ product.productName }}</h1>
        <div class="product-subtitle" v-if="product.subTitle">{{ product.subTitle }}</div>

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
          <div class="attribute-item" v-if="product.brandName">
            <span class="label">品牌：</span>
            <span class="value">{{ product.brandName }}</span>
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

        <!-- 用户评价 -->
        <div v-show="activeTab === 'reviews'" class="tab-panel">
          <div class="reviews-section">
            <!-- 新增评论表单 -->
            <div class="add-review-section">
              <h3>发表评价</h3>
              <div class="review-form">
                <div class="rating-selector">
                  <label>评分：</label>
                  <div class="stars">
                    <span
                      v-for="star in 5"
                      :key="star"
                      class="star"
                      :class="{ active: star <= newReviewRating }"
                      @click="newReviewRating = star"
                    >
                      ★
                    </span>
                    <span class="rating-text">{{ newReviewRating }}星</span>
                  </div>
                </div>
                <textarea
                  v-model="newReviewContent"
                  placeholder="请分享您的购买体验，对商品的评价等..."
                  class="review-textarea"
                  :maxlength="500"
                ></textarea>
                <div class="review-form-footer">
                  <span class="char-count">{{ newReviewContent.length }}/500</span>
                  <button
                    class="submit-review-btn"
                    @click="submitReview"
                    :disabled="!newReviewContent.trim() || submittingReview"
                  >
                    {{ submittingReview ? '提交中...' : '提交评价' }}
                  </button>
                </div>
              </div>
            </div>

            <div class="reviews-summary">
              <div class="rating-overview">
                <div class="rating-score">{{ (product?.rating || 0).toFixed(1) }}</div>
                <div class="rating-stars">
                  <span v-for="star in 5" :key="star" class="star">
                    {{ star <= product?.rating ? '★' : '☆' }}
                  </span>
                </div>
                <div class="rating-count">共{{ product?.reviewCount || 0 }}条评价</div>
              </div>
            </div>

            <div class="reviews-list" v-if="reviews && reviews.length > 0">
              <div v-for="review in reviews" :key="review.reviewId" class="review-item">
                <div class="review-header">
                  <span class="reviewer-name">{{ review.userName || '匿名用户' }}</span>
                  <span class="review-date">{{ formatDate(review.createTime) }}</span>

                  <!-- 评论操作按钮（仅对自己创建的评论显示） -->
                  <div class="review-actions" v-if="review.selfCreated">
                    <button
                      class="action-btn edit-btn"
                      @click="startEditReview(review)"
                      v-if="!isEditing || editingReviewId !== review.reviewId"
                    >
                      编辑
                    </button>
                    <button
                      class="action-btn delete-btn"
                      @click="confirmDeleteReview(review.reviewId)"
                      v-if="!isEditing || editingReviewId !== review.reviewId"
                    >
                      删除
                    </button>
                    <button
                      class="action-btn save-btn"
                      @click="saveEditedReview(review)"
                      v-if="isEditing && editingReviewId === review.reviewId"
                    >
                      保存
                    </button>
                    <button
                      class="action-btn cancel-btn"
                      @click="cancelEditReview"
                      v-if="isEditing && editingReviewId === review.reviewId"
                    >
                      取消
                    </button>
                  </div>
                </div>

                <!-- 评论内容区域（编辑状态/显示状态） -->
                <div v-if="!isEditing || editingReviewId !== review.reviewId" class="review-content">
                  {{ review.content }}
                </div>

                <!-- 编辑区域 -->
                <div v-if="isEditing && editingReviewId === review.reviewId" class="review-edit-form">
                  <div class="rating-selector">
                    <label>评分：</label>
                    <div class="stars">
                      <span
                        v-for="star in 5"
                        :key="star"
                        class="star"
                        :class="{ active: star <= editingRating }"
                        @click="editingRating = star"
                      >
                        ★
                      </span>
                      <span class="rating-text">{{ editingRating }}星</span>
                    </div>
                  </div>
                  <textarea
                    v-model="editingContent"
                    class="edit-textarea"
                    :maxlength="500"
                  ></textarea>
                  <div class="edit-char-count">{{ editingContent.length }}/500</div>
                </div>

                <div class="review-rating">
                  <span v-for="star in 5" :key="star" class="star">
                    {{ star <= review.rating ? '★' : '☆' }}
                  </span>
                  <span class="rating-value">({{ review.rating || 0 }}星)</span>
                </div>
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
import { ref, onMounted, computed } from 'vue'
import { useRoute, RouterLink, useRouter } from 'vue-router'
import { IHttpResponse } from '@/types/interface'
import { BusinessCode } from '@/constants/response'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { useHttp } from '@/shared/composables/useHttp'
import { Product } from '@/types/product'
import { ReviewVo } from '@/types/product'
import UserAvatar from '@shared/components/UserAvatar.vue'

const route = useRoute()
const router = useRouter()
const http = useHttp()
const product = ref<Product | null>(null)
const quantity = ref(1)
const currentImage = ref<string>('')
const activeTab = ref('detail')
const reviews = ref<ReviewVo[]>([])
const newReviewContent = ref('')
const submittingReview = ref(false)
const searchKey = ref('')
// 评论编辑相关变量
const isEditing = ref(false)
const editingReviewId = ref<number | null>(null)
const editingContent = ref('')

// 评分相关变量
const newReviewRating = ref(5) // 新评价的默认评分
const editingRating = ref(5)   // 编辑时的评分

// 搜索处理
const handleSearch = () => {
  if (searchKey.value.trim()) {
    router.push({
      path: '/mall/products',
      query: { key: searchKey.value.trim() }
    })
  } else {
    router.push('/mall/products')
  }
}

const tabs = computed(() => [
  { key: 'detail', label: '商品详情' },
  {
    key: 'reviews',
    label: reviews.value?.length === 0 ? '暂无评价' : `用户评价(共${reviews.value.length}条)`
  }
])

// 加载商品详情
const loadProductDetail = () => {
  const productId = route.params.productId as string
  if (!productId) {
    console.error('商品ID不存在')
    return
  }

  http.request({
    url: http.adornUrl(`/product/products/info/${productId}`)
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      return response.data
    }
    throw new Error('请求失败')
  }).then((data: any) => {
    if (!data.product) {
      throw new Error('商品信息不存在')
    }
    product.value = data.product as Product
    if (product.value.mainImage) {
      currentImage.value = product.value.mainImage
    } else if (product.value.imagesJson && product.value.imagesJson.length > 0) {
      currentImage.value = product.value.imagesJson[0]
    }
    // 加载评价数据
    loadReviews()
  }).catch((error: Error) => {
    ElMessage.error(error.message)
  })
}

// 提交评论方法
const submitReview = () => {
  if (!newReviewContent.value.trim()) {
    ElMessage.warning('请输入评价内容')
    return
  }

  if (!product.value) {
    ElMessage.error('商品信息加载中，请稍后再试')
    return
  }

  submittingReview.value = true

  http.request({
    url: http.adornUrl('/product/reviews/submit'),
    method: 'post',
    data: {
      productId: product.value.productId,
      content: newReviewContent.value.trim(),
      rating: newReviewRating.value  // 添加评分
    }
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      ElMessage.success('评价提交成功')
      // 重置表单
      newReviewContent.value = ''
      newReviewRating.value = 5  // 重置为默认评分
      // 重新加载评价列表
      loadReviews()
      // 重新加载商品信息
      loadProductDetail()
      return
    }
    throw new Error(response?.msg || '提交失败')
  }).catch((err: Error) => {
    ElMessage.error(err.message || '网络异常，请稍后再试')
  }).finally(() => {
    submittingReview.value = false
  })
}

// 开始编辑评论
const startEditReview = (review: ReviewVo) => {
  isEditing.value = true
  editingReviewId.value = review.reviewId
  editingContent.value = review.content
  editingRating.value = review.rating || 5  // 设置编辑时的评分
}

// 保存编辑的评论
const saveEditedReview = (review: ReviewVo) => {
  if (!editingContent.value.trim()) {
    ElMessage.warning('评论内容不能为空')
    return
  }

  http.request({
    url: http.adornUrl('/product/reviews/update'),
    method: 'put',
    data: {
      reviewId: review.reviewId,
      content: editingContent.value.trim(),
      rating: editingRating.value  // 添加评分
    }
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      ElMessage.success('评论更新成功')
      // 退出编辑状态
      cancelEditReview()
      // 重新加载评论列表
      loadReviews()
      return
    }
    throw new Error(response?.msg || '更新失败')
  }).catch((err: Error) => {
    ElMessage.error(err.message || '网络异常，请稍后再试')
  })
}

// 取消编辑
const cancelEditReview = () => {
  isEditing.value = false
  editingReviewId.value = null
  editingContent.value = ''
}

// 确认删除评论
const confirmDeleteReview = (reviewId: number) => {
  ElMessageBox.confirm(
    '确定要删除这条评论吗？',
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    deleteReview(reviewId)
  }).catch(() => {
    // 用户取消删除
    ElMessage.info('已取消删除')
  })
}

// 删除评论
const deleteReview = (reviewId: number) => {
  http.request({
    url: http.adornUrl(`/product/reviews/delete`),
    method: 'post',
    data: [reviewId]
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      ElMessage.success('评论删除成功')
      // 重新加载评论列表
      loadReviews()
      return
    }
    throw new Error(response?.msg || '删除失败')
  }).catch((err: Error) => {
    ElMessage.error(err.message || '网络异常，请稍后再试')
  })
}

// 加载评价数据
const loadReviews = () => {
  http.request({
    url: http.adornUrl(`/product/reviews/list/${route.params.productId}`)
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      return response.data
    }
    throw new Error('请求失败')
  }).then((data: any) => {
    reviews.value = data.data as ReviewVo[]
  }).catch((error: Error) => {
    ElMessage.error(error.message)
  })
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

  const cartItem = {
    productId: product.value?.productId,
    productName: product.value?.productName,
    productImage: product.value?.mainImage || `https://via.placeholder.com/220x220/f4f4f4/666?text=Product-${product.value?.productId}`,
    productPrice: product.value?.price,
    quantity: 1, // 默认添加数量为1
    isChecked: 1 // 默认选中状态
  }

  http.request({
    url: http.adornUrl('/cart/cart/save'),
    method: 'post',
    data: http.adornData(cartItem)
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      ElMessage.success(`已将 "${product.value?.productName}" 加入购物车`)
      loadProductDetail()
      return
    }
    throw new Error(response?.msg || '添加失败')
  }).catch((err: Error) => {
    ElMessage.error(err.message || '网络异常，请稍后再试')
  })
}

// 立即购买
const buyNow = () => {
  if (!product.value) return

  // TODO: 跳转到支付页面
  console.log('立即购买:', {
    productId: product.value.productId,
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
/* 用户头像位置样式 */
.user-avatar-position {
  position: absolute;
  right: 190px;
  top: 10px;
}


/* 响应式调整 */
@media (max-width: 768px) {
  .user-avatar-position {
    right: 10px;
    top: 5px;
  }
}


.add-review-section h3 {
  margin: 0 0 15px 0;
  font-size: 18px;
  color: #333;
}

.review-form {
  position: relative;
}

.review-textarea {
  width: 100%;
  height: 120px;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
  box-sizing: border-box;
}

.review-textarea:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.review-form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.char-count {
  font-size: 12px;
  color: #999;
}

.submit-review-btn {
  padding: 8px 20px;
  background: #1890ff;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.submit-review-btn:hover:not(:disabled) {
  background: #40a9ff;
}

.submit-review-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.rating-selector {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.rating-selector label {
  font-weight: 600;
  color: #333;
}

.stars {
  display: flex;
  align-items: center;
  gap: 2px;
}

.star {
  font-size: 24px;
  color: #ddd;
  cursor: pointer;
  transition: color 0.2s;
}

.star:hover,
.star.active {
  color: #ffc107;
}

.rating-text {
  margin-left: 10px;
  color: #666;
  font-size: 14px;
}

/* 与商品列表页保持一致的基础样式 */
* { box-sizing: border-box; }
.jd-mall-container {
  background-color: #f4f4f4;
  min-height: 100vh;
  font-family: "Microsoft YaHei", tahoma, arial, sans-serif;
  color: #666;
  padding-bottom: 40px;
}
.w-1200 { width: 1200px; margin: 0 auto; }

/* 头部搜索栏 (与商品列表页一致) */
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
  right: max(20px, calc((100% - 1200px) / 2));
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
  display: flex;
  align-items: center;
}
.logo-text { 
  font-size: 36px; 
  font-weight: bold; 
  color: #e4393c; 
  margin-right: 60px; 
  cursor: pointer; 
  text-decoration: none; 
  display: inline-block;
}
.logo-text:hover { opacity: 0.8; }
.search-input-group { 
  display: flex; 
  flex: 1; 
  max-width: 600px; 
  min-width: 600px;
  border: 2px solid #e4393c; 
}
.jd-input { flex: 1; border: none; padding: 8px 10px; outline: none; height: 36px; }
.jd-search-btn { background: #e4393c; color: #fff; border: none; width: 80px; font-size: 16px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px; transition: background 0.3s; }
.jd-search-btn:hover { background: #cd2a2c; }

/* 分类导航栏 (与商品列表页一致) */
.category-nav {
  background: #e3393c;
  color: #fff;
  padding: 10px 0;
  position: relative;
  z-index: 100;
}
.category-nav .w-1200 {
  display: flex;
}
.all-category-title {
  width: 200px;
  height: 40px;
  line-height: 40px;
  text-align: center;
  background: #cd2a2c;
  font-weight: bold;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 0.3s;
  text-decoration: none;
  color: #fff;
}
.all-category-title:hover {
  background: #b82528;
}
.category-list {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  position: relative;
}
.category-item {
  position: relative;
  padding: 0 15px;
  height: 40px;
  line-height: 40px;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
  color: #fff;
  font-size: 14px;
}
.category-item:hover {
  background: #cd2a2c;
}

.product-detail {
  background: #fff;
  padding: 20px;
  margin-top: 10px;
  border-radius: 4px;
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
/* 商品总评分星星样式 - 固定黄色，hover不变色 */
.rating-stars .star {
  font-size: 20px;
  color: #ffc107; /* 固定黄色 */
  cursor: default; /* 禁用鼠标指针变化 */
}

.rating-stars .star:hover {
  color: #ffc107; /* hover时保持黄色不变 */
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
  position: relative;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 10px;
}
/* 用户评论中的星星样式 - 固定黄色，hover不变色 */
.review-rating .star {
  font-size: 16px;
  color: #ffc107; /* 固定黄色 */
  cursor: default; /* 禁用鼠标指针变化 */
}

.review-rating .star:hover {
  color: #ffc107; /* hover时保持黄色不变 */
}


.rating-value {
  margin-left: 5px;
  color: #666;
  font-size: 14px;
}

.review-content {
  color: #666;
  line-height: 1.6;
}

/* 评论操作按钮样式 */
.review-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 4px 8px;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.action-btn:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.edit-btn {
  color: #1890ff;
  border-color: #1890ff;
}

.delete-btn {
  color: #ff4d4f;
  border-color: #ff4d4f;
}

.save-btn {
  color: #52c41a;
  border-color: #52c41a;
}

.cancel-btn {
  color: #666;
  border-color: #ccc;
}

/* 评论编辑表单样式 */
.review-edit-form {
  margin-bottom: 15px;
}

.edit-textarea {
  width: 100%;
  height: 100px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
  box-sizing: border-box;
}

.edit-textarea:focus {
  outline: none;
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.edit-char-count {
  text-align: right;
  font-size: 12px;
  color: #999;
  margin-top: 5px;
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
