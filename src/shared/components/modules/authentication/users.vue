<template>
  <div class="crud-container">
    <!-- 搜索和操作栏 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="dataForm" @keyup.enter="getDataList()">
        <el-form-item label="关键字搜索">
          <el-input
            v-model="dataForm.key"
            placeholder="请输入用户名/邮箱/手机号"
            clearable
            style="width: 300px"
            @clear="getDataList()">
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getDataList()" :icon="Search">
            查询
          </el-button>
          <el-button @click="resetSearch()" :icon="Refresh">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作按钮栏 -->
    <el-card class="toolbar-card" shadow="never">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-button
            type="primary"
            @click="addOrUpdateHandle()"
            :icon="Plus">
            新增用户
          </el-button>
          <el-button
            type="danger"
            @click="deleteHandle()"
            :disabled="dataListSelections.length <= 0"
            :icon="Delete">
            批量删除 ({{ dataListSelections.length }})
          </el-button>
        </div>
        <div class="toolbar-right">
          <el-button
            :icon="Refresh"
            circle
            @click="getDataList()"
            title="刷新">
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card" shadow="never">
      <el-table
        :data="dataList"
        border
        v-loading="dataListLoading"
        @selection-change="selectionChangeHandle"
        style="width: 100%;"
        stripe
        highlight-current-row>
        <el-table-column
          type="selection"
          header-align="center"
          align="center"
          width="55">
        </el-table-column>
        <el-table-column
          prop="userId"
          header-align="center"
          align="center"
          label="用户ID"
          width="100">
        </el-table-column>
        <el-table-column
          prop="username"
          header-align="center"
          align="center"
          label="用户名"
          min-width="120"
          show-overflow-tooltip>
        </el-table-column>
        <el-table-column
          prop="email"
          header-align="center"
          align="center"
          label="邮箱"
          min-width="180"
          show-overflow-tooltip>
        </el-table-column>
        <el-table-column
          prop="mobilePhone"
          header-align="center"
          align="center"
          label="手机号"
          width="130">
        </el-table-column>
        <el-table-column
          prop="nickname"
          header-align="center"
          align="center"
          label="昵称"
          min-width="120">
        </el-table-column>
        <el-table-column
          prop="status"
          header-align="center"
          align="center"
          label="状态"
          width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="lastLoginTime"
          header-align="center"
          align="center"
          label="最后登录时间"
          width="180">
          <template #default="scope">
            {{ scope.row.lastLoginTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          prop="createTime"
          header-align="center"
          align="center"
          label="创建时间"
          width="180">
          <template #default="scope">
            {{ scope.row.createTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          fixed="right"
          header-align="center"
          align="center"
          width="180"
          label="操作">
          <template #default="scope">
            <el-button
              type="primary"
              link
              size="small"
              @click="addOrUpdateHandle(scope.row.userId)"
              :icon="Edit">
              编辑
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              @click="deleteHandle(scope.row.userId)"
              :icon="Delete">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          @size-change="sizeChangeHandle"
          @current-change="currentChangeHandle"
          :current-page="pageIndex"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          :total="totalPage"
          layout="total, sizes, prev, pager, next, jumper">
        </el-pagination>
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <add-or-update
      v-if="addOrUpdateVisible"
      ref="addOrUpdateRef"
      @refreshDataList="getDataList">
    </add-or-update>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onActivated, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Delete, Edit } from '@element-plus/icons-vue'
import AddOrUpdate from './users-add-or-update.vue'
import { useHttp } from '@shared/composables/useHttp'
import { IHttpResponse, IPageResponseBody } from '@/types/interface'
import { BusinessCode } from '@/constants/response'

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
    url: http.adornUrl('/authentication/users/list'),
    method: 'get',
    params: {
      page: pageIndex.value,
      limit: pageSize.value,
      key: dataForm.key
    }
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      return response.data
    }
    dataList.value = []
    totalPage.value = 0
    ElMessage.error(response.msg)
  }).then((data: IPageResponseBody) => {
    dataList.value = data.page.records || []
    totalPage.value = data.page.total == null ? 0 : data.page.total
  }).catch((error: any) => {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败，请检查网络连接或后端服务')
    dataList.value = []
    totalPage.value = 0
  }).finally(() => {
    dataListLoading.value = false
  })
}

