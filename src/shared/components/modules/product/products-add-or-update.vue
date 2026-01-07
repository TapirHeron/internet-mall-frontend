<template>
  <el-dialog
    :title="!dataForm.productId ? '新增商品' : '编辑商品'"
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

      <el-form-item label="商品名称" prop="productName">
        <el-input
          v-model="dataForm.productName"
          placeholder="请输入商品名称"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="品牌ID" prop="brandId">
        <el-input
          v-model="dataForm.brandId"
          placeholder="请输入品牌ID"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="分类ID" prop="categoryId">
        <el-input
          v-model="dataForm.categoryId"
          placeholder="请输入分类ID"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="价格" prop="price">
        <el-input
          v-model="dataForm.price"
          placeholder="请输入价格"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="库存" prop="stock">
        <el-input-number
          v-model="dataForm.stock"
          :min="0"
          controls-position="right">
        </el-input-number>
      </el-form-item>

      <el-form-item label="商品主图" prop="imagesJson">
        <el-input
          v-model="dataForm.imagesJson"
          placeholder="请输入商品主图URL"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="商品详情" prop="detailHtml">
        <el-input
          v-model="dataForm.detailHtml"
          type="textarea"
          placeholder="请输入商品详情"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="dataForm.isPublished">
          <el-radio :label="1">上架</el-radio>
          <el-radio :label="0">下架</el-radio>
        </el-radio-group>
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
  productId: 0,
  productName: '',
  brandId: '',
  categoryId: '',
  price: '',
  stock: 0,
  imagesJson: '',
  detailHtml: '',
  isPublished: 1
})

// 表单验证规则
const dataRule: FormRules = {
  productName: [
    { required: true, message: '商品名称不能为空', trigger: 'blur' }
  ],
  brandId: [
    { required: true, message: '品牌ID不能为空', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '分类ID不能为空', trigger: 'blur' }
  ],
  price: [
    { required: true, message: '价格不能为空', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '库存不能为空', trigger: 'blur' }
  ],
  isPublished: [
    { required: true, message: '状态不能为空', trigger: 'change' }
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
      const requestMethod = dataForm.productId ? 'put' : 'post'
      const url = dataForm.productId
        ? http.adornUrl(`/product/products/update`)
        : http.adornUrl('/product/products/save')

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
  dataForm.productId = id || 0
  visible.value = true

  nextTick(() => {
    dataFormRef.value?.resetFields()

    if (dataForm.productId) {
      // 编辑模式：加载数据
      http.request({
        url: http.adornUrl(`/product/products/info/${dataForm.productId}`),
        method: 'get'
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          Object.assign(dataForm, response.data.products)
        }
      })
    } else {
      // 新增模式：设置默认值
      Object.assign(dataForm, {
        productId: 0,
        productName: '',
        brandId: '',
        categoryId: '',
        price: '',
        stock: 0,
        imagesJson: '',
        detailHtml: '',
        isPublished: 1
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
