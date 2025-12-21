<template>
  <el-dialog
    :title="!dataForm.orderId ? '新增订单' : '编辑订单'"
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

      <el-form-item label="订单号" prop="orderSn">
        <el-input
          v-model="dataForm.orderSn"
          placeholder="请输入订单号"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="用户ID" prop="userId">
        <el-input
          v-model="dataForm.userId"
          placeholder="请输入用户ID"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="总金额" prop="totalAmount">
        <el-input
          v-model="dataForm.totalAmount"
          placeholder="请输入总金额"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="支付金额" prop="payAmount">
        <el-input
          v-model="dataForm.payAmount"
          placeholder="请输入支付金额"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="运费金额" prop="freightAmount">
        <el-input
          v-model="dataForm.freightAmount"
          placeholder="请输入运费金额"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="促销金额" prop="promotionAmount">
        <el-input
          v-model="dataForm.promotionAmount"
          placeholder="请输入促销金额"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="优惠券金额" prop="couponAmount">
        <el-input
          v-model="dataForm.couponAmount"
          placeholder="请输入优惠券金额"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="支付方式" prop="payType">
        <el-select v-model="dataForm.payType" placeholder="请选择支付方式" clearable>
          <el-option label="在线支付" value="1"></el-option>
          <el-option label="货到付款" value="2"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="订单状态" prop="status">
        <el-select v-model="dataForm.status" placeholder="请选择订单状态" clearable>
          <el-option label="待付款" value="1"></el-option>
          <el-option label="已付款" value="2"></el-option>
          <el-option label="已发货" value="3"></el-option>
          <el-option label="已完成" value="4"></el-option>
          <el-option label="已关闭" value="5"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="收货人姓名" prop="receiverName">
        <el-input
          v-model="dataForm.receiverName"
          placeholder="请输入收货人姓名"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="收货人电话" prop="receiverPhone">
        <el-input
          v-model="dataForm.receiverPhone"
          placeholder="请输入收货人电话"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="收货省份" prop="receiverProvince">
        <el-input
          v-model="dataForm.receiverProvince"
          placeholder="请输入收货省份"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="收货城市" prop="receiverCity">
        <el-input
          v-model="dataForm.receiverCity"
          placeholder="请输入收货城市"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="收货区域" prop="receiverRegion">
        <el-input
          v-model="dataForm.receiverRegion"
          placeholder="请输入收货区域"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="详细地址" prop="receiverDetailAddress">
        <el-input
          v-model="dataForm.receiverDetailAddress"
          type="textarea"
          placeholder="请输入详细地址"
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
  receiverDetailAddress: ''
})

// 表单验证规则
const dataRule: FormRules = {
  orderSn: [
    { required: true, message: '订单号不能为空', trigger: 'blur' }
  ],
  userId: [
    { required: true, message: '用户ID不能为空', trigger: 'blur' }
  ],
  totalAmount: [
    { required: true, message: '总金额不能为空', trigger: 'blur' }
  ],
  payAmount: [
    { required: true, message: '支付金额不能为空', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '订单状态不能为空', trigger: 'change' }
  ],
  receiverName: [
    { required: true, message: '收货人姓名不能为空', trigger: 'blur' }
  ],
  receiverPhone: [
    { required: true, message: '收货人电话不能为空', trigger: 'blur' }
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
      const requestMethod = dataForm.orderId ? 'put' : 'post'
      const url = dataForm.orderId
        ? http.adornUrl(`/order/orders/update`)
        : http.adornUrl('/order/orders/save')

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
  dataForm.orderId = id || 0
  visible.value = true

  nextTick(() => {
    dataFormRef.value?.resetFields()

    if (dataForm.orderId) {
      // 编辑模式：加载数据
      http.request({
        url: http.adornUrl(`/order/orders/info/${dataForm.orderId}`),
        method: 'get'
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          Object.assign(dataForm, response.data.orders)
        }
      })
    } else {
      // 新增模式：设置默认值
      Object.assign(dataForm, {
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
        receiverDetailAddress: ''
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
