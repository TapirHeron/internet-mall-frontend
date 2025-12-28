<template>
  <div class="jd-mall-container">
    <!-- 1. 顶部搜索与工具栏 (仿京东头部) -->
    <div class="jd-header-bar">
      <div class="w-1200 search-row">
        <div class="logo-text">91商城</div>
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
    <!-- 2. 分类导航栏 -->
    <div class="category-nav">
      <div class="w-1200">
        <div @click="toggleAllCategoryPanel" class="all-category-title">
          <span>全部商品分类</span>
          <el-icon class="arrow-icon" :class="{ 'arrow-up': showAllCategoryPanel }">
            <ArrowDown />
          </el-icon>
        </div>
        <div class="category-list">
          <div
            v-for="category in categoryTree"
            :key="category.categoryId"
            class="category-item"
            :class="{ 'active': expandedCategory === category.categoryId }"
            :ref="el => setCategoryItemRef(category.categoryId, el)"
          >
            <div class="category-name">
              <span @click.stop="filterByCategory(category.categoryId)">{{ category.categoryName }}</span>
              <el-icon 
                class="arrow-icon" 
                :class="{ 'arrow-up': expandedCategory === category.categoryId }"
                @click.stop="toggleCategory(category.categoryId)"
              >
                <ArrowDown />
              </el-icon>
            </div>
          </div>
        </div>
      </div>
      <!-- 二级分类下拉展开层 - 移到 category-nav 内部，w-1200 外部，确保定位准确 -->
      <div
        class="sub-category-panel"
        v-show="expandedCategory !== null"
        :style="getPanelStyle()"
      >
        <div class="sub-category-wrapper" v-if="getCurrentCategory()">
          <div
            v-for="(subCategory, index) in getDisplayedSubCategories(getCurrentCategory()?.children)"
            :key="subCategory.categoryId"
            class="sub-category-item"
            @click.stop="filterByCategory(subCategory.categoryId)"
          >
            <span>{{ subCategory.categoryName }}</span>
          </div>
          <!-- 显示"更多"选项 -->
          <div
            v-if="getCurrentCategory()?.children && getCurrentCategory()!.children!.length > 10"
            class="sub-category-item more-item"
            @click.stop="showMoreCategories(getCurrentCategory()!)"
          >
            <span>更多</span>
            <el-icon><ArrowRight /></el-icon>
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
              <img :src="item.mainImage || `https://m.360buyimg.com/babel/jfs/t20280615/318148/22/9216/14627/684fdc85Fa154b4e0/0742847dfed41e81.png`" :alt="item.productName" />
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
            <a href="javascript:" class="p-o-btn add-cart" @click="addToCart(item)"><i>+</i> 加入购物车</a>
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
  ArrowRight,
  ArrowDown,
  Search,
} from '@element-plus/icons-vue'
import { useHttp } from '@shared/composables/useHttp'
import { IHttpResponse, IPageResponseBody } from '@/types/interface'
import { useRouter } from 'vue-router'
import { BusinessCode } from '@/constants/response'
import { Product } from '@/types/product'
import UserAvatar from '@shared/components/UserAvatar.vue'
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
const categoryItemRefs = ref<Map<number, HTMLElement>>(new Map())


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

