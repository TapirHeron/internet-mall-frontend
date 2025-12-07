<template>
  <el-dialog
    :title="!dataForm.categoryId ? '新增' : '修改'"
    :close-on-click-modal="false"
    v-model="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataFormRef" @keyup.enter="dataFormSubmit()" label-width="80px">
    <el-form-item label="" prop="categoryName">
      <el-input v-model="dataForm.categoryName" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="父分类ID" prop="parentId">
      <el-input v-model="dataForm.parentId" placeholder="父分类ID"></el-input>
    </el-form-item>
    <el-form-item label="分类层级" prop="level">
      <el-input v-model="dataForm.level" placeholder="分类层级"></el-input>
    </el-form-item>
    <el-form-item label="" prop="sortOrder">
      <el-input v-model="dataForm.sortOrder" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="创建时间" prop="createTime" v-if="dataForm.categoryId">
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
import { useHttp } from '@shared/composables/useHttp'
import { formatDate } from '@shared/utils/dateFormat'

const emit = defineEmits<{
  refreshDataList: []
}>()

const http = useHttp()

const visible = ref(false)
const dataFormRef = ref<FormInstance>()

const dataForm = reactive({
  categoryId: 0,
  categoryName: '',
  parentId: '',
  level: '',
  sortOrder: '',
  createTime: ''
})

const dataRule: FormRules = {
  categoryName: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  parentId: [
    { required: true, message: '父分类ID不能为空', trigger: 'blur' }
  ],
  level: [
    { required: true, message: '分类层级不能为空', trigger: 'blur' }
  ],
  sortOrder: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  createTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ]
}

const init = (id?: number) => {
  dataForm.categoryId = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.categoryId) {
      http.request({
        url: http.adornUrl(`/product/productcategory/info/${dataForm.categoryId}`),
        method: 'get',
        params: http.adornParams()
      }).then((data: any) => {
        if (data && data.code === 0) {
          dataForm.categoryName = data.productCategory.categoryName
          dataForm.parentId = data.productCategory.parentId
          dataForm.level = data.productCategory.level
          dataForm.sortOrder = data.productCategory.sortOrder
          dataForm.createTime = data.productCategory.createTime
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
        url: http.adornUrl(`/product/productcategory/${!dataForm.categoryId ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData({
          'categoryId': dataForm.categoryId || undefined,
          'categoryName': dataForm.categoryName,
          'parentId': dataForm.parentId,
          'level': dataForm.level,
          'sortOrder': dataForm.sortOrder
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
