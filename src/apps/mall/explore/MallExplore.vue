<template>
  <div class="mall-explore">
    <!-- 顶部搜索栏 -->
    <div class="search-header">
      <div class="search-container">
        <div class="logo">
          <RouterLink to="/home">商城</RouterLink>
        </div>
        <div class="search-box">
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜索商品"
            class="search-input"
            @keyup.enter="handleSearch"
          />
          <button class="search-btn" @click="handleSearch">搜索</button>
        </div>
        <div class="user-actions">
          <RouterLink to="/user/login" class="action-link">登录</RouterLink>
          <RouterLink to="/user/register" class="action-link">注册</RouterLink>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 左侧分类导航 -->
      <div class="category-sidebar">
        <h3 class="category-title">商品分类</h3>
        <ul class="category-list">
          <li
            v-for="category in categories"
            :key="category.id"
            class="category-item"
            :class="{ active: selectedCategory === category.id }"
            @click="selectCategory(category.id)"
          >
            <span class="category-name">{{ category.name }}</span>
            <span class="category-count" v-if="category.count">({{ category.count }})</span>
          </li>
        </ul>
      </div>

      <!-- 右侧商品展示区 -->
      <div class="products-area">
        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div class="filter-left">
            <span class="filter-label">排序：</span>
            <button
              v-for="sort in sortOptions"
              :key="sort.value"
              class="sort-btn"
              :class="{ active: currentSort === sort.value }"
              @click="changeSort(sort.value)"
            >
              {{ sort.label }}
            </button>
          </div>
          <div class="filter-right">
            <span class="total-count">共找到 {{ totalProducts }} 件商品</span>
          </div>
        </div>

        <!-- 商品列表 -->
        <div class="products-grid" v-if="products.length > 0">
          <div
            v-for="product in products"
            :key="product.id"
            class="product-card"
            @click="goToDetail(product.id)"
          >
            <div class="product-image">
              <img :src="product.mainImage || '/placeholder.jpg'" :alt="product.name" />
              <div class="product-badge" v-if="product.isNew">新品</div>
              <div class="product-badge hot" v-if="product.isHot">热销</div>
            </div>
            <div class="product-info">
              <h3 class="product-name" :title="product.name">{{ product.name }}</h3>
              <div class="product-price">
                <span class="price">¥{{ product.price }}</span>
                <span class="original-price" v-if="product.originalPrice && product.originalPrice > product.price">
                  ¥{{ product.originalPrice }}
                </span>
              </div>
              <div class="product-meta">
                <span class="sales" v-if="product.sales">已售{{ product.sales }}件</span>
                <span class="rating" v-if="product.rating">
                  <span class="stars">★★★★★</span>
                  <span class="rating-score">{{ product.rating }}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div class="empty-state" v-else>
          <p>暂无商品</p>
        </div>

        <!-- 分页 -->
        <div class="pagination" v-if="totalPages > 1">
          <button
            class="page-btn"
            :disabled="currentPage === 1"
            @click="changePage(currentPage - 1)"
          >
            上一页
          </button>
          <span class="page-info">
            第 {{ currentPage }} / {{ totalPages }} 页
          </span>
          <button
            class="page-btn"
            :disabled="currentPage === totalPages"
            @click="changePage(currentPage + 1)"
          >
            下一页
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'

interface Category {
  id: number
  name: string
  count?: number
}

interface Product {
  id: number
  name: string
  price: number
  originalPrice?: number
  mainImage?: string
  sales?: number
  rating?: number
  isNew?: boolean
  isHot?: boolean
}

const router = useRouter()
const route = useRoute()

const searchKeyword = ref('')
const selectedCategory = ref<number | null>(null)
const currentSort = ref('default')
const currentPage = ref(1)
const pageSize = 20

const categories = ref<Category[]>([
  { id: 1, name: '全部商品', count: 1000 },
  { id: 2, name: '电子产品', count: 250 },
  { id: 3, name: '服装配饰', count: 180 },
  { id: 4, name: '家居用品', count: 150 },
  { id: 5, name: '美妆护肤', count: 120 },
  { id: 6, name: '食品饮料', count: 200 },
  { id: 7, name: '运动户外', count: 100 },
  { id: 8, name: '图书文娱', count: 80 }
])

const sortOptions = [
  { label: '默认', value: 'default' },
  { label: '价格从低到高', value: 'price_asc' },
  { label: '价格从高到低', value: 'price_desc' },
  { label: '销量', value: 'sales' },
  { label: '最新', value: 'newest' }
]

const products = ref<Product[]>([])
const totalProducts = ref(0)

const totalPages = computed(() => {
  return Math.ceil(totalProducts.value / pageSize)
})

// 加载商品列表
const loadProducts = async () => {
  try {
    // TODO: 调用实际的API获取商品列表
    // const params = {
    //   categoryId: selectedCategory.value,
    //   keyword: searchKeyword.value,
    //   sort: currentSort.value,
    //   page: currentPage.value,
    //   pageSize: pageSize
    // }
    // const response = await fetch(`/api/products?${new URLSearchParams(params)}`)
    // const data = await response.json()
    // products.value = data.list
    // totalProducts.value = data.total

    // 模拟数据
    const mockProducts: Product[] = []
    for (let i = 1; i <= pageSize; i++) {
      const id = (currentPage.value - 1) * pageSize + i
      mockProducts.push({
        id,
        name: `示例商品 ${id}`,
        price: Math.floor(Math.random() * 1000) + 50,
        originalPrice: Math.floor(Math.random() * 1500) + 100,
        mainImage: '/placeholder.jpg',
        sales: Math.floor(Math.random() * 10000),
        rating: parseFloat((Math.random() * 2 + 3).toFixed(1)),
        isNew: Math.random() > 0.7,
        isHot: Math.random() > 0.8
      })
    }
    products.value = mockProducts
    totalProducts.value = 200
  } catch (error) {
    console.error('加载商品列表失败:', error)
  }
}

