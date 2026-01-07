<template>
  <el-dialog
    :title="!dataForm.seckillId ? '新增秒杀商品' : '编辑秒杀商品'"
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

      <el-form-item label="场次ID" prop="sessionId">
        <el-input
          v-model="dataForm.sessionId"
          placeholder="请输入场次ID"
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

      <el-form-item label="秒杀价格" prop="seckillPrice">
        <el-input
          v-model="dataForm.seckillPrice"
          placeholder="请输入秒杀价格"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="秒杀数量" prop="seckillCount">
        <el-input-number
          v-model="dataForm.seckillCount"
          :min="0"
          controls-position="right">
        </el-input-number>
      </el-form-item>

      <el-form-item label="限购数量" prop="seckillLimit">
        <el-input-number
          v-model="dataForm.seckillLimit"
          :min="0"
          controls-position="right">
        </el-input-number>
      </el-form-item>

      <el-form-item label="秒杀排序" prop="seckillSort">
        <el-input-number
          v-model="dataForm.seckillSort"
          :min="0"
          controls-position="right">
        </el-input-number>
      </el-form-item>

      <el-form-item label="开始时间" prop="startTime">
        <el-date-picker
          v-model="dataForm.startTime"
          type="datetime"
          placeholder="请选择开始时间"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 100%">
        </el-date-picker>
      </el-form-item>

      <el-form-item label="结束时间" prop="endTime">
        <el-date-picker
          v-model="dataForm.endTime"
          type="datetime"
          placeholder="请选择结束时间"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 100%">
        </el-date-picker>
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
  seckillId: 0,
  sessionId: '',
  productId: '',
  seckillPrice: '',
  seckillCount: 0,
  seckillLimit: 0,
  seckillSort: 0,
  startTime: '',
  endTime: ''
})

// 表单验证规则
const dataRule: FormRules = {
  sessionId: [
    { required: true, message: '场次ID不能为空', trigger: 'blur' }
  ],
  productId: [
    { required: true, message: '商品ID不能为空', trigger: 'blur' }
  ],
  seckillPrice: [
    { required: true, message: '秒杀价格不能为空', trigger: 'blur' }
  ],
  seckillCount: [
    { required: true, message: '秒杀数量不能为空', trigger: 'blur' }
  ],
  seckillLimit: [
    { required: true, message: '限购数量不能为空', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '开始时间不能为空', trigger: 'change' }
  ],
  endTime: [
    { required: true, message: '结束时间不能为空', trigger: 'change' }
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
      const requestMethod = dataForm.seckillId ? 'put' : 'post'
      const url = dataForm.seckillId
        ? http.adornUrl(`/secondkill/sku/update`)
        : http.adornUrl('/secondkill/sku/save')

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
  dataForm.seckillId = id || 0
  visible.value = true

  nextTick(() => {
    dataFormRef.value?.resetFields()

    if (dataForm.seckillId) {
      // 编辑模式：加载数据
      http.request({
        url: http.adornUrl(`/secondkill/sku/info/${dataForm.seckillId}`),
        method: 'get'
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          Object.assign(dataForm, response.data.sku)
        }
      })
    } else {
      // 新增模式：设置默认值
      Object.assign(dataForm, {
        seckillId: 0,
        sessionId: '',
        productId: '',
        seckillPrice: '',
        seckillCount: 0,
        seckillLimit: 0,
        seckillSort: 0,
        startTime: '',
        endTime: ''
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
