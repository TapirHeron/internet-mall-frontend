<template>
  <div class="mod-config">
    <el-form :inline="true" :model="dataForm" @keyup.enter="getDataList()">
      <el-form-item>
        <el-input v-model="dataForm.key" placeholder="参数名" clearable></el-input>
      </el-form-item>
      <el-form-item>
        <el-button @click="getDataList()">查询</el-button>
        <el-button v-if="isAuth('secondkill:sku:save')" type="primary" @click="addOrUpdateHandle()">新增</el-button>
        <el-button v-if="isAuth('secondkill:sku:delete')" type="danger" @click="deleteHandle()" :disabled="dataListSelections.length <= 0">批量删除</el-button>
      </el-form-item>
    </el-form>
    <el-table
      :data="dataList"
      border
      v-loading="dataListLoading"
      @selection-change="selectionChangeHandle"
      style="width: 100%;">
      <el-table-column
        type="selection"
        header-align="center"
        align="center"
        width="50">
      </el-table-column>
      <el-table-column
        prop="seckillId"
        header-align="center"
        align="center"
        label="">
      </el-table-column>
      <el-table-column
        prop="sessionId"
        header-align="center"
        align="center"
        label="">
      </el-table-column>
      <el-table-column
        prop="productId"
        header-align="center"
        align="center"
        label="">
      </el-table-column>
      <el-table-column
        prop="seckillPrice"
        header-align="center"
        align="center"
        label="秒杀价">
      </el-table-column>
      <el-table-column
        prop="seckillCount"
        header-align="center"
        align="center"
        label="秒杀总量">
      </el-table-column>
      <el-table-column
        prop="seckillLimit"
        header-align="center"
        align="center"
        label="每人限购">
      </el-table-column>
      <el-table-column
        prop="seckillStock"
        header-align="center"
        align="center"
        label="秒杀库存">
      </el-table-column>
      <el-table-column
        prop="seckillSort"
        header-align="center"
        align="center"
        label="排序">
      </el-table-column>
      <el-table-column
        prop="startTime"
        header-align="center"
        align="center"
        label="秒杀开始时间">
      </el-table-column>
      <el-table-column
        prop="endTime"
        header-align="center"
        align="center"
        label="秒杀结束时间">
      </el-table-column>
      <el-table-column
        fixed="right"
        header-align="center"
        align="center"
        width="150"
        label="操作">
        <template #default="scope">
          <el-button type="text" size="small" @click="addOrUpdateHandle(scope.row.seckillId)">修改</el-button>
          <el-button type="text" size="small" @click="deleteHandle(scope.row.seckillId)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      @size-change="sizeChangeHandle"
      @current-change="currentChangeHandle"
      :current-page="pageIndex"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pageSize"
      :total="totalPage"
      layout="total, sizes, prev, pager, next, jumper">
    </el-pagination>
    <!-- 弹窗, 新增 / 修改 -->
    <add-or-update v-if="addOrUpdateVisible" ref="addOrUpdateRef" @refreshDataList="getDataList"></add-or-update>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onActivated } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import AddOrUpdate from './sku-add-or-update.vue'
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
    url: http.adornUrl('/secondkill/sku/list'),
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
    return item.seckillId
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
      url: http.adornUrl('/secondkill/sku/delete'),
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
      } else {
        ElMessage.error(response.msg)
      }
    })
  })
}

onActivated(() => {
  getDataList()
})
</script>
