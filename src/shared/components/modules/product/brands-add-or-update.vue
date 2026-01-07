<template>
  <el-dialog
    :title="!dataForm.brandId ? '新增品牌' : '编辑品牌'"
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

      <el-form-item label="品牌名称" prop="brandName">
        <el-input
          v-model="dataForm.brandName"
          placeholder="请输入品牌名称"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="品牌Logo" prop="logo">
        <el-input
          v-model="dataForm.logo"
          placeholder="请输入品牌Logo URL"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="品牌描述" prop="description">
        <el-input
          v-model="dataForm.description"
          type="textarea"
          placeholder="请输入品牌描述"
          clearable>
        </el-input>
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
  brandId: 0,
  brandName: '',
  logo: '',
  description: ''
})

// 表单验证规则
const dataRule: FormRules = {
  brandName: [
    { required: true, message: '品牌名称不能为空', trigger: 'blur' }
  ],
  logo: [
    { required: true, message: '品牌Logo不能为空', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '品牌描述不能为空', trigger: 'blur' }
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
      const requestMethod = dataForm.brandId ? 'put' : 'post'
      const url = dataForm.brandId
        ? http.adornUrl(`/product/brands/update`)
        : http.adornUrl('/product/brands/save')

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
      }).catch((error: Error) => {
        ElMessage.error(error.message)
      }).finally(() => {
        submitLoading.value = false
      })
    }
  })
}

// 初始化
const init = (id?: number) => {
  dataForm.brandId = id || 0
  visible.value = true

  nextTick(() => {
    dataFormRef.value?.resetFields()

    if (dataForm.brandId) {
      // 编辑模式：加载数据
      http.request({
        url: http.adornUrl(`/product/brands/info/${dataForm.brandId}`),
        method: 'get'
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          Object.assign(dataForm, response.data.brands)
        }
      })
    } else {
      // 新增模式：设置默认值
      Object.assign(dataForm, {
        brandId: 0,
        brandName: '',
        logo: '',
        description: ''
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
