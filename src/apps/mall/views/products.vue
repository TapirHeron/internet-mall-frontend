<template>
  <div class="jd-mall-container">
    <div class="jd-header-bar">
      <div class="w-1200 search-row">
        <div class="logo-text">一飞商城</div>
        <div class="search-input-group">
          <input
            v-model="dataForm.key"
            @keyup.enter="getDataList()"
            placeholder="请输入商品名称"
            class="jd-input"
          />
          <button @click="getDataList()" class="jd-search-btn">
            <el-icon><Search /></el-icon> 搜索
          </button>
        </div>
      </div>
      <div class="user-avatar-container">
        <UserAvatar></UserAvatar>
      </div>
    </div>

    <!-- 1. 分类栏 -->
    <div class="w-1200 category-nav">
      <div class="category-container">
        <div class="all-category">
          <span class="all-category-text">全部商品分类</span>
          <div class="category-panel" v-show="showAllCategoryPanel">
            <div
              v-for="category in categoryTree"
              :key="category.categoryId"
              class="category-item"
              @mouseenter="expandedCategory = category.categoryId"
              @mouseleave="expandedCategory = null"
            >
              <div class="category-name">
                <span>{{ category.categoryName }}</span>
                <el-icon><ArrowRight /></el-icon>
              </div>
              <!-- 二级分类下拉 -->
              <div
                class="sub-category-panel"
                v-show="expandedCategory === category.categoryId"
              >
                <div
                  v-for="subCategory in category.children"
                  :key="subCategory.categoryId"
                  class="sub-category-item"
                  @click="selectCategory(subCategory)"
                >
                  {{ subCategory.categoryName }}
                </div>
                <div v-if="!category.children || category.children.length === 0" class="no-sub-category">
                  暂无子分类
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="category-list">
          <div
            class="nav-category-item"
            :class="{ active: dataForm.categoryId === null }"
            @click="selectCategory(null)"
          >
            全部
          </div>
          <div
            v-for="category in categoryTree"
            :key="category.categoryId"
            class="nav-category-item"
            :class="{ active: dataForm.categoryId === category.categoryId }"
            @click="selectCategory(category)"
          >
            {{ category.categoryName }}
          </div>
        </div>
      </div>
    </div>

    <!-- 2. 筛选排序栏 -->
    <div class="w-1200 filter-bar">
      <div class="filter-group">
        <span
          class="f-item"
          :class="{ active: currentSortField === 'createTime' }"
          @click="sortProducts('createTime')"
        >
          综合 {{ getSortIcon('createTime') }}
        </span>
        <span
          class="f-item"
          :class="{ active: currentSortField === 'saleCount' }"
          @click="sortProducts('saleCount')"
        >
          销量 {{ getSortIcon('saleCount') }}
        </span>
        <span
          class="f-item price-item"
          :class="{ active: currentSortField === 'price' }"
          @click="sortProducts('price')"
        >
          价格 {{ getSortIcon('price') }}
        </span>
      </div>
      <div class="top-page-info">
        共 <span>{{ dataList.length }}</span> 件商品
      </div>
    </div>

    <!-- 3. 商品列表展示区域 (核心改造点：Table -> Grid) -->
    <div class="w-1200 goods-list" v-loading="dataListLoading">
      <!-- 如果没有数据 -->
      <el-empty v-if="dataList.length === 0 && !dataListLoading" description="暂无商品"></el-empty>

      <!-- 商品卡片循环 -->
      <div
        v-for="item in dataList"
        :key="item.productId"
        class="gl-item"
        @click="goToDetail(item)"
      >
        <div class="gl-i-wrap">
          <!-- 图片 (由于接口未提供图片，这里使用占位符，实际请替换为 item.picUrl) -->
          <div class="p-img">
            <a href="javascript:" target="_blank">
              <img :src="item.mainImage || `https://m.360buyimg.com/babel/jfs/t20280615/318148/22/9216/14627/684fdc85Fa154b4e0/0742847dfed41e81.png`"
                   :alt="item.productName"
                   width="220"
                   height="220" />
            </a>
          </div>

          <!-- 价格 -->
          <div class="p-price">
            <strong><em>¥</em><i>{{ item.price }}</i></strong>
          </div>

          <!-- 标题 -->
          <div class="p-name">
            <a href="javascript:" :title="item.productName">
              <span class="p-tag" v-if="item.isPublished === 1">自营</span>
              <span v-html="highlightKeyword(item.productName)"></span>
            </a>
          </div>

          <!-- 评价/销量 -->
          <div class="p-commit">
            <strong>{{ item.reviewCount || 0 }}+</strong> 条评价
          </div>

          <!-- 店铺/品牌 -->
          <div class="p-shop">
            <span class="shop-name">品牌: {{ item.brandName }} 旗舰店</span>
          </div>

          <!-- 底部图标 -->
          <div class="p-icons">
            <i class="goods-icons">京东物流</i>
            <i class="goods-icons icon-new" v-if="item.stock > 0">有货</i>
            <i class="goods-icons" v-else style="color:#ccc;border-color:#ccc">无货</i>
          </div>

          <!-- 悬浮操作按钮 -->
          <div class="p-operate">
            <a href="javascript:" class="p-o-btn focus"><i>❤</i> 关注</a>
          </div>
        </div>
      </div>
    </div>

    <!-- 4. 分页组件 (保持原有逻辑，样式微调) -->
    <div class="w-1200 bottom-page">
      <el-pagination
        @size-change="sizeChangeHandle"
        @current-change="currentChangeHandle"
        :current-page="pageIndex"
        :page-sizes="[20, 40, 60]"
        :page-size="pageSize"
        :total="totalPage"
        layout="prev, pager, next, jumper, total"
        background
      >
      </el-pagination>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Search,
  ArrowRight
} from '@element-plus/icons-vue'
import { useHttp } from '@/shared/composables/useHttp'
import { IHttpResponse, IPageResponseBody } from '@/types/interface'
import { useRouter } from 'vue-router'
import { BusinessCode } from '@/constants/response'
import { Product } from '@/types/product'
import UserAvatar from '@/shared/components/UserAvatar.vue'
const http = useHttp()
const router = useRouter()

