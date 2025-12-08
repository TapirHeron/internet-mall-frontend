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
    <el-form-item label="" prop="createTime">
      <el-input v-model="dataForm.createTime" placeholder=""></el-input>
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
      }).then((response: IHttpResponse) => {
        if (response && response.code === 200) {
          return response.data
        }
      }).then((data: any) => {
          dataForm.brandName = data.brands.brandName
          dataForm.logo = data.brands.logo
          dataForm.description = data.brands.description
          dataForm.createTime = data.brands.createTime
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
          'description': dataForm.description,
          'createTime': dataForm.createTime
        })
      }).then((response: IHttpResponse) => {
        if (response && response.code === 200) {
          return response.data
        }
        ElMessage.error(response.msg)
      }).then((data: any) => {
        ElMessage({
          message: '操作成功',
          type: 'success',
          duration: 1500,
          onClose: () => {
            visible.value = false
            emit('refreshDataList')
          }
        })
      })
    }
  })
}

defineExpose({
  init
})
</script>
