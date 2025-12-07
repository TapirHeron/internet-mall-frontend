<template>
  <el-dialog
    :title="!dataForm.orderId ? '新增' : '修改'"
    :close-on-click-modal="false"
    v-model="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataFormRef" @keyup.enter="dataFormSubmit()" label-width="80px">
    <el-form-item label="订单编号" prop="orderSn">
      <el-input v-model="dataForm.orderSn" placeholder="订单编号"></el-input>
    </el-form-item>
    <el-form-item label="用户ID" prop="userId">
      <el-input v-model="dataForm.userId" placeholder="用户ID"></el-input>
    </el-form-item>
    <el-form-item label="订单总金额" prop="totalAmount">
      <el-input v-model="dataForm.totalAmount" placeholder="订单总金额"></el-input>
    </el-form-item>
    <el-form-item label="支付金额" prop="payAmount">
      <el-input v-model="dataForm.payAmount" placeholder="支付金额"></el-input>
    </el-form-item>
    <el-form-item label="运费" prop="freightAmount">
      <el-input v-model="dataForm.freightAmount" placeholder="运费"></el-input>
    </el-form-item>
    <el-form-item label="促销优惠" prop="promotionAmount">
      <el-input v-model="dataForm.promotionAmount" placeholder="促销优惠"></el-input>
    </el-form-item>
    <el-form-item label="优惠券优惠" prop="couponAmount">
      <el-input v-model="dataForm.couponAmount" placeholder="优惠券优惠"></el-input>
    </el-form-item>
    <el-form-item label="支付方式" prop="payType">
      <el-input v-model="dataForm.payType" placeholder="支付方式"></el-input>
    </el-form-item>
    <el-form-item label="订单状态" prop="status">
      <el-input v-model="dataForm.status" placeholder="订单状态"></el-input>
    </el-form-item>
    <el-form-item label="收货人" prop="receiverName">
      <el-input v-model="dataForm.receiverName" placeholder="收货人"></el-input>
    </el-form-item>
    <el-form-item label="收货电话" prop="receiverPhone">
      <el-input v-model="dataForm.receiverPhone" placeholder="收货电话"></el-input>
    </el-form-item>
    <el-form-item label="省" prop="receiverProvince">
      <el-input v-model="dataForm.receiverProvince" placeholder="省"></el-input>
    </el-form-item>
    <el-form-item label="市" prop="receiverCity">
      <el-input v-model="dataForm.receiverCity" placeholder="市"></el-input>
    </el-form-item>
    <el-form-item label="区" prop="receiverRegion">
      <el-input v-model="dataForm.receiverRegion" placeholder="区"></el-input>
    </el-form-item>
    <el-form-item label="详细地址" prop="receiverDetailAddress">
      <el-input v-model="dataForm.receiverDetailAddress" placeholder="详细地址"></el-input>
    </el-form-item>
    <el-form-item label="支付时间" prop="paymentTime">
      <el-input v-model="dataForm.paymentTime" placeholder="支付时间"></el-input>
    </el-form-item>
    <el-form-item label="发货时间" prop="deliveryTime">
      <el-input v-model="dataForm.deliveryTime" placeholder="发货时间"></el-input>
    </el-form-item>
    <el-form-item label="确认收货时间" prop="receiveTime">
      <el-input v-model="dataForm.receiveTime" placeholder="确认收货时间"></el-input>
    </el-form-item>
    <el-form-item label="创建时间" prop="createTime" v-if="dataForm.orderId">
      <el-input v-model="formattedCreateTime" disabled placeholder="系统自动记录"></el-input>
    </el-form-item>
    <el-form-item label="更新时间" prop="updateTime" v-if="dataForm.orderId">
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
import { useHttp } from '@shared/composables/useHttp'
import { formatDate } from '@shared/utils/dateFormat'

const emit = defineEmits<{
  refreshDataList: []
}>()

const http = useHttp()

const visible = ref(false)
const dataFormRef = ref<FormInstance>()

const dataForm = reactive({
  orderId: 0,
  orderSn: '',
  userId: '',
  totalAmount: '',
  payAmount: '',
  freightAmount: '',
  promotionAmount: '',
  couponAmount: '',
  payType: '',
  status: '',
  receiverName: '',
  receiverPhone: '',
  receiverProvince: '',
  receiverCity: '',
  receiverRegion: '',
  receiverDetailAddress: '',
  paymentTime: '',
  deliveryTime: '',
  receiveTime: '',
  createTime: '',
  updateTime: ''
})