// 搜索表单
const dataForm = reactive({
  key: '',
  categoryId: null as number | null,
  sortField: 'createTime', // 排序字段
  sortOrder: 'desc' // 排序顺序
})
// 排序相关变量
const currentSortField = ref('createTime')
const currentSortOrder = ref('desc')

// 数据列表相关
const dataList = ref<Product[]>([])
const pageIndex = ref(1)
const pageSize = ref(20) // 电商页面通常每页展示更多
const totalPage = ref(0)
const dataListLoading = ref(false)
// 分类数据
const categoryTree = ref<Category[]>([])
const expandedCategory = ref<number | null>(null)
const showAllCategoryPanel = ref(false)

// 分类接口定义
interface Category {
  categoryId: number
  categoryName: string
  parentId: number
  level: number
  sortOrder: number
  createTime: string
  children?: Category[]
  isDelete?: number
}

// 选择分类方法
const selectCategory = (category: Category | null) => {
  if (category) {
    dataForm.categoryId = category.categoryId
  } else {
    dataForm.categoryId = null
  }
  // 重置页码为第一页
  pageIndex.value = 1
  // 重新获取数据
  getDataList()
  // 隐藏分类面板
  showAllCategoryPanel.value = false
  expandedCategory.value = null
}

// 排序方法
const sortProducts = (field: string) => {
  // 如果点击同一字段，则切换升序/降序
  if (currentSortField.value === field) {
    currentSortOrder.value = currentSortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    // 如果点击不同字段，默认为降序
    currentSortField.value = field
    currentSortOrder.value = 'desc'
  }

  // 更新dataForm中的排序参数
  dataForm.sortField = currentSortField.value
  dataForm.sortOrder = currentSortOrder.value

  // 重置页码为第一页
  pageIndex.value = 1

  // 重新获取数据
  getDataList()
}

// 获取排序图标
const getSortIcon = (field: string) => {
  if (currentSortField.value !== field) {
    return '↕️' // 未排序状态
  }
  return currentSortOrder.value === 'asc' ? '↑' : '↓'
}

// 获取分类数据
const getCategoryTree = () => {
  http.request({
    url: http.adornUrl('/product/productcategory/list/tree'),
    method: 'get'
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      categoryTree.value = response.data?.tree || []
    } else {
      throw new Error(response?.msg || '获取分类数据失败')
    }
  }).catch((error: Error) => {
    ElMessage.error(error.message)
  })
}

