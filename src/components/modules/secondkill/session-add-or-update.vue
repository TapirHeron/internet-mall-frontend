<template>
  <el-dialog
    :title="!dataForm.sessionId ? '新增' : '修改'"
    :close-on-click-modal="false"
    v-model="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataFormRef" @keyup.enter="dataFormSubmit()" label-width="80px">
    <el-form-item label="场次名称" prop="sessionName">
      <el-input v-model="dataForm.sessionName" placeholder="场次名称"></el-input>
    </el-form-item>
    <el-form-item label="开始时间" prop="startTime">
      <el-input v-model="dataForm.startTime" placeholder="开始时间"></el-input>
    </el-form-item>
    <el-form-item label="结束时间" prop="endTime">
      <el-input v-model="dataForm.endTime" placeholder="结束时间"></el-input>
    </el-form-item>
    <el-form-item label="场次状态" prop="status">
      <el-input v-model="dataForm.status" placeholder="场次状态"></el-input>
    </el-form-item>
    <el-form-item label="" prop="createTime">
      <el-input v-model="dataForm.createTime" placeholder=""></el-input>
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
  sessionId: 0,
  sessionName: '',
  startTime: '',
  endTime: '',
  status: '',
  createTime: ''
})

const dataRule: FormRules = {
  sessionName: [
    { required: true, message: '场次名称不能为空', trigger: 'blur' }
  ],
  startTime: [
    { required: true, message: '开始时间不能为空', trigger: 'blur' }
  ],
  endTime: [
    { required: true, message: '结束时间不能为空', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '场次状态不能为空', trigger: 'blur' }
  ],
  createTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ]
}

const init = (id?: number) => {
  dataForm.sessionId = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.sessionId) {
      http.request({
        url: http.adornUrl(`/secondkill/session/info/${dataForm.sessionId}`),
        method: 'get',
        params: http.adornParams()
      }).then((data: any) => {
        if (data && data.code === 0) {
          dataForm.sessionName = data.session.sessionName
          dataForm.startTime = data.session.startTime
          dataForm.endTime = data.session.endTime
          dataForm.status = data.session.status
          dataForm.createTime = data.session.createTime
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
        url: http.adornUrl(`/secondkill/session/${!dataForm.sessionId ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData({
          'sessionId': dataForm.sessionId || undefined,
          'sessionName': dataForm.sessionName,
          'startTime': dataForm.startTime,
          'endTime': dataForm.endTime,
          'status': dataForm.status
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

defineExpose({
  init
})
</script>
