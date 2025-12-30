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
          <RouterLink to="/user/orders" class="category-item active">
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
            placeholder="请输入订单号或商品名称"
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
        <el-form-item label="订单状态">
          <el-select v-model="dataForm.status" placeholder="全部状态" clearable style="width: 150px" @change="getDataList">
            <el-option label="待付款" value="0" />
            <el-option label="待发货" value="1" />
            <el-option label="已发货" value="2" />
            <el-option label="已完成" value="3" />
            <el-option label="已取消" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getDataList" :icon="Search">查询</el-button>
          <el-button @click="resetSearch" :icon="Refresh">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card" shadow="never">
      <el-empty v-if="dataList.length === 0 && !dataListLoading" description="暂无订单" />

      <el-table
        v-if="dataList.length > 0"
        :data="dataList"
        border
        v-loading="dataListLoading"
        style="width: 100%;"
        stripe
        highlight-current-row
        row-key="orderId"
      >
        <el-table-column prop="orderSn" label="订单号" width="180" align="center" />
        
        <el-table-column label="商品信息" min-width="300">
          <template #default="scope">
            <div class="order-product-info">
              <div class="product-name">{{ scope.row.productName || '商品信息' }}</div>
              <div class="product-sku" v-if="scope.row.skuDesc">
                {{ scope.row.skuDesc }}
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="订单金额" width="120" align="center">
          <template #default="scope">
            <span class="price-text">¥{{ Number(scope.row.totalAmount || 0).toFixed(2) }}</span>
          </template>
        </el-table-column>

        <el-table-column label="订单状态" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.orderStatus)">
              {{ getStatusText(scope.row.orderStatus) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="下单时间" width="180" align="center" />

        <el-table-column fixed="right" label="操作" width="200" align="center">
          <template #default="scope">
            <el-button
              type="primary"
              link
              size="small"
              @click="viewDetail(scope.row)"
            >
              查看详情
            </el-button>
            <el-button
              v-if="scope.row.orderStatus === 0"
              type="success"
              link
              size="small"
              @click="handlePay(scope.row)"
            >
              去支付
            </el-button>
            <el-button
              v-if="scope.row.orderStatus === 0"
              type="danger"
              link
              size="small"
              @click="handleCancel(scope.row)"
            >
              取消订单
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, ArrowLeft } from '@element-plus/icons-vue'
import { useHttp } from '@shared/composables/useHttp'
import type { IHttpResponse, IPageResponseBody } from '@/types/interface'
import { BusinessCode } from '@/constants/response'
import { useRouter } from 'vue-router'
import UserAvatar from '@shared/components/UserAvatar.vue'

const http = useHttp()
const router = useRouter()
const searchKey = ref('')

// 搜索表单
const dataForm = reactive({
  key: '',
  status: '' as string | number
})

// 表格数据
const dataList = ref<any[]>([])
const pageIndex = ref(1)
const pageSize = ref(10)
const totalPage = ref(0)
const dataListLoading = ref(false)

// 获取订单状态文本
const getStatusText = (status: number) => {
  const statusMap: Record<number, string> = {
    0: '待付款',
    1: '待发货',
    2: '已发货',
    3: '已完成',
    4: '已取消'
  }
  return statusMap[status] || '未知'
}

// 获取订单状态类型
const getStatusType = (status: number) => {
  const typeMap: Record<number, string> = {
    0: 'warning',
    1: 'info',
    2: '',
    3: 'success',
    4: 'danger'
  }
  return typeMap[status] || ''
}

// 获取数据
const getDataList = () => {
  dataListLoading.value = true
  http
    .request({
      url: http.adornUrl('/order/orders/list'),
      method: 'get',
      params: http.adornParams({
        page: pageIndex.value,
        limit: pageSize.value,
        key: dataForm.key,
        orderStatus: dataForm.status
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
    })
    .catch((error: Error) => {
      ElMessage.error(error.message || '获取订单列表失败')
    })
    .finally(() => {
      dataListLoading.value = false
    })
}

// 重置搜索
const resetSearch = () => {
  dataForm.key = ''
  dataForm.status = ''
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

// 查看详情
const viewDetail = (row: any) => {
  ElMessage.info('订单详情功能待开发')
  // router.push(`/user/order/detail/${row.orderId}`)
}

// 去支付
const handlePay = (row: any) => {
  router.push({
    path: '/user/payorder',
    query: { orderId: row.orderId }
  })
}

// 取消订单
const handleCancel = (row: any) => {
  ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    http.request({
      url: http.adornUrl('/order/orders/update'),
      method: 'post',
      data: {
        orderId: row.orderId,
        orderStatus: 4 // 已取消
      }
    }).then((res: IHttpResponse) => {
      if (res.code === BusinessCode.SUCCESS) {
        ElMessage.success('订单已取消')
        getDataList()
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
  getDataList()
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

.order-product-info {
  padding: 8px 0;
}

.product-name {
  font-weight: 500;
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 4px;
}

.product-sku {
  font-size: 12px;
  color: #999;
}

.price-text {
  color: #e62d2d;
  font-weight: 600;
  font-size: 16px;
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
}
</style>

