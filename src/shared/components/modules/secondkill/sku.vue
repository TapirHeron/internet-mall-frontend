<template>
  <div class="mod-config">
    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="dataForm" @keyup.enter="getDataList()">
        <el-form-item label="关键字搜索">
          <el-input
            v-model="dataForm.key"
            placeholder="请输入商品名称或SKU ID"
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

    <!-- 工具栏 -->
    <el-card class="toolbar-card" shadow="never">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-button
            type="primary"
            @click="addOrUpdateHandle()"
            :icon="Plus"
            v-if="isAuth('secondkill:sku:save')">
            新增秒杀商品
          </el-button>
          <el-button
            type="danger"
            @click="deleteHandle()"
            :disabled="dataListSelections.length <= 0"
            :icon="Delete"
            v-if="isAuth('secondkill:sku:delete')">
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

        <!-- 表格列定义 -->
        <el-table-column
          type="selection"
          header-align="center"
          align="center"
          width="55">
        </el-table-column>

        <el-table-column
          prop="seckillId"
          header-align="center"
          align="center"
          label="秒杀ID"
          min-width="80">
        </el-table-column>

        <el-table-column
          prop="sessionId"
          header-align="center"
          align="center"
          label="场次ID"
          min-width="80">
        </el-table-column>

        <el-table-column
          prop="productId"
          header-align="center"
          align="center"
          label="商品ID"
          min-width="80">
        </el-table-column>

        <el-table-column
          prop="seckillPrice"
          header-align="center"
          align="center"
          label="秒杀价格"
          min-width="100">
        </el-table-column>

        <el-table-column
          prop="seckillCount"
          header-align="center"
          align="center"
          label="秒杀数量"
          min-width="100">
        </el-table-column>

        <el-table-column
          prop="seckillLimit"
          header-align="center"
          align="center"
          label="限购数量"
          min-width="100">
        </el-table-column>

        <el-table-column
          prop="seckillStock"
          header-align="center"
          align="center"
          label="剩余库存"
          min-width="100">
        </el-table-column>

        <el-table-column
          prop="startTime"
          header-align="center"
          align="center"
          label="开始时间"
          min-width="180">
        </el-table-column>

        <el-table-column
          prop="endTime"
          header-align="center"
          align="center"
          label="结束时间"
          min-width="180">
        </el-table-column>

        <!-- 操作列 -->
        <el-table-column
          fixed="right"
          header-align="center"
          align="center"
          label="操作"
          min-width="120">
          <template #default="scope">
            <el-button
              type="primary"
              link
              size="small"
              @click="addOrUpdateHandle(scope.row.seckillId)"
              :icon="Edit">
              编辑
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              @click="deleteHandle(scope.row.seckillId)"
              :icon="Delete">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>


      <!-- 分页组件 -->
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
    </el-card>

    <!-- 弹窗组件 -->
    <add-or-update
      v-if="addOrUpdateVisible"
      ref="addOrUpdateRef"
      @refreshDataList="getDataList">
    </add-or-update>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onActivated, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Delete, Edit } from '@element-plus/icons-vue'
import AddOrUpdate from './sku-add-or-update.vue'
import { isAuth } from '@/shared/utils/auth'
import { useHttp } from '@/shared/composables/useHttp'
import { IHttpResponse, IPageResponseBody } from '@/types/interface'
import { BusinessCode } from '@/constants/response'

const http = useHttp()

// 搜索表单
const dataForm = reactive({
  key: ''
})

// 数据列表相关
const dataList = ref<any[]>([])
const pageIndex = ref(1)
const pageSize = ref(10)
const totalPage = ref(0)
const dataListLoading = ref(false)
const dataListSelections = ref<any[]>([])

// 弹窗相关
const addOrUpdateVisible = ref(false)
const addOrUpdateRef = ref<InstanceType<typeof AddOrUpdate>>()

// 获取数据列表
const getDataList = () => {
  dataListLoading.value = true
  http.request({
    url: http.adornUrl('/secondkill/sku/list'),
    method: 'get',
    params: http.adornParams({
      'page': pageIndex.value,
      'limit': pageSize.value,
      'key': dataForm.key
    })
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      return response.data
    }
    dataList.value = []
    totalPage.value = 0
    throw new Error('获取数据失败')
  }).then((data: IPageResponseBody) => {
    dataList.value = data.page.records || []
    totalPage.value = data.page.total == null ? 0 : data.page.total
  }).catch((error: Error) => {
    ElMessage.error(error.message)
  }).finally(() => {
    dataListLoading.value = false
  })
}

// 重置搜索
const resetSearch = () => {
  dataForm.key = ''
  getDataList()
}

// 每页数量改变
const sizeChangeHandle = (val: number) => {
  pageSize.value = val
  pageIndex.value = 1
  getDataList()
}

// 当前页改变
const currentChangeHandle = (val: number) => {
  pageIndex.value = val
  getDataList()
}

// 多选处理
const selectionChangeHandle = (selections: any[]) => {
  dataListSelections.value = selections
}

// 新增/编辑处理
const addOrUpdateHandle = (id?: number) => {
  addOrUpdateVisible.value = true
  nextTick(() => {
    addOrUpdateRef.value?.init(id)
  })
}

// 删除处理
const deleteHandle = (id?: number) => {
  let ids = id ? [id] : dataListSelections.value.map((item: any) => item.seckillId)

  ElMessageBox.confirm(
    `确定要删除这 ${ids.length} 项吗?`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    http.request({
      url: http.adornUrl('/secondkill/sku/delete'),
      method: 'post',
      data: ids
    }).then((response: IHttpResponse) => {
      if (response && response.code === BusinessCode.SUCCESS) {
        ElMessage.success('删除成功')
        getDataList()
        return
      }
      throw new Error(response.msg || '删除失败')
    })
  }).catch((error: Error) => {
    ElMessage.error(error.message || '删除失败')
    // 取消删除
  })
}

// 页面激活时重新获取数据
onActivated(() => {
  getDataList()
})

// 初始化获取数据
getDataList()
</script>

<style scoped>
.mod-config {
  background: white;
  border-radius: 4px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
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

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  :deep(.el-form-item) {
    margin-bottom: 0.75rem;
  }
}
</style>