// 选择分类
const selectCategory = (categoryId: number | null) => {
  selectedCategory.value = categoryId
  currentPage.value = 1
  loadProducts()
}

// 改变排序
const changeSort = (sort: string) => {
  currentSort.value = sort
  currentPage.value = 1
  loadProducts()
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  loadProducts()
}

// 改变页码
const changePage = (page: number) => {
  currentPage.value = page
  loadProducts()
  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// 跳转到商品详情
const goToDetail = (productId: number) => {
  router.push(`/user/mall/detail/${productId}`)
}

// 从路由参数初始化
onMounted(() => {
  const categoryId = route.query.category as string
  const keyword = route.query.keyword as string
  
  if (categoryId) {
    const id = parseInt(categoryId)
    if (!isNaN(id)) {
      selectedCategory.value = id
    }
  }
  if (keyword) {
    searchKeyword.value = keyword
  }
  
  loadProducts()
})
</script>

<style scoped>
.mall-explore {
  min-height: 100vh;
  background: #f5f5f5;
}

/* 搜索头部 */
.search-header {
  background: #fff;
  border-bottom: 1px solid #e5e5e5;
  padding: 15px 0;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.search-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.logo a {
  font-size: 24px;
  font-weight: 700;
  color: #ff5722;
  text-decoration: none;
}

.search-box {
  flex: 1;
  display: flex;
  max-width: 600px;
}

.search-input {
  flex: 1;
  padding: 10px 15px;
  border: 2px solid #ff5722;
  border-right: none;
  border-radius: 4px 0 0 4px;
  font-size: 14px;
  outline: none;
}

.search-btn {
  padding: 10px 30px;
  background: #ff5722;
  color: white;
  border: none;
  border-radius: 0 4px 4px 0;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.search-btn:hover {
  background: #e64a19;
}

.user-actions {
  display: flex;
  gap: 15px;
}

.action-link {
  color: #666;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s;
}

.action-link:hover {
  color: #ff5722;
}

/* 主要内容区域 */
.main-content {
  max-width: 1200px;
  margin: 20px auto;
  padding: 0 20px;
  display: flex;
  gap: 20px;
}

/* 左侧分类 */
.category-sidebar {
  width: 200px;
  background: white;
  border-radius: 4px;
  padding: 15px;
  height: fit-content;
  position: sticky;
  top: 80px;
}

.category-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 15px;
  color: #333;
  padding-bottom: 10px;
  border-bottom: 2px solid #ff5722;
}

.category-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.category-item {
  padding: 12px 10px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.category-item:hover {
  background: #f5f5f5;
  color: #ff5722;
}

.category-item.active {
  background: #fff3e0;
  color: #ff5722;
  font-weight: 600;
}

.category-name {
  font-size: 14px;
}

.category-count {
  font-size: 12px;
  color: #999;
}

/* 商品展示区 */
.products-area {
  flex: 1;
  background: white;
  border-radius: 4px;
  padding: 20px;
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 15px;
  border-bottom: 1px solid #e5e5e5;
  margin-bottom: 20px;
}

.filter-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-label {
  font-size: 14px;
  color: #666;
}

.sort-btn {
  padding: 6px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.3s;
}

.sort-btn:hover {
  border-color: #ff5722;
  color: #ff5722;
}

.sort-btn.active {
  background: #ff5722;
  color: white;
  border-color: #ff5722;
}

.total-count {
  font-size: 14px;
  color: #666;
}

/* 商品网格 */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.product-card {
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  background: white;
}

.product-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.product-image {
  position: relative;
  width: 100%;
  height: 200px;
  background: #f5f5f5;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 8px;
  background: #ff5722;
  color: white;
  font-size: 12px;
  border-radius: 4px;
}

.product-badge.hot {
  background: #ff9800;
}

.product-info {
  padding: 15px;
}

.product-name {
  font-size: 14px;
  color: #333;
  margin: 0 0 10px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  height: 20px;
}

.product-price {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
}

.price {
  font-size: 18px;
  font-weight: 700;
  color: #ff5722;
}

.original-price {
  font-size: 14px;
  color: #999;
  text-decoration: line-through;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #999;
}

.stars {
  color: #ffc107;
  font-size: 12px;
}

.rating-score {
  margin-left: 5px;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  padding: 20px 0;
}

.page-btn {
  padding: 8px 20px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.page-btn:hover:not(:disabled) {
  border-color: #ff5722;
  color: #ff5722;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .main-content {
    flex-direction: column;
  }

  .category-sidebar {
    width: 100%;
    position: static;
  }

  .category-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .category-item {
    padding: 8px 12px;
  }

  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 15px;
  }

  .search-container {
    flex-wrap: wrap;
  }

  .search-box {
    order: 3;
    width: 100%;
    max-width: 100%;
  }
}
</style>