// 重置搜索
const resetSearch = () => {
  dataForm.key = ''
  pageIndex.value = 1
  getDataList()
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
    return item.userId
  })

  if (ids.length === 0) {
    ElMessage.warning('请选择要删除的数据')
    return
  }

  ElMessageBox.confirm(
    `确定要删除选中的 ${ids.length} 条数据吗？此操作不可恢复！`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
      dangerouslyUseHTMLString: false
    }
  ).then(() => {
    http.request({
      url: http.adornUrl('/authentication/users/delete'),
      method: 'post',
      data: ids
    }).then((response: any) => {
      if (response && response.code === BusinessCode.SUCCESS) {
        ElMessage({
          message: '删除成功',
          type: 'success',
          duration: 1500,
          onClose: () => {
            getDataList()
          }
        })
      } else {
        ElMessage.error(response?.msg || '删除失败')
      }
    }).catch((error: any) => {
      console.error('删除失败:', error)
      ElMessage.error('删除失败，请稍后重试')
    })
  })
}

onMounted(() => {
  getDataList()
})

onActivated(() => {
  getDataList()
})
</script>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;
  flex-wrap: wrap;
}
.crud-container {
  padding: 1.5rem;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.search-card {
  margin-bottom: 1.5rem;
}

.toolbar-card {
  margin-bottom: 1.5rem;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.toolbar-left {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.toolbar-right {
  display: flex;
  gap: 0.75rem;
}

.table-card {
  margin-bottom: 1.5rem;
}

.pagination-container {
  margin-top: 1.5rem;
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
}

:deep(.el-card__body) {
  padding: 1rem;
}

:deep(.el-table) {
  font-size: 0.875rem;
}

:deep(.el-table th) {
  background-color: #f5f7fa;
  color: #606266;
  font-weight: 600;
}

:deep(.el-table) {
  width: 100%;
}

/* 移动端样式 */
@media (max-width: 768px) {
  .crud-container {
    padding: 1rem;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-left,
  .toolbar-right {
    width: 100%;
    justify-content: stretch;
  }

  .toolbar-left :deep(.el-button),
  .toolbar-right :deep(.el-button) {
    flex: 1;
    min-width: 0;
  }

  .search-card :deep(.el-form) {
    flex-direction: column;
  }

  .search-card :deep(.el-form-item) {
    width: 100%;
    margin-right: 0;
  }

  .search-card :deep(.el-input) {
    width: 100% !important;
  }

  .table-card {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .table-card :deep(.el-table) {
    min-width: 800px;
    font-size: 0.8rem;
  }

  .pagination-container {
    justify-content: center;
  }

  .pagination-container :deep(.el-pagination) {
    width: 100%;
    flex-wrap: wrap;
  }

  .pagination-container :deep(.el-pagination__sizes),
  .pagination-container :deep(.el-pagination__jump) {
    display: none;
  }
}

@media (max-width: 480px) {
  .crud-container {
    padding: 0.75rem;
  }

  .toolbar-left,
  .toolbar-right {
    flex-direction: column;
  }

  .toolbar-left :deep(.el-button),
  .toolbar-right :deep(.el-button) {
    width: 100%;
  }

  .pagination-container :deep(.el-pagination__total) {
    display: none;
  }
}

/* 平板样式 */
@media (min-width: 769px) and (max-width: 1024px) {
  .crud-container {
    padding: 1.25rem;
  }

  .toolbar {
    gap: 0.875rem;
  }
}
</style>
