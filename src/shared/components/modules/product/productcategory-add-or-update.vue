<template>
  <el-dialog
    :title="!dataForm.categoryId ? '新增商品分类' : '编辑商品分类'"
    :close-on-click-modal="false"
    v-model="visible"
    width="600px"
    @close="handleClose">
    <el-form
      :model="dataForm"
      :rules="dataRule"
      ref="dataFormRef"
      label-width="100px"
      label-position="right">

      <el-form-item label="分类名称" prop="categoryName">
        <el-input
          v-model="dataForm.categoryName"
          placeholder="请输入分类名称"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="父分类ID" prop="parentId">
        <el-input
          v-model="dataForm.parentId"
          placeholder="请输入父分类ID"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="分类层级" prop="level">
        <el-input-number
          v-model="dataForm.level"
          :min="0"
          controls-position="right">
        </el-input-number>
      </el-form-item>

      <el-form-item label="排序" prop="sortOrder">
        <el-input-number
          v-model="dataForm.sortOrder"
          :min="0"
          controls-position="right">
        </el-input-number>
      </el-form-item>

    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
          type="primary"
          @click="dataFormSubmit()"
          :loading="submitLoading">
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { useHttp } from '@/shared/composables/useHttp'
import { IHttpResponse } from '@/types/interface'
import { BusinessCode } from '@/constants/response'

const http = useHttp()
const emit = defineEmits<{
  refreshDataList: []
}>()

const visible = ref(false)
const submitLoading = ref(false)
const dataFormRef = ref<FormInstance>()

// 表单数据
const dataForm = reactive({
  categoryId: 0,
  categoryName: '',
  parentId: '',
  level: 0,
  sortOrder: 0
})

// 表单验证规则
const dataRule: FormRules = {
  categoryName: [
    { required: true, message: '分类名称不能为空', trigger: 'blur' }
  ],
  parentId: [
    { required: true, message: '父分类ID不能为空', trigger: 'blur' }
  ],
  level: [
    { required: true, message: '分类层级不能为空', trigger: 'blur' }
  ],
  sortOrder: [
    { required: true, message: '排序不能为空', trigger: 'blur' }
  ]
}

// 关闭弹窗
const handleClose = () => {
  visible.value = false
}

// 提交表单
const dataFormSubmit = () => {
  dataFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      submitLoading.value = true
      const requestMethod = dataForm.categoryId ? 'put' : 'post'
      const url = dataForm.categoryId
        ? http.adornUrl(`/product/productcategory/update`)
        : http.adornUrl('/product/productcategory/save')

      http.request({
        url: url,
        method: requestMethod,
        data: http.adornData(dataForm)
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          ElMessage.success('操作成功')
          handleClose()
          emit('refreshDataList')
          return
        }
        throw new Error(response.msg || '操作失败')
      }).catch((err: Error) => {
        ElMessage.error(err.message)
      }).finally(() => {
        submitLoading.value = false
      })
    }
  })
}

// 初始化
const init = (id?: number) => {
  dataForm.categoryId = id || 0
  visible.value = true

  nextTick(() => {
    dataFormRef.value?.resetFields()

    if (dataForm.categoryId) {
      // 编辑模式：加载数据
      http.request({
        url: http.adornUrl(`/product/productcategory/info/${dataForm.categoryId}`),
        method: 'get'
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          Object.assign(dataForm, response.data.productcategory)
        }
      })
    } else {
      // 新增模式：设置默认值
      Object.assign(dataForm, {
        categoryId: 0,
        categoryName: '',
        parentId: '',
        level: 0,
        sortOrder: 0
      })
    }
  })
}

// 暴露方法给父组件
defineExpose({
  init
})
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}
</style>
