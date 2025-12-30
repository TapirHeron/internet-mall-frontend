<template>
  <div class="jd-mall-container">
    <!-- 1. 顶部搜索与工具栏 (统一导航栏) -->
    <div class="jd-header-bar">
      <div class="w-1200 search-row">
        <RouterLink to="/user/product/products" class="logo-text">91商城</RouterLink>
        <div class="search-input-group">
          <input
            v-model="searchKey"
            @keyup.enter="handleSearch"
            placeholder="请输入商品名称"
            class="jd-input"
          />
          <button @click="handleSearch" class="jd-search-btn">
            <el-icon><Search /></el-icon> 搜索
          </button>
        </div>
      </div>
      <div class="user-avatar-container">
        <UserAvatar></UserAvatar>
      </div>
    </div>
    <!-- 2. 分类导航栏 -->
    <div class="category-nav">
      <div class="w-1200">
        <div class="category-list">
          <RouterLink to="/user/cart" class="category-item">
            <span>我的购物车</span>
          </RouterLink>
          <RouterLink to="/user/orders" class="category-item">
            <span>我的订单</span>
          </RouterLink>
        </div>
      </div>
    </div>
  <div class="mod-config">
    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <div class="page-title">
        <h2>用户信息</h2>
        <p class="subtitle">查看和管理您的个人信息</p>
      </div>
    </el-card>

    <!-- 用户信息卡片 -->
    <el-card class="table-card" shadow="never" v-loading="dataListLoading">
      <div class="user-info-container">
        <div class="avatar-section">
          <el-avatar :size="120" :src="userInfo.avatarUrl || '/images/user.png'" class="user-avatar-large">
            <el-icon :size="60"><User /></el-icon>
          </el-avatar>
          <el-button type="primary" size="small" @click="handleEditAvatar" style="margin-top: 10px;">
            更换头像
          </el-button>
        </div>
        
        <div class="info-section">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="用户名">
              {{ userInfo.username || '未设置' }}
            </el-descriptions-item>
            <el-descriptions-item label="昵称">
              {{ userInfo.nickname || '未设置' }}
            </el-descriptions-item>
            <el-descriptions-item label="手机号">
              {{ userInfo.mobilePhone || '未设置' }}
            </el-descriptions-item>
            <el-descriptions-item label="邮箱">
              {{ userInfo.email || '未设置' }}
            </el-descriptions-item>
            <el-descriptions-item label="账户状态">
              <el-tag :type="userInfo.status === 1 ? 'success' : 'danger'">
                {{ userInfo.status === 1 ? '正常' : '禁用' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="注册时间">
              {{ userInfo.createTime || '未知' }}
            </el-descriptions-item>
            <el-descriptions-item label="最后登录时间">
              {{ userInfo.lastLoginTime || '未知' }}
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              {{ userInfo.updateTime || '未知' }}
            </el-descriptions-item>
          </el-descriptions>

          <div class="action-buttons">
            <el-button type="primary" @click="handleEdit">编辑信息</el-button>
            <el-button @click="handleRefresh">刷新</el-button>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 编辑对话框 -->
    <el-dialog v-model="editDialogVisible" title="编辑用户信息" width="600px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="用户名">
          <el-input v-model="editForm.username" disabled />
        </el-form-item>
        <el-form-item label="昵称">
          <el-input v-model="editForm.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="editForm.mobilePhone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="editForm.email" placeholder="请输入邮箱" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
      </template>
    </el-dialog>
  </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, User, Search } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useHttp } from '@shared/composables/useHttp'
import type { IHttpResponse } from '@/types/interface'
import { BusinessCode } from '@/constants/response'
import UserAvatar from '@shared/components/UserAvatar.vue'

const http = useHttp()
const router = useRouter()
const dataListLoading = ref(false)
const editDialogVisible = ref(false)
const saving = ref(false)
const searchKey = ref('')

const userInfo = reactive({
  userId: null as number | null,
  username: '',
  nickname: '',
  mobilePhone: '',
  email: '',
  avatarUrl: '',
  status: 1,
  createTime: '',
  lastLoginTime: '',
  updateTime: ''
})

const editForm = reactive({
  username: '',
  nickname: '',
  mobilePhone: '',
  email: ''
})

// 获取用户信息
const getUserInfo = () => {
  dataListLoading.value = true
  http.request({
    url: http.adornUrl('/authentication/users/info'),
    method: 'get'
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      const user = response.data?.users || response.data?.user
      if (user) {
        Object.assign(userInfo, {
          userId: user.userId,
          username: user.username || '',
          nickname: user.nickname || '',
          mobilePhone: user.mobilePhone || '',
          email: user.email || '',
          avatarUrl: user.avatarUrl || '',
          status: user.status ?? 1,
          createTime: user.createTime || '',
          lastLoginTime: user.lastLoginTime || '',
          updateTime: user.updateTime || ''
        })
      }
      return
    }
    throw new Error(response?.msg || '获取用户信息失败')
  }).catch((error: Error) => {
    ElMessage.error(error.message)
  }).finally(() => {
    dataListLoading.value = false
  })
}

