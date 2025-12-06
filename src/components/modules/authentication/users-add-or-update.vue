<template>
  <el-dialog
    :title="!dataForm.userId ? '新增' : '修改'"
    :close-on-click-modal="false"
    v-model="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataFormRef" @keyup.enter="dataFormSubmit()" label-width="80px">
    <el-form-item label="" prop="username">
      <el-input v-model="dataForm.username" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="email">
      <el-input v-model="dataForm.email" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="passwordHash">
      <el-input v-model="dataForm.passwordHash" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="mobilePhone">
      <el-input v-model="dataForm.mobilePhone" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="nickname">
      <el-input v-model="dataForm.nickname" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="" prop="avatarUrl">
      <el-input v-model="dataForm.avatarUrl" placeholder=""></el-input>
    </el-form-item>
    <el-form-item label="0-禁用 1-正常" prop="status">
      <el-input v-model="dataForm.status" placeholder="0-禁用 1-正常"></el-input>
    </el-form-item>
    <el-form-item label="" prop="lastLoginTime">
      <el-input v-model="dataForm.lastLoginTime" placeholder=""></el-input>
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
  userId: 0,
  username: '',
  email: '',
  passwordHash: '',
  mobilePhone: '',
  nickname: '',
  avatarUrl: '',
  status: '',
  lastLoginTime: '',
  createTime: '',
  updateTime: ''
})

const dataRule: FormRules = {
  username: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  passwordHash: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  mobilePhone: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  avatarUrl: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '0-禁用 1-正常不能为空', trigger: 'blur' }
  ],
  lastLoginTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  createTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ],
  updateTime: [
    { required: true, message: '不能为空', trigger: 'blur' }
  ]
}

const init = (id?: number) => {
  dataForm.userId = id || 0
  visible.value = true
  nextTick(() => {
    dataFormRef.value?.resetFields()
    if (dataForm.userId) {
      http.request({
        url: http.adornUrl(`/authentication/users/info/${dataForm.userId}`),
        method: 'get',
        params: http.adornParams()
      }).then((data: any) => {
        if (data && data.code === 0) {
          dataForm.username = data.users.username
          dataForm.email = data.users.email
          dataForm.passwordHash = data.users.passwordHash
          dataForm.mobilePhone = data.users.mobilePhone
          dataForm.nickname = data.users.nickname
          dataForm.avatarUrl = data.users.avatarUrl
          dataForm.status = data.users.status
          dataForm.lastLoginTime = data.users.lastLoginTime
          dataForm.createTime = data.users.createTime
          dataForm.updateTime = data.users.updateTime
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
        url: http.adornUrl(`/authentication/users/${!dataForm.userId ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData({
          'userId': dataForm.userId || undefined,
          'username': dataForm.username,
          'email': dataForm.email,
          'passwordHash': dataForm.passwordHash,
          'mobilePhone': dataForm.mobilePhone,
          'nickname': dataForm.nickname,
          'avatarUrl': dataForm.avatarUrl,
          'status': dataForm.status,
          'lastLoginTime': dataForm.lastLoginTime,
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