// 模拟分类数据（用于前端测试，无后端时使用）
// 注意：以下代码已注释，生产环境应从数据库获取数据
/*
const mockCategoryTree: Category[] = [
  {
    categoryId: 1,
    categoryName: '手机通讯',
    parentId: 0,
    level: 1,
    sortOrder: 1,
    createTime: '',
    children: [
      { categoryId: 11, categoryName: '智能手机', parentId: 1, level: 2, sortOrder: 1, createTime: '' },
      { categoryId: 12, categoryName: '手机配件', parentId: 1, level: 2, sortOrder: 2, createTime: '' },
      { categoryId: 13, categoryName: '手机壳/保护套', parentId: 1, level: 2, sortOrder: 3, createTime: '' },
      { categoryId: 14, categoryName: '充电器/数据线', parentId: 1, level: 2, sortOrder: 4, createTime: '' },
      { categoryId: 15, categoryName: '移动电源', parentId: 1, level: 2, sortOrder: 5, createTime: '' },
      { categoryId: 16, categoryName: '耳机/耳麦', parentId: 1, level: 2, sortOrder: 6, createTime: '' },
      { categoryId: 17, categoryName: '手机支架', parentId: 1, level: 2, sortOrder: 7, createTime: '' },
      { categoryId: 18, categoryName: '手机贴膜', parentId: 1, level: 2, sortOrder: 8, createTime: '' },
      { categoryId: 19, categoryName: '蓝牙耳机', parentId: 1, level: 2, sortOrder: 9, createTime: '' },
      { categoryId: 20, categoryName: '智能手表', parentId: 1, level: 2, sortOrder: 10, createTime: '' },
      { categoryId: 21, categoryName: '智能手环', parentId: 1, level: 2, sortOrder: 11, createTime: '' }
    ]
  },
  {
    categoryId: 2,
    categoryName: '电脑办公',
    parentId: 0,
    level: 1,
    sortOrder: 2,
    createTime: '',
    children: [
      { categoryId: 22, categoryName: '笔记本电脑', parentId: 2, level: 2, sortOrder: 1, createTime: '' },
      { categoryId: 23, categoryName: '台式电脑', parentId: 2, level: 2, sortOrder: 2, createTime: '' },
      { categoryId: 24, categoryName: '平板电脑', parentId: 2, level: 2, sortOrder: 3, createTime: '' },
      { categoryId: 25, categoryName: '显示器', parentId: 2, level: 2, sortOrder: 4, createTime: '' },
      { categoryId: 26, categoryName: '键盘鼠标', parentId: 2, level: 2, sortOrder: 5, createTime: '' },
      { categoryId: 27, categoryName: '打印机', parentId: 2, level: 2, sortOrder: 6, createTime: '' },
      { categoryId: 28, categoryName: '办公文具', parentId: 2, level: 2, sortOrder: 7, createTime: '' }
    ]
  },
  {
    categoryId: 3,
    categoryName: '家用电器',
    parentId: 0,
    level: 1,
    sortOrder: 3,
    createTime: '',
    children: [
      { categoryId: 31, categoryName: '大家电', parentId: 3, level: 2, sortOrder: 1, createTime: '' },
      { categoryId: 32, categoryName: '厨房电器', parentId: 3, level: 2, sortOrder: 2, createTime: '' },
      { categoryId: 33, categoryName: '生活电器', parentId: 3, level: 2, sortOrder: 3, createTime: '' },
      { categoryId: 34, categoryName: '个人护理', parentId: 3, level: 2, sortOrder: 4, createTime: '' },
      { categoryId: 35, categoryName: '环境电器', parentId: 3, level: 2, sortOrder: 5, createTime: '' }
    ]
  },
  {
    categoryId: 4,
    categoryName: '服装鞋帽',
    parentId: 0,
    level: 1,
    sortOrder: 4,
    createTime: '',
    children: [
      { categoryId: 41, categoryName: '男装', parentId: 4, level: 2, sortOrder: 1, createTime: '' },
      { categoryId: 42, categoryName: '女装', parentId: 4, level: 2, sortOrder: 2, createTime: '' },
      { categoryId: 43, categoryName: '童装', parentId: 4, level: 2, sortOrder: 3, createTime: '' },
      { categoryId: 44, categoryName: '鞋靴', parentId: 4, level: 2, sortOrder: 4, createTime: '' },
      { categoryId: 45, categoryName: '箱包', parentId: 4, level: 2, sortOrder: 5, createTime: '' },
      { categoryId: 46, categoryName: '配饰', parentId: 4, level: 2, sortOrder: 6, createTime: '' }
    ]
  },
  {
    categoryId: 5,
    categoryName: '食品饮料',
    parentId: 0,
    level: 1,
    sortOrder: 5,
    createTime: '',
    children: [
      { categoryId: 51, categoryName: '休闲零食', parentId: 5, level: 2, sortOrder: 1, createTime: '' },
      { categoryId: 52, categoryName: '饮料冲饮', parentId: 5, level: 2, sortOrder: 2, createTime: '' },
      { categoryId: 53, categoryName: '生鲜食品', parentId: 5, level: 2, sortOrder: 3, createTime: '' },
      { categoryId: 54, categoryName: '地方特产', parentId: 5, level: 2, sortOrder: 4, createTime: '' }
    ]
  },
  {
    categoryId: 6,
    categoryName: '美妆护肤',
    parentId: 0,
    level: 1,
    sortOrder: 6,
    createTime: '',
    children: [
      { categoryId: 61, categoryName: '面部护肤', parentId: 6, level: 2, sortOrder: 1, createTime: '' },
      { categoryId: 62, categoryName: '彩妆', parentId: 6, level: 2, sortOrder: 2, createTime: '' },
      { categoryId: 63, categoryName: '香水', parentId: 6, level: 2, sortOrder: 3, createTime: '' },
      { categoryId: 64, categoryName: '男士护理', parentId: 6, level: 2, sortOrder: 4, createTime: '' },
      { categoryId: 65, categoryName: '美发护发', parentId: 6, level: 2, sortOrder: 5, createTime: '' }
    ]
  },
  {
    categoryId: 7,
    categoryName: '运动户外',
    parentId: 0,
    level: 1,
    sortOrder: 7,
    createTime: '',
    children: [
      { categoryId: 71, categoryName: '运动服饰', parentId: 7, level: 2, sortOrder: 1, createTime: '' },
      { categoryId: 72, categoryName: '运动鞋', parentId: 7, level: 2, sortOrder: 2, createTime: '' },
      { categoryId: 73, categoryName: '健身器材', parentId: 7, level: 2, sortOrder: 3, createTime: '' },
      { categoryId: 74, categoryName: '户外装备', parentId: 7, level: 2, sortOrder: 4, createTime: '' },
      { categoryId: 75, categoryName: '体育用品', parentId: 7, level: 2, sortOrder: 5, createTime: '' }
    ]
  },
  {
    categoryId: 8,
    categoryName: '汽车用品',
    parentId: 0,
    level: 1,
    sortOrder: 8,
    createTime: '',
    children: [
      { categoryId: 81, categoryName: '汽车装饰', parentId: 8, level: 2, sortOrder: 1, createTime: '' },
      { categoryId: 82, categoryName: '汽车配件', parentId: 8, level: 2, sortOrder: 2, createTime: '' },
      { categoryId: 83, categoryName: '汽车保养', parentId: 8, level: 2, sortOrder: 3, createTime: '' }
    ]
  }
]
*/