const goToDetail = (item: any) => {
  router.push({
    name: 'ProductDetail',
    params: {
      productId: item.productId
    }
  })
}
// 获取数据列表 (逻辑保持不变)
const getDataList = () => {
  dataListLoading.value = true
  http.request({
    url: http.adornUrl('/product/products/list'),
    method: 'get',
    params: http.adornParams({
      'page': pageIndex.value,
      'limit': pageSize.value,
      'key': dataForm.key,
      'categoryId': dataForm.categoryId,
      'sortField': dataForm.sortField,  // 添加排序字段
      'sortOrder': dataForm.sortOrder   // 添加排序顺序
    })
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      return response.data
    }
    // 模拟空数据或错误处理
    dataList.value = []
    totalPage.value = 0
    throw new Error('获取数据失败')
  }).then((data: IPageResponseBody) => {
    if(data && data.page) {
      dataList.value = data.page.records || []
      totalPage.value = data.page.total == null ? 0 : data.page.total
    }
  }).catch((error: Error) => {
    ElMessage.error(error.message)
  }).finally(() => {
    dataListLoading.value = false
  })
}

// 关键词高亮辅助函数
const highlightKeyword = (str: string) => {
  if (!dataForm.key) return str;
  const reg = new RegExp(dataForm.key, 'gi');
  return str.replace(reg, (match) => `<font style="color:#e4393c">${match}</font>`);
}

// 分页处理
const sizeChangeHandle = (val: number) => {
  pageSize.value = val
  pageIndex.value = 1
  getDataList()
}

const currentChangeHandle = (val: number) => {
  pageIndex.value = val
  getDataList()
}

// 初始化
onMounted(() => {
  const searchQuery = router.currentRoute.value.query
  if (searchQuery && searchQuery.key) {
    const key = Array.isArray(searchQuery.key)
      ? (searchQuery.key.find(item => item != null) || '')
      : searchQuery.key
    dataForm.key = key != null ? String(key) : ''
  }
  getCategoryTree()
  getDataList()
})

// 处理用户下拉菜单命令
const handleUserCommand = (command: string) => {
  switch (command) {
    case 'userInfo':
      //TODO 跳转到用户信息页面(未实现)
      router.push('/user/profile')
      break
    case 'myOrders':
      // 这里可以跳转到订单页面，暂时用购物车页面代替
      router.push('/user/cart')
      break
    case 'logout':
      http.request({
        url: http.adornUrl('/authentication/authenticate/logout'),
        method: 'post',
        data: {}
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          ElMessage.success('退出登录成功')
          // 模拟注销成功，这里应该清除用户认证信息并跳转到登录页
          router.push('/user/login')
          return
        }
        throw new Error('退出登录失败')
      }).catch((error: Error) => {
        ElMessage.error(error.message)
      })
      break
    default:
      break
  }
}
</script>

<style scoped>
/* 全局样式补充：先定义w-1200居中样式（原有缺失） */
.w-1200 {
  width: 1200px;
  margin: 0 auto; /* 让主体内容居中 */
  box-sizing: border-box;
}

/* 全局容器优化：统一背景色，避免页面杂乱 */
.jd-mall-container {
  background-color: #f5f5f5; /* 电商常用浅灰背景，突出白色商品卡片 */
  min-height: 100vh; /* 让容器占满视口高度 */
  padding-bottom: 50px; /* 底部留白，避免分页贴底 */
}

/* 1. 头部样式优化：布局更合理，视觉更醒目 */
.jd-header-bar {
  background-color: #ffffff; /* 头部白色背景，与主体区分 */
  border-bottom: 2px solid #e4393c; /* 底部红色边框，提升品牌辨识度 */
  padding: 10px 0; /* 上下内边距，让头部更饱满 */
  position: sticky; /* 头部粘性定位，滚动时不消失，提升体验 */
  top: 0;
  z-index: 999; /* 确保头部在最上层 */
  box-shadow: 0 2px 4px rgba(0,0,0,0.05); /* 轻微阴影，提升层次感 */
}

.search-row {
  display: flex;
  align-items: center; /* 让logo和搜索框垂直居中 */
  justify-content: space-between;
  position: relative;
}

.logo-text {
  font-size: 24px; /* 放大logo字体 */
  font-weight: 700;
  color: #e4393c; /* 红色logo，符合电商视觉习惯 */
  letter-spacing: 2px; /* 字间距，更醒目 */
}

/* 搜索框组样式优化：布局更紧凑 */
.search-input-group {
  display: flex;
  align-items: center;
  width: 500px; /* 固定搜索框宽度，更规整 */
  margin: 0 auto; /* 让搜索框水平居中（调整布局后更美观） */
}

.jd-input {
  flex: 1;
  height: 38px; /* 统一高度 */
  padding: 0 15px;
  border: 2px solid #e4393c; /* 红色边框，与按钮呼应 */
  border-right: none; /* 去掉与按钮的重合边框 */
  border-radius: 3px 0 0 3px; /* 左圆角 */
  outline: none;
  font-size: 14px;
  box-sizing: border-box;
}