// 编辑信息
const handleEdit = () => {
  Object.assign(editForm, {
    username: userInfo.username,
    nickname: userInfo.nickname,
    mobilePhone: userInfo.mobilePhone,
    email: userInfo.email
  })
  editDialogVisible.value = true
}

// 保存信息
const handleSave = () => {
  if (!userInfo.userId) {
    ElMessage.error('用户ID不存在')
    return
  }
  
  saving.value = true
  http.request({
    url: http.adornUrl('/authentication/users/update'),
    method: 'post',
    data: {
      userId: userInfo.userId,
      nickname: editForm.nickname,
      mobilePhone: editForm.mobilePhone,
      email: editForm.email
    }
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      ElMessage.success('更新成功')
      editDialogVisible.value = false
      getUserInfo()
      return
    }
    throw new Error(response?.msg || '更新失败')
  }).catch((error: Error) => {
    ElMessage.error(error.message)
  }).finally(() => {
    saving.value = false
  })
}

// 更换头像
const handleEditAvatar = () => {
  ElMessage.info('头像上传功能待开发')
}

// 刷新
const handleRefresh = () => {
  getUserInfo()
}

// 搜索
const handleSearch = () => {
  if (searchKey.value.trim()) {
    router.push({
      path: '/user/product/products',
      query: { key: searchKey.value }
    })
  } else {
    router.push('/user/product/products')
  }
}

onMounted(() => {
  getUserInfo()
})
</script>

<style scoped>
/* --- 基础重置与布局 --- */
.jd-mall-container {
  background-color: #f4f4f4;
  min-height: 100vh;
  font-family: "Microsoft YaHei", tahoma, arial, sans-serif;
  color: #666;
  padding-bottom: 40px;
}
.w-1200 { width: 1200px; margin: 0 auto; }

/* --- 头部搜索栏 --- */
.jd-header-bar { 
  background: #fff; 
  border-bottom: 1px solid #ddd; 
  padding: 20px 0; 
  margin-bottom: 10px; 
  position: relative;
}
.search-row { 
  display: flex; 
  align-items: center; 
}
.user-avatar-container {
  position: absolute;
  right: calc((100% - 1200px) / 2);
  top: 50%;
  transform: translateY(-50%);
}
.logo-text { 
  font-size: 36px; 
  font-weight: bold; 
  color: #e4393c; 
  margin-right: 60px;
  text-decoration: none;
  transition: opacity 0.3s;
}
.logo-text:hover {
  opacity: 0.8;
}
.search-input-group { 
  display: flex; 
  flex: 1; 
  max-width: 600px; 
  min-width: 600px;
  border: 2px solid #e4393c; 
}
.jd-input { 
  flex: 1; 
  border: none; 
  padding: 8px 10px; 
  outline: none; 
  height: 36px; 
}
.jd-search-btn { 
  background: #e4393c; 
  color: #fff; 
  border: none; 
  width: 80px; 
  font-size: 16px; 
  cursor: pointer; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  gap: 5px;
  transition: background 0.3s;
}
.jd-search-btn:hover {
  background: #cd2a2c;
}

/* 分类导航栏 */
.category-nav {
  background: #e3393c;
  color: #fff;
  padding: 10px 0;
  position: relative;
  z-index: 100;
}

.category-nav .w-1200 {
  display: flex;
  justify-content: flex-start;
}

.category-list {
  display: flex;
  flex-wrap: wrap;
}

.category-item {
  position: relative;
  padding: 0 15px;
  height: 40px;
  line-height: 40px;
  cursor: pointer;
  transition: background 0.3s;
  text-decoration: none;
  color: #fff;
  font-size: 14px;
}

.category-item:hover {
  background: #cd2a2c;
}

.category-item.active {
  background: #cd2a2c;
  font-weight: 600;
}

.mod-config {
  background: white;
  border-radius: 4px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin: 0 auto;
  max-width: 1200px;
}

.page-title {
  margin-bottom: 0;
}

.page-title h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #333;
}

.subtitle {
  margin: 0;
  color: #999;
  font-size: 14px;
}

.user-info-container {
  display: flex;
  gap: 2rem;
  padding: 1rem 0;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 150px;
}

.user-avatar-large {
  border: 3px solid #e4393c;
}

.info-section {
  flex: 1;
}

.action-buttons {
  margin-top: 1.5rem;
  display: flex;
  gap: 1rem;
}

@media (max-width: 768px) {
  .user-info-container {
    flex-direction: column;
    align-items: center;
  }
  
  .mod-config {
    padding: 1rem;
  }
}
</style>