// 获取分类数据（从数据库获取）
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
    ElMessage.error(error.message || '获取分类数据失败')
    categoryTree.value = [] // 失败时设置为空数组
  })
}

// 设置分类项的 ref
const setCategoryItemRef = (categoryId: number, el: any) => {
  if (el && el instanceof HTMLElement) {
    categoryItemRefs.value.set(categoryId, el)
  } else {
    categoryItemRefs.value.delete(categoryId)
  }
}

// 获取当前展开的分类
const getCurrentCategory = (): Category | null => {
  if (expandedCategory.value === null) return null
  return categoryTree.value.find(c => c.categoryId === expandedCategory.value) || null
}

// 切换分类展开/收起
const toggleCategory = (categoryId: number) => {
  if (expandedCategory.value === categoryId) {
    expandedCategory.value = null
  } else {
    expandedCategory.value = categoryId
  }
}

// 计算分类面板的样式（位置，宽度自适应内容）
const getPanelStyle = () => {
  if (expandedCategory.value === null) {
    return { display: 'none' }
  }
  
  const categoryItem = categoryItemRefs.value.get(expandedCategory.value)
  if (!categoryItem) {
    // 如果找不到元素，使用默认位置
    return { left: '200px' }
  }
  
  // 获取分类项相对于分类导航栏的位置
  const categoryNav = categoryItem.closest('.category-nav')
  if (!categoryNav) {
    return { left: '200px' }
  }
  
  const navRect = categoryNav.getBoundingClientRect()
  const itemRect = categoryItem.getBoundingClientRect()
  
  // 计算相对于导航栏的左侧位置
  const left = itemRect.left - navRect.left
  
  // 只设置位置，宽度由内容自适应
  return {
    left: `${left}px`
  }
}

// 获取要显示的子分类（最多10个）
const getDisplayedSubCategories = (children?: Category[]) => {
  if (!children || children.length === 0) return []
  return children.slice(0, 10)
}

