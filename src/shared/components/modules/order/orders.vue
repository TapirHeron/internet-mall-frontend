<template>
  <div class="mod-config">
    <div class="page-header">
      <h2 class="page-title">订单管理</h2>
    </div>
    <div class="filter-section">
      <el-form :inline="true" :model="dataForm" @keyup.enter="getDataList()" class="filter-form">
        <el-form-item>
          <el-input v-model="dataForm.key" placeholder="搜索订单" clearable class="search-input"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button @click="getDataList()" class="search-btn">查询</el-button>
          <el-button v-if="isAuth('order:orders:save')" type="primary" @click="addOrUpdateHandle()" class="action-btn">新增</el-button>
          <el-button v-if="isAuth('order:orders:delete')" type="danger" @click="deleteHandle()" :disabled="dataListSelections.length <= 0" class="action-btn">批量删除</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="table-wrapper">
      <el-table
        :data="dataList"
        border
        v-loading="dataListLoading"
        @selection-change="selectionChangeHandle"
        class="data-table"
        :stripe="true">
      <el-table-column
        type="selection"
        header-align="center"
        align="center"
        width="50">
      </el-table-column>
      <el-table-column
        prop="orderId"
        header-align="center"
        align="center"
        label="">
      </el-table-column>
      <el-table-column
        prop="orderSn"
        header-align="center"
        align="center"
        label="订单编号">
      </el-table-column>
      <el-table-column
        prop="userId"
        header-align="center"
        align="center"
        label="用户ID">
      </el-table-column>
      <el-table-column
        prop="totalAmount"
        header-align="center"
        align="center"
        label="订单总金额">
      </el-table-column>
      <el-table-column
        prop="payAmount"
        header-align="center"
        align="center"
        label="支付金额">
      </el-table-column>
      <el-table-column
        prop="freightAmount"
        header-align="center"
        align="center"
        label="运费">
      </el-table-column>
      <el-table-column
        prop="promotionAmount"
        header-align="center"
        align="center"
        label="促销优惠">
      </el-table-column>
      <el-table-column
        prop="couponAmount"
        header-align="center"
        align="center"
        label="优惠券优惠">
      </el-table-column>
      <el-table-column
        prop="payType"
        header-align="center"
        align="center"
        label="支付方式">
      </el-table-column>
      <el-table-column
        prop="status"
        header-align="center"
        align="center"
        label="订单状态">
      </el-table-column>
      <el-table-column
        prop="receiverName"
        header-align="center"
        align="center"
        label="收货人">
      </el-table-column>
      <el-table-column
        prop="receiverPhone"
        header-align="center"
        align="center"
        label="收货电话">
      </el-table-column>
      <el-table-column
        prop="receiverProvince"
        header-align="center"
        align="center"
        label="省">
      </el-table-column>
      <el-table-column
        prop="receiverCity"
        header-align="center"
        align="center"
        label="市">
      </el-table-column>
      <el-table-column
        prop="receiverRegion"
        header-align="center"
        align="center"
        label="区">
      </el-table-column>
      <el-table-column
        prop="receiverDetailAddress"
        header-align="center"
        align="center"
        label="详细地址">
      </el-table-column>
      <el-table-column
        prop="paymentTime"
        header-align="center"
        align="center"
        label="支付时间">
      </el-table-column>
      <el-table-column
        prop="deliveryTime"
        header-align="center"
        align="center"
        label="发货时间">
      </el-table-column>
      <el-table-column
        prop="receiveTime"
        header-align="center"
        align="center"
        label="确认收货时间">
      </el-table-column>
      <el-table-column
        prop="createTime"
        header-align="center"
        align="center"
        label="">
      </el-table-column>
      <el-table-column
        prop="updateTime"
        header-align="center"
        align="center"
        label="">
      </el-table-column>
      <el-table-column
        fixed="right"
        header-align="center"
        align="center"
        width="150"
        label="操作">
        <template #default="scope">
          <el-button type="text" size="small" @click="addOrUpdateHandle(scope.row.orderId)">修改</el-button>
          <el-button type="text" size="small" @click="deleteHandle(scope.row.orderId)">删除</el-button>
        </template>
      </el-table-column>
      </el-table>
    </div>
    <div class="pagination-wrapper">
      <el-pagination
        @size-change="sizeChangeHandle"
        @current-change="currentChangeHandle"
        :current-page="pageIndex"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        :total="totalPage"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination">
      </el-pagination>
    </div>
    <!-- 弹窗, 新增 / 修改 -->
    <add-or-update v-if="addOrUpdateVisible" ref="addOrUpdateRef" @refreshDataList="getDataList"></add-or-update>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onActivated } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import AddOrUpdate from './orders-add-or-update.vue'
