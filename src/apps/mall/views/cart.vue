<template>
  <div class="jd-mall-container">
    <!-- 1. 顶部搜索与工具栏 (统一导航栏) -->
    <div class="jd-header-bar">
      <div class="w-1200 search-row">
        <RouterLink to="/user/product/products" class="logo-text">91商城</RouterLink>
        <div class="search-input-group">
          <input
            v-model="dataForm.key"
            @keyup.enter="getDataList"
            placeholder="请输入商品名称"
            class="jd-input"
          />
          <button @click="getDataList" class="jd-search-btn">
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
          <RouterLink to="/user/cart" class="category-item active">
            <span>我的购物车</span>
          </RouterLink>
          <RouterLink to="/user/orders" class="category-item">
            <span>我的订单</span>
          </RouterLink>
        </div>
      </div>
    </div>
  <div class="mod-config">
    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="dataForm">
        <el-form-item label="关键字搜索">
          <el-input
            v-model="dataForm.key"
            placeholder="请输入商品名称"
            clearable
            style="width: 300px"
            @clear="resetSearch"
            @keyup.enter="getDataList"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getDataList" :icon="Search">查询</el-button>
          <el-button @click="resetSearch" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 购物车汇总栏 -->
    <div class="cart-summary" v-if="dataList.length > 0">
      <div class="summary-left">
        <el-checkbox v-model="allSelected" @change="handleSelectAll">全选</el-checkbox>
      </div>
      <div class="summary-right">
        <span>总价：<strong class="total-price">¥{{ totalPrice.toFixed(2) }}</strong></span>
        <el-button
          type="danger"
          :disabled="selectedCount === 0"
          @click="deleteSelected"
          :icon="Delete"
          size="small"
                  >
          删除选中 ({{ selectedCount }})
        </el-button>
        <el-button
          type="primary"
          :disabled="selectedCount === 0"
          size="small"
          @click="goToCheckout"
        >
          去结算
        </el-button>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-card class="table-card" shadow="never">
      <el-empty v-if="dataList.length === 0" description="购物车为空" />

      <el-table
        v-if="dataList.length > 0"
        ref="dataTable"
        :data="dataList"
        border
        v-loading="dataListLoading"
        @selection-change="selectionChangeHandle"
        style="width: 100%;"
        stripe
        highlight-current-row
        row-key="cartId"
      >
        <!-- 全选 -->
        <el-table-column type="selection" width="55" align="center"></el-table-column>

        <!-- 商品信息 -->
        <el-table-column label="商品" min-width="280">
          <template #default="scope">
            <div
              class="product-item"
              :class="{ 'product-disabled': scope.row.status === 1 }"
            >
              <img
                :src="scope.row.productPic || '/images/default-product.png'"
                alt="商品图"
                class="product-img"
              />
              <div class="product-info">
                <div class="product-name">{{ scope.row.productName }}</div>
                <div class="product-sku" v-if="scope.row.skuDesc">
                  ({{ scope.row.skuDesc }})
                </div>
                <div class="product-status" v-if="scope.row.status === 1">
                  <el-tag type="info" size="small">商品已失效</el-tag>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 单价 -->
        <el-table-column label="单价" width="100" align="center">
          <template #default="scope">
            ¥{{ Number(scope.row.productPrice).toFixed(2) }}
          </template>
        </el-table-column>

        <!-- 数量 -->
        <el-table-column label="数量" width="140" align="center">
          <template #default="scope">
            <el-input-number
              v-model="scope.row.quantity"
              :min="1"
              :max="999"
              size="small"
              :disabled="scope.row.status === 1"
              @change="updateQuantity(scope.row)"
            />
          </template>
        </el-table-column>

        <!-- 小计 -->
        <el-table-column label="小计" width="100" align="center">
          <template #default="scope">
            ¥{{ (Number(scope.row.productPrice) * scope.row.quantity).toFixed(2) }}
          </template>
        </el-table-column>

        <!-- 操作 -->
        <el-table-column fixed="right" label="操作" width="80" align="center">
          <template #default="scope">
            <el-button
              type="danger"
              link
              size="small"
              @click="deleteHandle(scope.row.cartId)"
              :icon="Delete"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-if="totalPage > 0"
        @size-change="sizeChangeHandle"
        @current-change="currentChangeHandle"
        :current-page="pageIndex"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        :total="totalPage"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      />
    </el-card>

  </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Delete, ArrowLeft } from '@element-plus/icons-vue'
import { useHttp } from '@shared/composables/useHttp'
import type { IHttpResponse, IPageResponseBody } from '@/types/interface'
import { BusinessCode } from '@/constants/response'
import UserAvatar from '@shared/components/UserAvatar.vue'


onMounted(() => {
  // 初始化
  getDataList()

})
const http = useHttp()

// 搜索表单
const dataForm = reactive({
  key: ''
})

