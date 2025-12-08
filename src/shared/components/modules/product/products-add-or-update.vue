<template>
  <el-dialog
    :title="!dataForm.productId ? '新增' : '修改'"
    :close-on-click-modal="false"
    v-model="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataFormRef" @keyup.enter="dataFormSubmit()" label-width="80px">
    <el-form-item label="" prop="productName">
      <el-input v-model="dataForm.productName" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="商品副标题" prop="subTitle">
      <el-input v-model="dataForm.subTitle" placeholder="商品副标题"></el-input>
    </el-form-item>
    <el-form-item label="" prop="categoryId">
      <el-input v-model="dataForm.categoryId" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="brandId">
      <el-input v-model="dataForm.brandId" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="商品价格" prop="price">
      <el-input v-model="dataForm.price" placeholder="商品价格"></el-input>
    </el-form-item>
    <el-form-item label="原价" prop="originalPrice">
      <el-input v-model="dataForm.originalPrice" placeholder="原价"></el-input>
    </el-form-item>
    <el-form-item label="总库存" prop="stock">
      <el-input v-model="dataForm.stock" placeholder="总库存"></el-input>
    </el-form-item>
    <el-form-item label="主图" prop="mainImage">
      <el-input v-model="dataForm.mainImage" placeholder="主图"></el-input>
    </el-form-item>
    <el-form-item label="商品图册" prop="imagesJson">
      <el-input v-model="dataForm.imagesJson" placeholder="商品图册"></el-input>
    </el-form-item>
    <el-form-item label="商品详情" prop="detailHtml">
      <el-input v-model="dataForm.detailHtml" placeholder="商品详情"></el-input>
    </el-form-item>
    <el-form-item label="销量" prop="saleCount">
      <el-input v-model="dataForm.saleCount" placeholder="销量"></el-input>
    </el-form-item>
    <el-form-item label="上架状态" prop="isPublished">
      <el-input v-model="dataForm.isPublished" placeholder="上架状态"></el-input>
    </el-form-item>
    <el-form-item label="审核状态" prop="auditStatus">
      <el-input v-model="dataForm.auditStatus" placeholder="审核状态"></el-input>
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
import { useHttp } from '@shared/composables/useHttp'
import { IHttpResponse } from '@/types/interface'

const http = useHttp()
const emit = defineEmits<{
  refreshDataList: []
}>()

const visible = ref(false)
const dataFormRef = ref<FormInstance>()

const dataForm = reactive({
  productId: 0,
  productName: '',
  subTitle: '',
  categoryId: '',
  brandId: '',
  price: '',
  originalPrice: '',
  stock: '',
  mainImage: '',
  imagesJson: '',
  detailHtml: '',
  saleCount: '',
  isPublished: '',
  auditStatus: '',
  createTime: '',
  updateTime: ''
})

const dataRule: FormRules = {
  productName: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  subTitle: [
    { required: true, message: '商品副标题不能为空', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  brandId: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  price: [
    { required: true, message: '商品价格不能为空', trigger: 'blur' }
  ],
  originalPrice: [
    { required: true, message: '原价不能为空', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '总库存不能为空', trigger: 'blur' }
  ],
  mainImage: [
    { required: true, message: '主图不能为空', trigger: 'blur' }
  ],
  imagesJson: [
    { required: true, message: '商品图册不能为空', trigger: 'blur' }
  ],
  detailHtml: [
    { required: true, message: '商品详情不能为空', trigger: 'blur' }
  ],
  saleCount: [
    { required: true, message: '销量不能为空', trigger: 'blur' }
  ],
  isPublished: [
    { required: true, message: '上架状态不能为空', trigger: 'blur' }
  ],
  auditStatus: [
    { required: true, message: '审核状态不能为空', trigger: 'blur' }
  ],
  createTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  updateTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ]
}

const init = (id?: number) => {
  dataForm.productId = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.productId) {
      http.request({
        url: http.adornUrl(`/product/products/info/${dataForm.productId}`),
        method: 'get',
      }).then((response: IHttpResponse) => {
        if (response && response.code === 200) {
          return response.data
        }
      }).then((data: any) => {
        const products = data?.products
        dataForm.productName = products.productName
        dataForm.subTitle = products.subTitle
        dataForm.categoryId = products.categoryId
        dataForm.brandId = products.brandId
        dataForm.price = products.price
        dataForm.originalPrice = products.originalPrice
        dataForm.stock = products.stock
        dataForm.mainImage = products.mainImage
        dataForm.imagesJson = products.imagesJson
        dataForm.detailHtml = products.detailHtml
        dataForm.saleCount = products.saleCount
        dataForm.isPublished = products.isPublished
        dataForm.auditStatus = products.auditStatus
        dataForm.createTime = products.createTime
        dataForm.updateTime = products.updateTime
      })
    }
  })
}

// 表单提交
const dataFormSubmit = () => {
  dataFormRef.value?.validate((valid) => {
    if (valid) {
      http.request({
        url: http.adornUrl(`/product/products/${!dataForm.productId ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData({
          'productId': dataForm.productId || undefined,
          'productName': dataForm.productName,
          'subTitle': dataForm.subTitle,
          'categoryId': dataForm.categoryId,
          'brandId': dataForm.brandId,
          'price': dataForm.price,
          'originalPrice': dataForm.originalPrice,
          'stock': dataForm.stock,
          'mainImage': dataForm.mainImage,
          'imagesJson': dataForm.imagesJson,
          'detailHtml': dataForm.detailHtml,
          'saleCount': dataForm.saleCount,
          'isPublished': dataForm.isPublished,
          'auditStatus': dataForm.auditStatus,
          'createTime': dataForm.createTime,
          'updateTime': dataForm.updateTime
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
