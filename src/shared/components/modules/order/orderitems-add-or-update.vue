<template>
  <el-dialog
    :title="!dataForm.id ? '新增订单项' : '编辑订单项'"
    :close-on-click-modal="false"
    v-model="visible"
    width="600px"
    @close="handleClose">
    <el-form
      :model="dataForm"
      :rules="dataRule"
      ref="dataFormRef"
      label-width="120px"
      label-position="right">

      <el-form-item label="订单ID" prop="orderId">
        <el-input
          v-model="dataForm.orderId"
          placeholder="请输入订单ID"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="商品ID" prop="productId">
        <el-input
          v-model="dataForm.productId"
          placeholder="请输入商品ID"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="商品名称" prop="productName">
        <el-input
          v-model="dataForm.productName"
          placeholder="请输入商品名称"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="商品图片" prop="productImage">
        <el-input
          v-model="dataForm.productImage"
          placeholder="请输入商品图片URL"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="商品价格" prop="productPrice">
        <el-input
          v-model="dataForm.productPrice"
          placeholder="请输入商品价格"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="购买数量" prop="quantity">
        <el-input-number
          v-model="dataForm.quantity"
          :min="1"
          controls-position="right">
        </el-input-number>
      </el-form-item>

      <el-form-item label="实际金额" prop="realAmount">
        <el-input
          v-model="dataForm.realAmount"
          placeholder="请输入实际金额"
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
  id: 0,
  orderId: '',
  productId: '',
  productName: '',
  productImage: '',
  productPrice: '',
  quantity: 1,
  realAmount: ''
})

// 表单验证规则
const dataRule: FormRules = {
  orderId: [
    { required: true, message: '订单ID不能为空', trigger: 'blur' }
  ],
  productId: [
    { required: true, message: '商品ID不能为空', trigger: 'blur' }
  ],
  productName: [
    { required: true, message: '商品名称不能为空', trigger: 'blur' }
  ],
  productImage: [
    { required: true, message: '商品图片不能为空', trigger: 'blur' }
  ],
  productPrice: [
    { required: true, message: '商品价格不能为空', trigger: 'blur' }
  ],
  quantity: [
    { required: true, message: '购买数量不能为空', trigger: 'blur' }
  ],
  realAmount: [
    { required: true, message: '实际金额不能为空', trigger: 'blur' }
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
      const requestMethod = dataForm.id ? 'put' : 'post'
      const url = dataForm.id
        ? http.adornUrl(`/order/orderitems/update`)
        : http.adornUrl('/order/orderitems/save')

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
  dataForm.id = id || 0
  visible.value = true

  nextTick(() => {
    dataFormRef.value?.resetFields()

    if (dataForm.id) {
      // 编辑模式：加载数据
      http.request({
        url: http.adornUrl(`/order/orderitems/info/${dataForm.id}`),
        method: 'get'
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          Object.assign(dataForm, response.data.orderitems)
        }
      })
    } else {
      // 新增模式：设置默认值
      Object.assign(dataForm, {
        id: 0,
        orderId: '',
        productId: '',
        productName: '',
        productImage: '',
        productPrice: '',
        quantity: 1,
        realAmount: ''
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