// 表格数据
const dataList = ref<any[]>([])
const pageIndex = ref(1)
const pageSize = ref(10)
const totalPage = ref(0)
const dataListLoading = ref(false)
const dataListSelections = ref<any[]>([])

// 表格引用
const dataTable = ref()

// 计算属性
const selectedCount = computed(() => dataListSelections.value.length)
const totalPrice = computed(() =>
  dataListSelections.value.reduce(
    (sum, item) => sum + Number(item.productPrice) * item.quantity,
    0
  )
)


// 全选控制
const allSelected = ref(false)
const handleSelectAll = (checked: boolean) => {
  dataTable.value?.toggleAllSelection()
  // 同步状态（可选）
  nextTick(() => {
    allSelected.value = checked
  })
}

// 监听选择变化，同步全选状态
const selectionChangeHandle = (selections: any[]) => {
  dataListSelections.value = selections
  // 更新全选 checkbox 状态
  allSelected.value = selections.length === dataList.value.length && dataList.value.length > 0
}

// 获取数据
const getDataList = () => {
  dataListLoading.value = true
  http
    .request({
      url: http.adornUrl('/cart/cart/list'),
      method: 'get',
      params: http.adornParams({
        page: pageIndex.value,
        limit: pageSize.value,
        key: dataForm.key
      })
    })
    .then((response: IHttpResponse) => {
      if (response && response.code === BusinessCode.SUCCESS) {
        return response.data
      }
      return { page: { records: [], total: 0 } }
    })
    .then((data: IPageResponseBody) => {
      dataList.value = data.page.records || []
      totalPage.value = data.page.total || 0
      // 重置全选状态
      allSelected.value = false
      dataListSelections.value = []
    }).finally(() => {
      dataListLoading.value = false
    })
}

// 重置搜索
const resetSearch = () => {
  dataForm.key = ''
  getDataList()
}

// 分页
const sizeChangeHandle = (val: number) => {
  pageSize.value = val
  pageIndex.value = 1
  getDataList()
}
const currentChangeHandle = (val: number) => {
  pageIndex.value = val
  getDataList()
}

// 更新数量
const updateQuantity = (row: any) => {
  http
    .request({
      url: http.adornUrl('/cart/cart/update'),
      method: 'post',
      data: {
        cartId: row.cartId,
        quantity: row.quantity
      }
    }).then((res) => {
      if (res.code === BusinessCode.SUCCESS) {
        return
      }
      throw new Error(res.msg || '更新失败')
  }).catch((err: Error) => {
      ElMessage.error(err.message)
    })
}

// 删除单个
const deleteHandle = (id: number) => {
  console.log('删除', id)
  ElMessageBox.confirm('确定要删除该项吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    http.request({
        url: http.adornUrl('/cart/cart/delete'),
        method: 'post',
        data: [id]
      }).then((res) => {
        if (res.code === BusinessCode.SUCCESS) {
          ElMessage.success('删除成功')
          getDataList()
          return
        }
        throw new Error(res.msg || '删除失败')
      }).catch((error: Error) => {
        ElMessage.error(error.message || '删除失败')
    })
  })
}

// 批量删除
const deleteSelected = () => {
  const ids = dataListSelections.value.map((item) => item.cartId)
  if (ids.length === 0) return

  ElMessageBox.confirm(`确定要删除这 ${ids.length} 项吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    http.request({
        url: http.adornUrl('/cart/cart/delete'),
        method: 'post',
        data: ids
      }).then((res: IHttpResponse) => {
        if (res.code === BusinessCode.SUCCESS) {
          ElMessage.success('删除成功')
          getDataList()
          return
        }
        throw new Error(res.msg || '删除失败')
      }).catch((error: Error) => {
        ElMessage.error(error.message || '删除失败')
    })
  })
}

// 去结算（模拟）
const goToCheckout = () => {
  if (selectedCount.value === 0) return
  // 这里可跳转到订单确认页，或调用结算接口，向/order/common/createOrder发送请求


  ElMessage.success('跳转结算（功能待实现）')
}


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

.cart-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background-color: #f8f8f8;
  border-radius: 4px;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.summary-left,
.summary-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.total-price {
  color: #e62d2d;
  font-size: 1.25rem;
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
  min-width: 0;
}

.product-name {
  font-weight: 500;
  font-size: 14px;
  line-height: 1.4;
  word-break: break-word;
}

.product-sku {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.product-status {
  margin-top: 4px;
}

.product-disabled {
  opacity: 0.5;
  filter: grayscale(1);
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .mod-config {
    padding: 1rem;
  }

  .cart-summary {
    padding: 1rem;
    flex-direction: column;
    align-items: stretch;
  }

  .summary-right {
    justify-content: space-between;
  }

  .product-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .product-img {
    width: 80px;
    height: 80px;
  }
}
</style>
