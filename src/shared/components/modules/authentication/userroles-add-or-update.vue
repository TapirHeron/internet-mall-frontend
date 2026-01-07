<template>
  <el-dialog
    :title="!dataForm.id ? '新增用户角色关联' : '编辑用户角色关联'"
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

      <el-form-item label="用户ID" prop="userId">
        <el-input
          v-model="dataForm.userId"
          placeholder="请输入用户ID"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="角色ID" prop="roleId">
        <el-input
          v-model="dataForm.roleId"
          placeholder="请输入角色ID"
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
  id: 0,
  userId: '',
  roleId: ''
})

// 表单验证规则
const dataRule: FormRules = {
  userId: [
    { required: true, message: '用户ID不能为空', trigger: 'blur' }
  ],
  roleId: [
    { required: true, message: '角色ID不能为空', trigger: 'blur' }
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
      const requestMethod = dataForm.id ? 'put' : 'post'
      const url = dataForm.id
        ? http.adornUrl(`/authentication/userroles/update`)
        : http.adornUrl('/authentication/userroles/save')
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
  dataForm.id = id || 0
  visible.value = true

  nextTick(() => {
    dataFormRef.value?.resetFields()

    if (dataForm.id) {
      // 编辑模式：加载数据
      http.request({
        url: http.adornUrl(`/authentication/userroles/info/${dataForm.id}`),
        method: 'get'
      }).then((response: IHttpResponse) => {
        if (response && response.code === BusinessCode.SUCCESS) {
          Object.assign(dataForm, response.data.userroles)
        }
      })
    } else {
      // 新增模式：设置默认值
      Object.assign(dataForm, {
        id: 0,
        userId: '',
        roleId: ''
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
