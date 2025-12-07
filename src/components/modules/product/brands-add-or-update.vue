<template>
  <el-dialog
    :title="!dataForm.brandId ? '新增' : '修改'"
    :close-on-click-modal="false"
    v-model="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataFormRef" @keyup.enter="dataFormSubmit()" label-width="80px">
    <el-form-item label="" prop="brandName">
      <el-input v-model="dataForm.brandName" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="logo">
      <el-input v-model="dataForm.logo" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="description">
      <el-input v-model="dataForm.description" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="创建时间" prop="createTime" v-if="dataForm.brandId">
      <el-input v-model="formattedCreateTime" disabled placeholder="系统自动记录"></el-input>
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
import { ref, reactive, nextTick, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useHttp } from '@/composables/useHttp'
import { formatDate } from '@/utils/dateFormat'

const emit = defineEmits<{
  refreshDataList: []
}>()

const http = useHttp()

const visible = ref(false)
const dataFormRef = ref<FormInstance>()

const dataForm = reactive({
  brandId: 0,
  brandName: '',
  logo: '',
  description: '',
  createTime: ''
})

const dataRule: FormRules = {
  brandName: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  logo: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  createTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ]
}

const init = (id?: number) => {
  dataForm.brandId = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.brandId) {
      http.request({
        url: http.adornUrl(`/product/brands/info/${dataForm.brandId}`),
        method: 'get',
        params: http.adornParams()
      }).then((data: any) => {
        if (data && data.code === 0) {
          dataForm.brandName = data.brands.brandName
          dataForm.logo = data.brands.logo
          dataForm.description = data.brands.description
          dataForm.createTime = data.brands.createTime
        }
      })
    }
  })
}

// 表单提交
const dataFormSubmit = () => {
  dataFormRef.value?.validate((valid) => {
    if (valid) {
      http.request({
        url: http.adornUrl(`/product/brands/${!dataForm.brandId ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData({
          'brandId': dataForm.brandId || undefined,
          'brandName': dataForm.brandName,
          'logo': dataForm.logo,
          'description': dataForm.description
        })
      }).then((data: any) => {
        if (data && data.code === 0) {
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
          ElMessage.error(data.msg)
        }
      })
    }
  })
}

const formattedCreateTime = computed(() => {
  return formatDate(dataForm.createTime)
})

defineExpose({
  init
})
</script>
