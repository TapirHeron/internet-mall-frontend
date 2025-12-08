<template>
  <el-dialog
    :title="!dataForm.seckillId ? '新增' : '修改'"
    :close-on-click-modal="false"
    v-model="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataFormRef" @keyup.enter="dataFormSubmit()" label-width="80px">
    <el-form-item label="" prop="sessionId">
      <el-input v-model="dataForm.sessionId" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="productId">
      <el-input v-model="dataForm.productId" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="秒杀价" prop="seckillPrice">
      <el-input v-model="dataForm.seckillPrice" placeholder="秒杀价"></el-input>
    </el-form-item>
    <el-form-item label="秒杀总量" prop="seckillCount">
      <el-input v-model="dataForm.seckillCount" placeholder="秒杀总量"></el-input>
    </el-form-item>
    <el-form-item label="每人限购" prop="seckillLimit">
      <el-input v-model="dataForm.seckillLimit" placeholder="每人限购"></el-input>
    </el-form-item>
    <el-form-item label="秒杀库存" prop="seckillStock">
      <el-input v-model="dataForm.seckillStock" placeholder="秒杀库存"></el-input>
    </el-form-item>
    <el-form-item label="排序" prop="seckillSort">
      <el-input v-model="dataForm.seckillSort" placeholder="排序"></el-input>
    </el-form-item>
    <el-form-item label="秒杀开始时间" prop="startTime">
      <el-input v-model="dataForm.startTime" placeholder="秒杀开始时间"></el-input>
    </el-form-item>
    <el-form-item label="秒杀结束时间" prop="endTime">
      <el-input v-model="dataForm.endTime" placeholder="秒杀结束时间"></el-input>
    </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useHttp } from '@shared/composables/useHttp'
import { IHttpResponse } from '@/types/interface'

const http = useHttp()
const emit = defineEmits<{
  refreshDataList: []
}>()

const visible = ref(false)
const dataFormRef = ref<FormInstance>()

const dataForm = reactive({
  seckillId: 0,
  sessionId: '',
  productId: '',
  seckillPrice: '',
  seckillCount: '',
  seckillLimit: '',
  seckillStock: '',
  seckillSort: '',
  startTime: '',
  endTime: ''
})

const dataRule: FormRules = {
  sessionId: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  productId: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  seckillPrice: [
    { required: true, message: '秒杀价不能为空', trigger: 'blur' }
  ],
  seckillCount: [
    { required: true, message: '秒杀总量不能为空', trigger: 'blur' }
  ],
  seckillLimit: [
    { required: true, message: '每人限购不能为空', trigger: 'blur' }
  ],
  seckillStock: [
    { required: true, message: '秒杀库存不能为空', trigger: 'blur' }
  ],
  seckillSort: [
    { required: true, message: '排序不能为空', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '秒杀开始时间不能为空', trigger: 'blur' }
  ],
  endTime: [
    { required: true, message: '秒杀结束时间不能为空', trigger: 'blur' }
  ]
}

const init = (id?: number) => {
  dataForm.seckillId = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.seckillId) {
      http.request({
        url: http.adornUrl(`/secondkill/sku/info/${dataForm.seckillId}`),
        method: 'get',
      }).then((response: IHttpResponse) => {
        if (response && response.code === 200) {
          return response.data
        }
      }).then((data: any) => {
        const sku = data?.sku
        dataForm.sessionId = sku.sessionId
        dataForm.productId = sku.productId
        dataForm.seckillPrice = sku.seckillPrice
        dataForm.seckillCount = sku.seckillCount
        dataForm.seckillLimit = sku.seckillLimit
        dataForm.seckillStock = sku.seckillStock
        dataForm.seckillSort = sku.seckillSort
        dataForm.startTime = sku.startTime
        dataForm.endTime = sku.endTime
      })
    }
  })
}

// 表单提交
const dataFormSubmit = () => {
  dataFormRef.value?.validate((valid) => {
    if (valid) {
      http.request({
        url: http.adornUrl(`/secondkill/sku/${!dataForm.seckillId ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData({
          'seckillId': dataForm.seckillId || undefined,
          'sessionId': dataForm.sessionId,
          'productId': dataForm.productId,
          'seckillPrice': dataForm.seckillPrice,
          'seckillCount': dataForm.seckillCount,
          'seckillLimit': dataForm.seckillLimit,
          'seckillStock': dataForm.seckillStock,
          'seckillSort': dataForm.seckillSort,
          'startTime': dataForm.startTime,
          'endTime': dataForm.endTime
        })
      }).then((response: IHttpResponse) => {
        if (response && response.code === 200) {
          ElMessage({
            message: '操作成功',
            type: 'success',
            duration: 1500,
            onClose: () => {
              visible.value = false
              emit('refreshDataList')
            }
          })
        } else {
          ElMessage.error(response.msg)
        }
      })
    }
  })
}

defineExpose({
  init
})
</script>