import { isAuth } from '@shared/utils/auth'
import { useHttp } from '@shared/composables/useHttp'
import { IHttpResponse } from '@/types/interface'

const http = useHttp()
const dataForm = reactive({
  key: ''
})

const dataList = ref<any[]>([])
const pageIndex = ref(1)
const pageSize = ref(10)
const totalPage = ref(0)
const dataListLoading = ref(false)
const dataListSelections = ref<any[]>([])
const addOrUpdateVisible = ref(false)
const addOrUpdateRef = ref<InstanceType<typeof AddOrUpdate>>()

// 获取数据列表
const getDataList = () => {
  dataListLoading.value = true
  http.request({
    url: http.adornUrl('/order/orders/list'),
    method: 'get',
    params: http.adornParams({
      'page': pageIndex.value,
      'limit': pageSize.value,
      'key': dataForm.key
    })
  }).then((response: IHttpResponse) => {
    if (response && response.code === 200) {
      return response.data
    }
    dataList.value = []
    totalPage.value = 0
  }).then((data: any) => {
    dataList.value = data.page.list
    totalPage.value = data.page.totalCount
  }).finally(() => {
    dataListLoading.value = false
  })
}

// 每页数
const sizeChangeHandle = (val: number) => {
  pageSize.value = val
  pageIndex.value = 1
  getDataList()
}

// 当前页
const currentChangeHandle = (val: number) => {
  pageIndex.value = val
  getDataList()
}

// 多选
const selectionChangeHandle = (val: any[]) => {
  dataListSelections.value = val
}

// 新增 / 修改
const addOrUpdateHandle = (id?: number) => {
  addOrUpdateVisible.value = true
  setTimeout(() => {
    addOrUpdateRef.value?.init(id)
  }, 0)
}

// 删除
const deleteHandle = (id?: number) => {
  const ids = id ? [id] : dataListSelections.value.map(item => {
    return item.orderId
  })
  ElMessageBox.confirm(
    `确定对[id=${ids.join(',')}]进行[${id ? '删除' : '批量删除'}]操作?`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    http.request({
      url: http.adornUrl('/order/orders/delete'),
      method: 'post',
      data: http.adornData(ids, false)
    }).then((response: IHttpResponse) => {
      if (response && response.code === 200) {
        ElMessage({
          message: '操作成功',
          type: 'success',
          duration: 1500,
          onClose: () => {
            getDataList()
          }
        })
      }
      ElMessage.error(response.msg)
    })
  })
}

onActivated(() => {
  getDataList()
})
</script>

<style scoped>
.mod-config {
  background: white;
  border-radius: 4px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.page-header {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #ff9900;
}

.page-title {
  color: #131921;
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
}

.filter-section {
  margin-bottom: 1.5rem;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: flex-start;
}

.search-input {
  min-width: 200px;
}

.search-btn,
.action-btn {
  margin-left: 0;
}

.table-wrapper {
  overflow-x: auto;
  margin-bottom: 1.5rem;
  -webkit-overflow-scrolling: touch;
}

.data-table {
  width: 100%;
  min-width: 1000px;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;
}

.pagination {
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .mod-config {
    padding: 1rem;
  }

  .page-title {
    font-size: 1.25rem;
  }

  .filter-form {
    flex-direction: column;
    gap: 0.75rem;
  }

  .filter-form :deep(.el-form-item) {
    margin-bottom: 0;
    width: 100%;
  }

  .search-input {
    width: 100%;
    min-width: auto;
  }

  .search-btn,
  .action-btn {
    width: 100%;
    margin-top: 0.5rem;
  }

  .table-wrapper {
    margin-left: -1rem;
    margin-right: -1rem;
    padding: 0 1rem;
  }

  .data-table {
    font-size: 0.875rem;
  }

  .pagination {
    width: 100%;
  }

  .pagination :deep(.el-pagination__sizes),
  .pagination :deep(.el-pagination__jump) {
    display: none;
  }
}

@media (max-width: 480px) {
  .mod-config {
    padding: 0.75rem;
  }

  .page-title {
    font-size: 1.1rem;
  }

  .data-table {
    font-size: 0.8rem;
  }

  .pagination :deep(.el-pagination__total) {
    display: none;
  }
}

@media (min-width: 769px) and (max-width: 1024px) {
  .mod-config {
    padding: 1.25rem;
  }

  .filter-form {
    gap: 0.875rem;
  }
}
</style>