// 显示更多分类
const showMoreCategories = (category: Category) => {
  if (!category.children || category.children.length <= 10) return
  // 可以在这里实现显示所有分类的逻辑，比如弹窗或展开更多
  ElMessage.info(`该分类共有 ${category.children.length} 个子分类`)
}

const toggleAllCategoryPanel = () => {
  showAllCategoryPanel.value = !showAllCategoryPanel.value
  if (!showAllCategoryPanel.value) {
    expandedCategory.value = null
    dataForm.categoryId = null
    pageIndex.value = 1
    getDataList()
  }
}
// 根据分类筛选商品
const filterByCategory = (categoryId: number) => {
  dataForm.categoryId = categoryId
  pageIndex.value = 1
  expandedCategory.value = null // 选择后收起分类
  getDataList()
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
// 加入购物车
const addToCart = (item: any) => {

  const cartItem = {
    productId: item.productId,
    productName: item.productName,
    productImage: item.picUrl || `https://via.placeholder.com/220x220/f4f4f4/666?text=Product-${item.productId}`,
    productPrice: item.price,
    quantity: 1, // 默认添加数量为1
    isChecked: 1 // 默认选中状态
  }

  http.request({
    url: http.adornUrl('/cart/cart/save'),
    method: 'post',
    data: http.adornData(cartItem)
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      ElMessage.success(`已将 "${item.productName}" 加入购物车`)
      return
    }
    throw new Error(response?.msg || '添加失败')
  }).catch((err: Error) => {
    ElMessage.error(err.message || '网络异常，请稍后再试')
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
  getDataList()
  getCategoryTree()
})


</script>

<style scoped>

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
}

.all-category-title:hover {
  background: #b82528;
}

.arrow-icon {
  transition: transform 0.3s;
  font-size: 12px;
}

.arrow-icon.arrow-up {
  transform: rotate(180deg);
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
}

.category-item:hover {
  background: #cd2a2c;
}

.category-item.active {
  background: #cd2a2c;
}

.category-name {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  gap: 8px;
}

.sub-category-panel {
  position: absolute;
  top: 40px;
  left: 200px; /* 默认从"全部商品分类"按钮后开始 */
  width: auto; /* 宽度自适应内容 */
  min-width: 300px; /* 最小宽度 */
  max-width: 800px; /* 最大宽度，避免过宽 */
  background: #fff;
  border: 1px solid #e3393c;
  border-top: 2px solid #e3393c;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  z-index: 1000;
  padding: 15px 20px;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.sub-category-wrapper {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, auto));
  gap: 10px;
  width: max-content;
  max-width: 100%;
}

