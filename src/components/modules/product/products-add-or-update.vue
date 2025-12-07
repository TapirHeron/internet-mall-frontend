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
    <el-form-item label="创建时间" prop="createTime" v-if="dataForm.productId">
      <el-input v-model="formattedCreateTime" disabled placeholder="系统自动记录"></el-input>
    </el-form-item>
    <el-form-item label="更新时间" prop="updateTime" v-if="dataForm.productId">
      <el-input v-model="formattedUpdateTime" disabled placeholder="系统自动记录"></el-input>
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
  ]
}

const formattedCreateTime = computed(() => {
  return formatDate(dataForm.createTime)
})

const formattedUpdateTime = computed(() => {
  return formatDate(dataForm.updateTime)
})

const init = (id?: number) => {
  dataForm.productId = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.productId) {
      http.request({
        url: http.adornUrl(`/product/products/info/${dataForm.productId}`),
        method: 'get',
        params: http.adornParams()
      }).then((data: any) => {
        if (data && data.code === 0) {
          dataForm.productName = data.products.productName
          dataForm.subTitle = data.products.subTitle
          dataForm.categoryId = data.products.categoryId
          dataForm.brandId = data.products.brandId
          dataForm.price = data.products.price
          dataForm.originalPrice = data.products.originalPrice
          dataForm.stock = data.products.stock
          dataForm.mainImage = data.products.mainImage
          dataForm.imagesJson = data.products.imagesJson
          dataForm.detailHtml = data.products.detailHtml
          dataForm.saleCount = data.products.saleCount
          dataForm.isPublished = data.products.isPublished
          dataForm.auditStatus = data.products.auditStatus
          dataForm.createTime = data.products.createTime
          dataForm.updateTime = data.products.updateTime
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
          'auditStatus': dataForm.auditStatus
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
