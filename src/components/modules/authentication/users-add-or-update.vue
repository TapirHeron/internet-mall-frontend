<template>
  <el-dialog
    :title="!dataForm.userId ? '新增用户' : '编辑用户'"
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
      
      <el-form-item label="用户名" prop="username">
        <el-input 
          v-model="dataForm.username" 
          placeholder="请输入用户名"
          :disabled="!!dataForm.userId"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="邮箱" prop="email">
        <el-input 
          v-model="dataForm.email" 
          placeholder="请输入邮箱地址"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="密码" prop="passwordHash" v-if="!dataForm.userId">
        <el-input 
          v-model="dataForm.passwordHash" 
          type="password"
          placeholder="请输入密码"
          show-password
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="手机号" prop="mobilePhone">
        <el-input 
          v-model="dataForm.mobilePhone" 
          placeholder="请输入手机号"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="昵称" prop="nickname">
        <el-input 
          v-model="dataForm.nickname" 
          placeholder="请输入昵称"
          clearable>
        </el-input>
      </el-form-item>

      <el-form-item label="头像URL" prop="avatarUrl">
        <el-input 
          v-model="dataForm.avatarUrl" 
          placeholder="请输入头像URL地址"
          clearable>
        </el-input>
        <div v-if="dataForm.avatarUrl" class="avatar-preview">
          <img :src="dataForm.avatarUrl" alt="头像预览" @error="handleImageError">
        </div>
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="dataForm.status">
          <el-radio :label="1">正常</el-radio>
          <el-radio :label="0">禁用</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="最后登录时间" v-if="dataForm.userId">
        <el-input 
          v-model="dataForm.lastLoginTime" 
          disabled
          placeholder="系统自动记录">
        </el-input>
      </el-form-item>

      <el-form-item label="创建时间" v-if="dataForm.userId">
        <el-input 
          v-model="formattedCreateTime" 
          disabled
          placeholder="系统自动记录">
        </el-input>
      </el-form-item>

      <el-form-item label="更新时间" v-if="dataForm.userId">
        <el-input 
          v-model="formattedUpdateTime" 
          disabled
          placeholder="系统自动记录">
        </el-input>
      </el-form-item>

    </el-form>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="dataFormSubmit()" :loading="submitLoading">
          确定
        </el-button>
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
const submitLoading = ref(false)
const dataFormRef = ref<FormInstance>()

const dataForm = reactive({
  userId: 0,
  username: '',
  email: '',
  passwordHash: '',
  mobilePhone: '',
  nickname: '',
  avatarUrl: '',
  status: 1,
  lastLoginTime: '',
  createTime: '',
  updateTime: ''
})

// 表单验证规则
const dataRule: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  passwordHash: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少 6 个字符', trigger: 'blur' }
  ],
  mobilePhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { max: 50, message: '昵称长度不能超过 50 个字符', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 初始化表单
const init = (id?: number) => {
  dataForm.userId = id || 0
  visible.value = true
  
  // 重置表单
  nextTick(() => {
    dataFormRef.value?.resetFields()
    
    if (dataForm.userId) {
      // 编辑模式：加载数据
      loadUserInfo()
    } else {
      // 新增模式：重置为默认值
      Object.assign(dataForm, {
        userId: 0,
        username: '',
        email: '',
        passwordHash: '',
        mobilePhone: '',
        nickname: '',
        avatarUrl: '',
        status: 1,
        lastLoginTime: '',
        createTime: '',
        updateTime: ''
      })
    }
  })
}

// 加载用户信息
const loadUserInfo = () => {
  http.request({
    url: http.adornUrl(`/authentication/users/info/${dataForm.userId}`),
    method: 'get',
    params: http.adornParams({})
  }).then((data: any) => {
    if (data && data.code === 0 && data.users) {
      const user = data.users
      dataForm.username = user.username || ''
      dataForm.email = user.email || ''
      dataForm.mobilePhone = user.mobilePhone || ''
      dataForm.nickname = user.nickname || ''
      dataForm.avatarUrl = user.avatarUrl || ''
      dataForm.status = user.status !== undefined ? Number(user.status) : 1
      dataForm.lastLoginTime = user.lastLoginTime || ''
      dataForm.createTime = user.createTime || ''
      dataForm.updateTime = user.updateTime || ''
    } else {
      ElMessage.error(data?.msg || '获取用户信息失败')
    }
  }).catch((error: any) => {
    console.error('获取用户信息失败:', error)
    ElMessage.error('获取用户信息失败，请稍后重试')
  })
}

// 表单提交
const dataFormSubmit = () => {
  dataFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      
      const submitData: any = {
        username: dataForm.username,
        email: dataForm.email,
        mobilePhone: dataForm.mobilePhone,
        nickname: dataForm.nickname,
        avatarUrl: dataForm.avatarUrl,
        status: dataForm.status
      }
      
      // 新增时需要密码
      if (!dataForm.userId) {
        submitData.passwordHash = dataForm.passwordHash
      }
      
      // 编辑时需要ID
      if (dataForm.userId) {
        submitData.userId = dataForm.userId
      }

      http.request({
        url: http.adornUrl(`/authentication/users/${!dataForm.userId ? 'save' : 'update'}`),
        method: 'post',
        data: http.adornData(submitData)
      }).then((data: any) => {
        submitLoading.value = false
        if (data && data.code === 0) {
          ElMessage({
            message: dataForm.userId ? '修改成功' : '新增成功',
            type: 'success',
            duration: 1500,
            onClose: () => {
              visible.value = false
              emit('refreshDataList')
            }
          })
        } else {
          ElMessage.error(data?.msg || '操作失败')
        }
      }).catch((error: any) => {
        submitLoading.value = false
        console.error('提交失败:', error)
        ElMessage.error('操作失败，请稍后重试')
      })
    } else {
      ElMessage.warning('请完善表单信息')
    }
  })
}

// 关闭对话框
const handleClose = () => {
  dataFormRef.value?.resetFields()
  submitLoading.value = false
}

// 图片加载错误处理
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.display = 'none'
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

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.avatar-preview {
  margin-top: 10px;
}

.avatar-preview img {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #dcdfe6;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-input) {
  width: 100%;
}
</style>