.sub-category-item {
  padding: 10px 15px;
  cursor: pointer;
  transition: all 0.2s;
  color: #333;
  border-radius: 4px;
  text-align: center;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.sub-category-item:hover {
  background: #fff5f5;
  color: #e4393c;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(227, 57, 60, 0.2);
}

.sub-category-item.more-item {
  background: #f8f8f8;
  color: #e4393c;
  font-weight: 600;
  border: 1px dashed #e4393c;
}

.sub-category-item.more-item:hover {
  background: #e4393c;
  color: #fff;
  border-color: #e4393c;
}

/* --- 基础重置与布局 --- */
* { box-sizing: border-box; }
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
  right: max(20px, calc((100% - 1200px) / 2));
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
  display: flex;
  align-items: center;
}
.logo-text { font-size: 36px; font-weight: bold; color: #e4393c; margin-right: 60px; }
.search-input-group { 
  display: flex; 
  flex: 1; 
  max-width: 600px; 
  min-width: 600px;
  border: 2px solid #e4393c; 
}
.jd-input { flex: 1; border: none; padding: 8px 10px; outline: none; height: 36px; }
.jd-search-btn { background: #e4393c; color: #fff; border: none; width: 80px; font-size: 16px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px;}




/* --- 筛选条 --- */
.filter-bar { 
  background: #fff; 
  padding: 10px; 
  margin-bottom: 10px; 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  border: 1px solid #eee; 
}
.filter-group { 
  display: flex; 
  font-size: 12px; 
}
.f-item { 
  padding: 0 10px; 
  height: 24px; 
  line-height: 24px; 
  border: 1px solid #ccc; 
  border-left: none; 
  background: #fff; 
  cursor: pointer; 
  transition: all 0.2s; 
}
.f-item:first-child { 
  border-left: 1px solid #ccc; 
}
.f-item:hover { 
  color: #e4393c; 
  border-color: #e4393c; 
}
.f-item.active { 
  background: #e4393c; 
  color: #fff; 
  border-color: #e4393c; 
}
.top-page-info { 
  font-size: 12px; 
  color: #999; 
}

/* --- 商品列表 Grid --- */
.goods-list {
  display: grid;
  grid-template-columns: repeat(5, 1fr); /* 一行5个 */
  gap: 10px;
}

/* --- 商品卡片核心样式 --- */
.gl-item {
  background: #fff;
  border: 1px solid #fff;
  transition: border-color 0.1s;
  position: relative;
}
.gl-item:hover {
  border: 1px solid #e9e9e9;
  box-shadow: 0 0 10px rgba(0,0,0,0.1);
  z-index: 2;
}

.gl-i-wrap { padding: 12px 9px; }

/* 图片 */
.p-img { height: 220px; margin-bottom: 5px; display: flex; align-items: center; justify-content: center; }
.p-img img { max-width: 100%; max-height: 100%; transition: opacity 0.2s; }

/* 价格 */
.p-price { margin-bottom: 8px; color: #e4393c; font-size: 20px; line-height: 1; }
.p-price strong { font-weight: 400; }
.p-price em { font-size: 14px; margin-right: 3px; font-family: verdana; font-style: normal;}
.p-price i { font-style: normal; font-family: verdana; }

/* 标题 */
.p-name { height: 40px; margin-bottom: 8px; overflow: hidden; line-height: 20px; font-size: 12px; word-break: break-all; }
.p-name a { color: #666; text-decoration: none; transition: color 0.2s; }
.p-name a:hover { color: #e4393c; }
.p-tag { background: #e4393c; color: #fff; padding: 0 3px; margin-right: 4px; border-radius: 2px; font-size: 12px; vertical-align: middle; }

/* 评价 */
.p-commit { height: 18px; margin-bottom: 8px; overflow: hidden; color: #a7a7a7; font-size: 12px; }
.p-commit strong { color: #646fb0; font-family: verdana; font-weight: 700; margin-right: 5px; }

/* 店铺 */
.p-shop { line-height: 18px; margin-bottom: 9px; overflow: hidden; color: #999; font-size: 12px; }

/* 图标 */
.p-icons { height: 19px; overflow: hidden; margin-bottom: 10px; display: flex; gap: 5px;}
.goods-icons { border: 1px solid #e4393c; color: #e4393c; padding: 0 3px; height: 16px; line-height: 16px; font-size: 12px; font-style: normal; border-radius: 2px; }
.icon-new { border-color: #41b035; color: #41b035; }

/* 悬浮按钮区 */
.p-operate {
  display: none; /* 默认隐藏 */
  width: 100%;
  margin-top: 10px;
  justify-content: space-between;
}
.gl-item:hover .p-operate { display: flex; }

.p-o-btn {
  flex: 1;
  height: 28px;
  line-height: 26px;
  border: 1px solid #ddd;
  text-align: center;
  color: #999;
  text-decoration: none;
  font-size: 12px;
  margin: 0 2px;
  background: #fff;
}
.p-o-btn i { font-style: normal; margin-right: 3px; }
.p-o-btn:hover { border-color: #e4393c; color: #e4393c; }
.add-cart { border-color: #e4393c; color: #e4393c; }
.add-cart:hover { background: #e4393c; color: #fff; }

/* 分页 */
.bottom-page { 
  margin-top: 20px; 
  display: flex; 
  justify-content: center; 
}

.bottom-page :deep(.el-pagination) {
  --el-pagination-button-color: #e4393c;
  --el-pagination-hover-color: #e4393c;
  --el-pagination-bg-color: #fff;
}

.bottom-page :deep(.el-pagination .btn-next),
.bottom-page :deep(.el-pagination .btn-prev) {
  color: #e4393c;
}

.bottom-page :deep(.el-pagination .number.active) {
  background-color: #e4393c;
  border-color: #e4393c;
  color: #fff;
}

.bottom-page :deep(.el-pagination .number:hover) {
  color: #e4393c;
}
</style>