const dataRule: FormRules = {
  orderSn: [
    { required: true, message: '订单编号不能为空', trigger: 'blur' }
  ],
  userId: [
    { required: true, message: '用户ID不能为空', trigger: 'blur' }
  ],
  totalAmount: [
    { required: true, message: '订单总金额不能为空', trigger: 'blur' }
  ],
  payAmount: [
    { required: true, message: '支付金额不能为空', trigger: 'blur' }
  ],
  freightAmount: [
    { required: true, message: '运费不能为空', trigger: 'blur' }
  ],
  promotionAmount: [
    { required: true, message: '促销优惠不能为空', trigger: 'blur' }
  ],
  couponAmount: [
    { required: true, message: '优惠券优惠不能为空', trigger: 'blur' }
  ],
  payType: [
    { required: true, message: '支付方式不能为空', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '订单状态不能为空', trigger: 'blur' }
  ],
  receiverName: [
    { required: true, message: '收货人不能为空', trigger: 'blur' }
  ],
  receiverPhone: [
    { required: true, message: '收货电话不能为空', trigger: 'blur' }
  ],
  receiverProvince: [
    { required: true, message: '省不能为空', trigger: 'blur' }
  ],
  receiverCity: [
    { required: true, message: '市不能为空', trigger: 'blur' }
  ],
  receiverRegion: [
    { required: true, message: '区不能为空', trigger: 'blur' }
  ],
  receiverDetailAddress: [
    { required: true, message: '详细地址不能为空', trigger: 'blur' }
  ],
  paymentTime: [
    { required: true, message: '支付时间不能为空', trigger: 'blur' }
  ],
  deliveryTime: [
    { required: true, message: '发货时间不能为空', trigger: 'blur' }
  ],
  receiveTime: [
    { required: true, message: '确认收货时间不能为空', trigger: 'blur' }
  ],
  createTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  updateTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ]
}

const init = (id?: number) => {
  dataForm.orderId = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.orderId) {
      http.request({
        url: http.adornUrl(`/order/orders/info/${dataForm.orderId}`),
        method: 'get',
        params: http.adornParams()
      }).then((data: any) => {
        if (data && data.code === 0) {
          dataForm.orderSn = data.orders.orderSn
          dataForm.userId = data.orders.userId
          dataForm.totalAmount = data.orders.totalAmount
          dataForm.payAmount = data.orders.payAmount
          dataForm.freightAmount = data.orders.freightAmount
          dataForm.promotionAmount = data.orders.promotionAmount
          dataForm.couponAmount = data.orders.couponAmount
          dataForm.payType = data.orders.payType
          dataForm.status = data.orders.status
          dataForm.receiverName = data.orders.receiverName
          dataForm.receiverPhone = data.orders.receiverPhone
          dataForm.receiverProvince = data.orders.receiverProvince
          dataForm.receiverCity = data.orders.receiverCity
          dataForm.receiverRegion = data.orders.receiverRegion
          dataForm.receiverDetailAddress = data.orders.receiverDetailAddress
          dataForm.paymentTime = data.orders.paymentTime
          dataForm.deliveryTime = data.orders.deliveryTime
          dataForm.receiveTime = data.orders.receiveTime
          dataForm.createTime = data.orders.createTime
          dataForm.updateTime = data.orders.updateTime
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
        url: http.adornUrl(`/order/orders/${!dataForm.orderId ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData({
          'orderId': dataForm.orderId || undefined,
          'orderSn': dataForm.orderSn,
          'userId': dataForm.userId,
          'totalAmount': dataForm.totalAmount,
          'payAmount': dataForm.payAmount,
          'freightAmount': dataForm.freightAmount,
          'promotionAmount': dataForm.promotionAmount,
          'couponAmount': dataForm.couponAmount,
          'payType': dataForm.payType,
          'status': dataForm.status,
          'receiverName': dataForm.receiverName,
          'receiverPhone': dataForm.receiverPhone,
          'receiverProvince': dataForm.receiverProvince,
          'receiverCity': dataForm.receiverCity,
          'receiverRegion': dataForm.receiverRegion,
          'receiverDetailAddress': dataForm.receiverDetailAddress,
          'paymentTime': dataForm.paymentTime,
          'deliveryTime': dataForm.deliveryTime,
          'receiveTime': dataForm.receiveTime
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

const formattedUpdateTime = computed(() => {
  return formatDate(dataForm.updateTime)
})

defineExpose({
  init
})
</script>
