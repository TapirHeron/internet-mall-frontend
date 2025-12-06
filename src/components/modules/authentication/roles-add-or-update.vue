<template>
  <el-dialog
    :title="!dataForm.roleId ? '新增' : '修改'"
    :close-on-click-modal="false"
    v-model="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataFormRef" @keyup.enter="dataFormSubmit()" label-width="80px">
    <el-form-item label="" prop="roleName">
      <el-input v-model="dataForm.roleName" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="description">
      <el-input v-model="dataForm.description" placeholder=""></el-input>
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
  roleId: 0,
  roleName: '',
  description: ''
})

const dataRule: FormRules = {
  roleName: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ]
}

const init = (id?: number) => {
  dataForm.roleId = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.roleId) {
      http.request({
        url: http.adornUrl(`/authentication/roles/info/${dataForm.roleId}`),
        method: 'get',
        params: http.adornParams()
      }).then((data: any) => {
        if (data && data.code === 0) {
          dataForm.roleName = data.roles.roleName
          dataForm.description = data.roles.description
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
        url: http.adornUrl(`/authentication/roles/${!dataForm.roleId ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData({
          'roleId': dataForm.roleId || undefined,
          'roleName': dataForm.roleName,
          'description': dataForm.description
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
