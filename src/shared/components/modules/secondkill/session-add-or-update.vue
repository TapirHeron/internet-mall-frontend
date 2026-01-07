<template>
  <el-dialog
    :title="!dataForm.sessionId ? '新增秒杀场次' : '编辑秒杀场次'"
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

      <el-form-item label="场次名称" prop="sessionName">
        <el-input
          v-model="dataForm.sessionName"
          placeholder="请输入场次名称"
          clearable>
        </el-input>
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

      <el-form-item label="场次状态" prop="status">
        <el-radio-group v-model="dataForm.status">
          <el-radio :label="1">启用</el-radio>
          <el-radio :label="0">禁用</el-radio>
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
  sessionId: 0,
  sessionName: '',
  startTime: '',
  endTime: '',
  status: 1
})

// 表单验证规则
const dataRule: FormRules = {
  sessionName: [
    { required: true, message: '场次名称不能为空', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '开始时间不能为空', trigger: 'change' }
  ],
  endTime: [
    { required: true, message: '结束时间不能为空', trigger: 'change' }
  ],
  status: [
    { required: true, message: '场次状态不能为空', trigger: 'change' }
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
      const requestMethod = dataForm.sessionId ? 'put' : 'post'
      const url = dataForm.sessionId
        ? http.adornUrl(`/secondkill/session/update`)
        : http.adornUrl('/secondkill/session/save')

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
  dataForm.sessionId = id || 0
  visible.value = true

  nextTick(() => {
    dataFormRef.value?.resetFields()

    if (dataForm.sessionId) {
      // 编辑模式：加载数据
      http.request({
        url: http.adornUrl(`/secondkill/session/info/${dataForm.sessionId}`),
        method: 'get'
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          Object.assign(dataForm, response.data.session)
        }
      })
    } else {
      // 新增模式：设置默认值
      Object.assign(dataForm, {
        sessionId: 0,
        sessionName: '',
        startTime: '',
        endTime: '',
        status: 1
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