.jd-input::placeholder {
  color: #999; /* 占位符灰色，更柔和 */
}

.jd-search-btn {
  height: 38px; /* 与输入框等高 */
  padding: 0 20px;
  background-color: #e4393c;
  color: #ffffff;
  border: none;
  border-radius: 0 3px 3px 0; /* 右圆角 */
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px; /* 图标与文字间距 */
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.jd-search-btn:hover {
  background-color: #c8102e; /*  hover深色，提升交互体验 */
}

/* 用户头像容器布局 */
.user-avatar-container {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

/* 2. 分类导航栏样式微调：更精致 */
.category-nav {
  background: #fff;
  margin: 15px auto; /* 上下间距增大，与头部/筛选栏区分 */
  border: 1px solid #eee;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  border-radius: 3px; /* 轻微圆角，更柔和 */
  padding: 0;
  height: 42px; /* 统一高度，更规整 */
}

.category-container {
  display: flex;
  align-items: center;
  position: relative;
  height: 100%; /* 继承父容器高度 */
}

.all-category {
  position: relative;
  width: 200px;
  height: 100%; /* 继承父容器高度 */
  line-height: 42px; /* 垂直居中 */
  background: #e4393c;
  color: #fff;
  text-align: center;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  border-radius: 2px 0 0 2px; /* 左圆角 */
}

.category-panel {
  position: absolute;
  top: 42px; /* 对应分类栏高度 */
  left: 0;
  width: 200px;
  background: #fff;
  border: 1px solid #e4393c;
  border-top: none;
  box-shadow: 0 2px 5px rgba(0,0,0,0.1);
  z-index: 100;
  padding: 10px 0;
  max-height: 400px;
  overflow-y: auto;
  border-radius: 0 0 3px 3px; /* 下圆角 */
}

/* 分类列表样式微调 */
.category-list {
  flex: 1;
  display: flex;
  padding-left: 20px;
  overflow-x: auto;
  white-space: nowrap;
  -ms-overflow-style: none;
  scrollbar-width: none;
  height: 100%; /* 继承父容器高度 */
}

.nav-category-item {
  padding: 0 20px;
  height: 100%; /* 继承父容器高度 */
  line-height: 42px; /* 垂直居中 */
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 2px solid transparent;
  font-size: 14px;
}

/* 3. 筛选排序栏样式优化：布局更清晰，视觉更整洁 */
.filter-bar {
  background-color: #ffffff; /* 白色背景，与主体区分 */
  border: 1px solid #eee;
  border-radius: 3px;
  padding: 12px 20px; /* 内边距，更饱满 */
  margin: 0 auto 15px; /* 上下间距，与分类/商品列表区分 */
  display: flex;
  justify-content: space-between; /* 左右分布，更合理 */
  align-items: center;
  box-shadow: 0 2px 3px rgba(0,0,0,0.03);
}

.filter-group {
  display: flex;
  gap: 20px; /* 筛选项间距，更宽松 */
}

.f-item {
  cursor: pointer;
  font-size: 14px;
  color: #666;
  padding: 6px 12px; /* 增大点击区域，提升交互体验 */
  border-radius: 3px;
  transition: all 0.2s;
}

.f-item.active {
  color: #e4393c;
  font-weight: 500;
  background-color: #fef0f0; /* 红色浅背景，高亮选中状态 */
}

.f-item:hover {
  color: #e4393c;
}

.top-page-info {
  font-size: 14px;
  color: #666;
}

.top-page-info span {
  color: #e4393c;
  font-weight: 700;
}

/* 4. 商品列表样式优化：更精致，间距更合理 */
.goods-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); /* 微调卡片宽度，更美观 */
  gap: 20px; /* 增大卡片间距，避免拥挤 */
  padding: 0;
  margin: 0 auto;
}

.gl-item {
  background: #fff;
  border: 1px solid #eee;
  transition: all 0.3s; /* 延长过渡时间，更细腻 */
  position: relative;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  cursor: pointer;
  border-radius: 5px; /* 圆角设计，更柔和 */
  overflow: hidden; /* 裁剪溢出内容，避免圆角失效 */
}

.gl-item:hover {
  border: 1px solid #e4393c;
  box-shadow: 0 5px 15px rgba(0,0,0,0.1); /* 增强悬浮阴影，提升层次感 */
  z-index: 2;
  transform: translateY(-2px); /* 轻微上移，提升交互体验 */
}

