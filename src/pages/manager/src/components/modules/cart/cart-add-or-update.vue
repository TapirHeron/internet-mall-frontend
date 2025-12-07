<template>
  <el-dialog
    :title="!dataForm.cartId ? '新增' : '修改'"
    :close-on-click-modal="false"
    v-model="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataFormRef" @keyup.enter="dataFormSubmit()" label-width="80px">
    <el-form-item label="" prop="userId">
      <el-input v-model="dataForm.userId" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="productId">
      <el-input v-model="dataForm.productId" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="productName">
      <el-input v-model="dataForm.productName" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="productImage">
      <el-input v-model="dataForm.productImage" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="productPrice">
      <el-input v-model="dataForm.productPrice" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="quantity">
      <el-input v-model="dataForm.quantity" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="是否选中" prop="isChecked">
      <el-input v-model="dataForm.isChecked" placeholder="是否选中"></el-input>
    </el-form-item>
    <el-form-item label="" prop="createTime">
      <el-input v-model="dataForm.createTime" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="updateTime">
      <el-input v-model="dataForm.updateTime" placeholder=""></el-input>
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
import { useHttp } from '@manager/src/composables/useHttp'

const emit = defineEmits<{
  refreshDataList: []
}>()

const http = useHttp()

const visible = ref(false)
const dataFormRef = ref<FormInstance>()

const dataForm = reactive({
  cartId: 0,
  userId: '',
  productId: '',
  productName: '',
  productImage: '',
  productPrice: '',
  quantity: '',
  isChecked: '',
  createTime: '',
  updateTime: ''
})

const dataRule: FormRules = {
  userId: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  productId: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  productName: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  productImage: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  productPrice: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  quantity: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  isChecked: [
    { required: true, message: '是否选中不能为空', trigger: 'blur' }
  ],
  createTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  updateTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ]
}

const init = (id?: number) => {
  dataForm.cartId = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.cartId) {
      http.request({
        url: http.adornUrl(`/cart/cart/info/${dataForm.cartId}`),
        method: 'get',
        params: http.adornParams()
      }).then((data: any) => {
        if (data && data.code === 0) {
          dataForm.userId = data.cart.userId
          dataForm.productId = data.cart.productId
          dataForm.productName = data.cart.productName
          dataForm.productImage = data.cart.productImage
          dataForm.productPrice = data.cart.productPrice
          dataForm.quantity = data.cart.quantity
          dataForm.isChecked = data.cart.isChecked
          dataForm.createTime = data.cart.createTime
          dataForm.updateTime = data.cart.updateTime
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
        url: http.adornUrl(`/cart/cart/${!dataForm.cartId ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData({
          'cartId': dataForm.cartId || undefined,
          'userId': dataForm.userId,
          'productId': dataForm.productId,
          'productName': dataForm.productName,
          'productImage': dataForm.productImage,
          'productPrice': dataForm.productPrice,
          'quantity': dataForm.quantity,
          'isChecked': dataForm.isChecked,
          'createTime': dataForm.createTime,
          'updateTime': dataForm.updateTime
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

defineExpose({
  init
})
</script>
