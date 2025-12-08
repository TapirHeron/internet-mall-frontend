<template>
  <el-dialog
    :title="!dataForm.id ? '新增' : '修改'"
    :close-on-click-modal="false"
    v-model="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataFormRef" @keyup.enter="dataFormSubmit()" label-width="80px">
    <el-form-item label="" prop="orderId">
      <el-input v-model="dataForm.orderId" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="productId">
      <el-input v-model="dataForm.productId" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="商品快照名称" prop="productName">
      <el-input v-model="dataForm.productName" placeholder="商品快照名称"></el-input>
    </el-form-item>
    <el-form-item label="商品快照图片" prop="productImage">
      <el-input v-model="dataForm.productImage" placeholder="商品快照图片"></el-input>
    </el-form-item>
    <el-form-item label="下单时单价" prop="productPrice">
      <el-input v-model="dataForm.productPrice" placeholder="下单时单价"></el-input>
    </el-form-item>
    <el-form-item label="购买数量" prop="quantity">
      <el-input v-model="dataForm.quantity" placeholder="购买数量"></el-input>
    </el-form-item>
    <el-form-item label="优惠后金额" prop="realAmount">
      <el-input v-model="dataForm.realAmount" placeholder="优惠后金额"></el-input>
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
  id: 0,
  orderId: '',
  productId: '',
  productName: '',
  productImage: '',
  productPrice: '',
  quantity: '',
  realAmount: ''
})

const dataRule: FormRules = {
  orderId: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  productId: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  productName: [
    { required: true, message: '商品快照名称不能为空', trigger: 'blur' }
  ],
  productImage: [
    { required: true, message: '商品快照图片不能为空', trigger: 'blur' }
  ],
  productPrice: [
    { required: true, message: '下单时单价不能为空', trigger: 'blur' }
  ],
  quantity: [
    { required: true, message: '购买数量不能为空', trigger: 'blur' }
  ],
  realAmount: [
    { required: true, message: '优惠后金额不能为空', trigger: 'blur' }
  ]
}

const init = (id?: number) => {
  dataForm.id = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.id) {
      http.request({
        url: http.adornUrl(`/order/orderitems/info/${dataForm.id}`),
        method: 'get',
      }).then((response: IHttpResponse) => {
        if (response && response.code === 200) {
          return response.data
        }
      }).then((data: any) => {
        dataForm.orderId = data.orderItems.orderId
        dataForm.productId = data.orderItems.productId
        dataForm.productName = data.orderItems.productName
        dataForm.productImage = data.orderItems.productImage
        dataForm.productPrice = data.orderItems.productPrice
        dataForm.quantity = data.orderItems.quantity
        dataForm.realAmount = data.orderItems.realAmount
      })
    }
  })
}

// 表单提交
const dataFormSubmit = () => {
  dataFormRef.value?.validate((valid) => {
    if (valid) {
      http.request({
        url: http.adornUrl(`/order/orderitems/${!dataForm.id ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData({
          'id': dataForm.id || undefined,
          'orderId': dataForm.orderId,
          'productId': dataForm.productId,
          'productName': dataForm.productName,
          'productImage': dataForm.productImage,
          'productPrice': dataForm.productPrice,
          'quantity': dataForm.quantity,
          'realAmount': dataForm.realAmount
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