.gl-i-wrap {
  padding: 15px; /* 增大内边距，更宽松 */
  display: flex;
  flex-direction: column;
  height: 100%; /* 让内部元素自适应高度 */
}

.p-img {
  height: 230px; /* 增大图片区域，更醒目 */
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fafafa; /* 图片区域浅灰背景，占位更美观 */
  border-radius: 3px;
  overflow: hidden;
}

.p-img img {
  max-width: 100%;
  max-height: 100%;
  transition: transform 0.3s; /* 图片缩放过渡 */
  object-fit: contain;
}

.gl-item:hover .p-img img {
  transform: scale(1.05); /* 悬浮时图片轻微放大，提升视觉效果 */
}

.p-price {
  margin-bottom: 10px;
  color: #e4393c;
  font-size: 22px; /* 放大价格字体，更醒目 */
  line-height: 1;
  font-weight: 700;
}

.p-price em {
  font-size: 16px;
  margin-right: 2px;
  font-family: verdana;
  font-style: normal;
}

.p-price i {
  font-style: normal;
  font-family: verdana;
}

.p-name {
  height: 44px; /* 微调标题高度，显示更多内容 */
  margin-bottom: 10px;
  overflow: hidden;
  line-height: 22px;
  font-size: 13px;
  word-break: break-all;
  flex-shrink: 0; /* 防止标题被压缩 */
}

.p-name a {
  color: #333; /* 标题深色，更易阅读 */
  text-decoration: none;
  transition: color 0.2s;
}

.p-name a:hover {
  color: #e4393c;
}

.p-tag {
  background: #e4393c;
  color: #fff;
  padding: 0 4px;
  margin-right: 5px;
  border-radius: 2px;
  font-size: 12px;
  vertical-align: middle;
  line-height: 16px;
}

.p-commit {
  height: 20px;
  margin-bottom: 10px;
  overflow: hidden;
  color: #999;
  font-size: 12px;
  flex-shrink: 0;
}

.p-commit strong {
  color: #646fb0;
  font-family: verdana;
  font-weight: 700;
  margin-right: 5px;
}

.p-shop {
  line-height: 18px;
  margin-bottom: 12px;
  overflow: hidden;
  color: #999;
  font-size: 12px;
  flex-shrink: 0;
}

.p-icons {
  height: 20px;
  overflow: hidden;
  margin-bottom: 15px;
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.goods-icons {
  border: 1px solid #e4393c;
  color: #e4393c;
  padding: 0 4px;
  height: 18px;
  line-height: 18px;
  font-size: 12px;
  font-style: normal;
  border-radius: 2px;
  white-space: nowrap;
}

.icon-new {
  border-color: #41b035;
  color: #41b035;
}

/* 悬浮操作按钮优化 */
.p-operate {
  display: none;
  width: 100%;
  margin-top: auto; /* 让操作按钮固定在卡片底部 */
  justify-content: space-between;
  gap: 8px; /* 按钮间距 */
}

.gl-item:hover .p-operate {
  display: flex;
}

.p-o-btn {
  flex: 1;
  height: 32px; /* 增大按钮高度，提升点击体验 */
  line-height: 30px;
  border: 1px solid #ddd;
  text-align: center;
  color: #666;
  text-decoration: none;
  font-size: 13px;
  border-radius: 3px; /* 按钮圆角 */
  background: #fff;
  transition: all 0.2s;
}

.p-o-btn:hover {
  border-color: #e4393c;
  color: #e4393c;
}

.add-cart {
  border-color: #e4393c;
  color: #e4393c;
  font-weight: 500;
}

.add-cart:hover {
  background: #e4393c;
  color: #fff;
  border-color: #c8102e;
}

/* 5. 分页组件样式优化：更美观，间距更合理 */
.bottom-page {
  margin-top: 30px; /* 增大顶部间距，与商品列表区分 */
  display: flex;
  justify-content: center;
  padding: 10px 0;
}

/* 适配element-plus分页组件样式，让它更协调 */
:deep(.el-pagination) {
  font-size: 14px;
}

:deep(.el-pagination.is-background .el-pager li) {
  border-radius: 3px;
  margin: 0 2px;
}

:deep(.el-pagination.is-background .el-pager li.is-active) {
  background-color: #e4393c;
}

:deep(.el-pagination__total) {
  color: #666;
  margin-right: 10px;
}

/* 空数据样式微调 */
:deep(.el-empty) {
  padding: 50px 0; /* 增大内边距，更醒目 */
  color: #999;
}

</style>
