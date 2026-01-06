<template>
  <div class="profile-page" v-loading="loading">
    <div class="container">
      <div class="header-actions">
        <button @click="goBack" class="back-btn">
          <el-icon><ArrowLeft /></el-icon> 返回
        </button>
      </div>

      <div class="user-card">
        <div class="card-bg"></div>
        
        <div class="user-content">
          <div class="avatar-wrapper" @click="triggerFileInput" title="点击更换头像">
            <img
              :src="avatarSrc"
              :alt="userInfo?.nickname || userInfo?.username"
              class="avatar-img"
              @error="handleImageError"
            />
            <div class="avatar-overlay">
              <el-icon class="camera-icon"><Camera /></el-icon>
            </div>
            <input 
              type="file" 
              ref="fileInput" 
              style="display: none" 
              accept="image/*" 
              @change="handleFileChange"
            />
          </div>
          
          <div class="user-details">
            <div class="user-header">
              <div class="user-info-group">
                <div class="name-badge-row">
                   <h2 class="user-name">
                    {{ userInfo?.nickname || userInfo?.username || '加载中...' }}
                  </h2>
                  <span 
                    class="level-badge"
                    :class="levelInfo.badgeColor"
                  >
                    {{ levelInfo.name }}
                  </span>
                </div>
               
                <div class="username-row">
                  <span>用户名: {{ userInfo?.username }}</span>
                </div>
              </div>

              <button @click="handleEditProfile" class="edit-btn">
                <el-icon><Edit /></el-icon>
                修改个人信息
              </button>
            </div>

            <div class="contact-info">
              <span class="contact-item">
                <el-icon class="icon-red"><Iphone /></el-icon>
                <span>{{ userInfo?.mobilePhone || '未绑定手机' }}</span>
              </span>
              <span class="contact-item">
                <el-icon class="icon-red"><Message /></el-icon>
                <span>{{ userInfo?.email || '未绑定邮箱' }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="info-card">
        <h3 class="card-title">
          <span class="title-bar"></span>
          我的资产
        </h3>
        
        <div class="asset-row">
           <div class="consume-info">
            <span class="label">累计消费</span>
            <span class="amount">
              ¥{{ (consumeCount || 0).toFixed(2) }}
            </span>
          </div>
          <div class="level-hint">
            <span v-if="!levelInfo.isMaxLevel">
              距离升级 <strong class="next-level-name">{{ levelInfo.nextLevelName }}</strong> 还需消费 
              <span class="needed-amount">¥{{ (levelInfo.nextLevelThreshold - (consumeCount || 0)).toFixed(2) }}</span>
            </span>
            <span v-else class="max-level">尊贵的 {{ levelInfo.name }}，您已达到最高等级！</span>
          </div>
        </div>

        <div class="progress-bar-bg">
          <div 
            class="progress-bar-fill" 
            :style="{ width: levelInfo.progress + '%' }"
          ></div>
        </div>
        <div class="progress-labels">
          <span>当前: {{ levelInfo.name }}</span>
          <span v-if="!levelInfo.isMaxLevel">{{ levelInfo.nextLevelName }} (¥{{ levelInfo.nextLevelThreshold }})</span>
          <span v-else>MAX</span>
        </div>
      </div>

      <div class="info-card">
        <h3 class="card-title">
          <span class="title-bar"></span>
          我的评论
        </h3>
        <div v-if="reviews.length > 0">
          <el-select
            v-model="selectedReviewIndex"
            placeholder="请选择一条评论"
            size="large"
            style="width: 100%"
            class="custom-select"
          >
            <el-option
              v-for="(review, idx) in reviews"
              :key="review.reviewId"
              :label="`${review.rating} ⭐ - ${review.content.substring(0, 20)}${review.content.length > 20 ? '...' : ''}`"
              :value="idx"
            />
          </el-select>

          <div v-if="selectedReview" class="review-detail">
            <div class="review-header">
              <span>{{ formatSimpleDate(selectedReview.createTime) }}</span>
              <span class="rating">评分：{{ selectedReview.rating }} ⭐</span>
            </div>
            <p class="review-content">{{ selectedReview.content }}</p>
            
            <div 
              v-if="selectedReview.productId" 
              class="product-embed-card"
              @click="goToProductDetail(selectedReview.productId)"
            >
              <template v-if="productMap[selectedReview.productId]">
                <img 
                  :src="productMap[selectedReview.productId].mainImage" 
                  class="embed-thumb" 
                  alt="商品缩略图"
                />
                <div class="embed-info">
                  <span class="embed-name">{{ productMap[selectedReview.productId].productName }}</span>
                  <span class="embed-hint">已购买商品</span>
                </div>
              </template>

              <template v-else>
                <div class="embed-thumb placeholder">
                  <el-icon><Goods /></el-icon>
                </div>
                <div class="embed-info">
                  <span class="embed-name text-gray">商品信息加载中 (ID: {{ selectedReview.productId }})</span>
                </div>
              </template>
              
              <el-icon class="embed-arrow"><ArrowRight /></el-icon>
            </div>

          </div>
        </div>
        <div v-else class="empty-text">暂无评论数据</div>
      </div>

      <div class="info-card mb-last">
        <h3 class="card-title">
          <span class="title-bar"></span>
          安全中心
        </h3>
        <div v-if="loginRecords.length > 0" class="login-records">
          <label class="record-label">最近登录记录：</label>
          <el-select
            v-model="selectedLoginIndex"
            placeholder="请选择登录记录"
            size="large"
            style="width: 100%"
          >
            <el-option
              v-for="(record, idx) in loginRecords"
              :key="record.recordId"
              :label="formatLoginTime(record.opTime)"
              :value="idx"
            />
          </el-select>
          <div v-if="selectedLogin" class="login-detail">
            <p class="login-time">时间：<span class="time-val">{{ formatLoginTime(selectedLogin.opTime) }}</span></p>
            <span class="login-type">{{ selectedLogin.opType }}</span>
          </div>
        </div>
        <div v-else class="empty-text">暂无登录记录</div>
      </div>
    </div>

    <el-dialog
      v-model="editDialogVisible"
      title="修改资料"
      width="600px"
      :close-on-click-modal="false"
      destroy-on-close
      @close="handleDialogClose"
    >
      <el-tabs v-model="activeTab" class="profile-tabs" @tab-change="handleTabChange">
        <el-tab-pane label="基本信息" name="info">
          <el-form :model="infoForm" label-width="80px" class="edit-form" @keyup.enter="submitUpdateInfo">
            <el-form-item label="昵称">
              <el-input v-model="infoForm.nickname" placeholder="请输入新昵称" />
            </el-form-item>
            <el-form-item label="手机号">
              <el-input v-model="infoForm.mobilePhone" placeholder="请输入手机号" />
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="infoForm.email" placeholder="请输入邮箱地址" />
            </el-form-item>
            
            <el-form-item label="验证码" required>
              <div class="captcha-row">
                <el-input v-model="infoForm.code" placeholder="请输入验证码" style="width: 160px">
                  <template #prefix>
                    <el-icon><Key /></el-icon>
                  </template>
                </el-input>
                <div class="captcha-img-box" @click="getCaptchaUrl" title="点击刷新">
                  <img v-if="captchaState.img" :src="captchaState.img" alt="验证码" />
                  <span v-else>加载中...</span>
                </div>
              </div>
            </el-form-item>
          </el-form>
          <div class="dialog-footer-btn">
             <el-button @click="editDialogVisible = false">取消</el-button>
             <el-button type="primary" :loading="submitting" @click="submitUpdateInfo">确认修改信息</el-button>
          </div>
        </el-tab-pane>

        <el-tab-pane label="收货地址" name="address">
          <el-form :model="addressForm" label-width="90px" class="edit-form" @keyup.enter="submitUpdateAddress">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="收货人">
                  <el-input v-model="addressForm.receiverName" placeholder="姓名" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系电话">
                  <el-input v-model="addressForm.receiverPhone" placeholder="手机号" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :span="12">
                 <el-form-item label="省份">
                  <el-input v-model="addressForm.province" placeholder="例: 陕西省" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="城市">
                  <el-input v-model="addressForm.city" placeholder="例: 西安市" />
                </el-form-item>
              </el-col>
            </el-row>
            
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="区/县">
                  <el-input v-model="addressForm.district" placeholder="例: 长安区" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="邮政编码">
                  <el-input v-model="addressForm.postalCode" placeholder="选填" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="详细地址">
              <el-input 
                v-model="addressForm.detailAddress" 
                type="textarea" 
                :rows="2"
                placeholder="街道、楼牌号等" 
              />
            </el-form-item>


          </el-form>
          <div class="dialog-footer-btn">
             <el-button @click="editDialogVisible = false">取消</el-button>
             <el-button type="primary" :loading="submitting" @click="submitUpdateAddress">保存地址</el-button>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useHttp } from '@shared/composables/useHttp';
import { ElMessage } from 'element-plus';
import { ArrowLeft, Edit, Iphone, Message, Key, ArrowRight, Goods, Camera } from '@element-plus/icons-vue';
import type { IHttpResponse } from '@/types/interface';
import { BusinessCode } from '@/constants/response';
import type { Product } from '@/types/product';
import { setCache, getCache } from '@/shared/utils/cache';

// 默认头像
const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png';

const router = useRouter();
const http = useHttp();
const fileInput = ref<HTMLInputElement | null>(null);

// --- Interfaces ---
interface UserInfo {
  username: string;
  nickname: string | null;
  avatarUrl: string | null;
  mobilePhone: string | null;
  email: string | null;
}

interface Review {
  reviewId: number;
  content: string;
  rating: number;
  createTime: string;
  productId: number;
}

interface LoginRecord {
  recordId: number | string;
  opType: string;
  opTime: string;
}

// 修改信息表单接口
interface InfoFormState {
  nickname: string;
  mobilePhone: string;
  email: string;
  code: string;
}

// 修改地址表单接口
interface AddressFormState {
  receiverName: string;
  receiverPhone: string;
  province: string;
  city: string;
  district: string;
  detailAddress: string;
  postalCode: string;
  code: string;
}

// --- State ---
const loading = ref(false); // 全局加载状态
const userInfo = ref<UserInfo | null>(null);
const consumeCount = ref<number>(0);
const reviews = ref<Review[]>([]);
const loginRecords = ref<LoginRecord[]>([]);
const productMap = reactive<Record<number, Product>>({});

// 获取商品详情（用于在评论中显示商品图和名称）
const fetchProductInfo = async (productId: number) => {
  if (productMap[productId]) return;
  try {
    const res = await http.request<IHttpResponse>({
      url: `/product/products/info/${productId}`,
      method: 'get'
    });
    if (res.code === BusinessCode.SUCCESS && res.data) {
      productMap[productId] = res.data as Product;
    }
  } catch (error) {
    console.error(`Failed to fetch product info for ${productId}`, error);
  }
};

// 监听评论数据变化，自动获取关联商品信息
watch(reviews, (newReviews) => {
  if (newReviews && newReviews.length > 0) {
    newReviews.forEach(review => {
      if (review.productId) {
        fetchProductInfo(review.productId);
      }
    });
  }
}, { immediate: true, deep: true });

// --- 跳转逻辑：使用命名路由 ---
const goToProductDetail = (productId: number) => {
  router.push({ 
    name: 'ProductDetail', 
    params: { productId } 
  });
};

const selectedReviewIndex = ref<number | null>(null);
const selectedLoginIndex = ref<number | null>(null);

const avatarSrc = ref(defaultAvatar); // 响应式头像地址

// --- Edit Dialog State ---
const editDialogVisible = ref(false);
const activeTab = ref('info');
const submitting = ref(false);

const captchaState = reactive({
  img: '',
  uuid: ''
});

const infoForm = reactive<InfoFormState>({
  nickname: '',
  mobilePhone: '',
  email: '',
  code: ''
});

const addressForm = reactive<AddressFormState>({
  receiverName: '',
  receiverPhone: '',
  province: '',
  city: '',
  district: '',
  detailAddress: '',
  postalCode: '',
  code: ''
});

// --- Computed Properties ---

const selectedReview = computed(() => {
  if (selectedReviewIndex.value === null) return null;
  return reviews.value[selectedReviewIndex.value] || null;
});

const selectedLogin = computed(() => {
  if (selectedLoginIndex.value === null) return null;
  return loginRecords.value[selectedLoginIndex.value] || null;
});

// 计算等级和进度
const levelInfo = computed(() => {
  const amount = consumeCount.value || 0;
  
  const levels = [
    { name: '普通会员', limit: 2000, color: 'badge-gray' },
    { name: '白银会员', limit: 10000, color: 'badge-slate' },
    { name: '黄金会员', limit: 30000, color: 'badge-yellow' },
    { name: '铂金会员', limit: 80000, color: 'badge-cyan' },
    { name: '钻石会员', limit: Infinity, color: 'badge-purple' }
  ];

  let currentLevelIdx = levels.findIndex(lvl => amount < lvl.limit);
  if (currentLevelIdx === -1) {
    currentLevelIdx = levels.length - 1;
  }

  const currentLevel = levels[currentLevelIdx];
  const isMaxLevel = currentLevel.limit === Infinity;
  
  const prevLimit = currentLevelIdx === 0 ? 0 : levels[currentLevelIdx - 1].limit;
  const nextLimit = currentLevel.limit;

  let progress = 0;
  let nextLevelName = '已满级';

  if (!isMaxLevel) {
    const totalNeeded = nextLimit - prevLimit;
    const currentGained = amount - prevLimit;
    progress = Math.min(100, Math.max(0, (currentGained / totalNeeded) * 100));
    nextLevelName = levels[currentLevelIdx + 1]?.name || '下一等级';
  } else {
    progress = 100;
  }

  return {
    name: currentLevel.name,
    badgeColor: currentLevel.color,
    isMaxLevel: isMaxLevel,
    nextLevelName: nextLevelName,
    nextLevelThreshold: nextLimit,
    progress: progress
  };
});

// --- Methods ---
const goBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push('/user/product/products');
  }
};

// 获取收货地址
const getAddress = () => {
    http.request<IHttpResponse>({
        url: http.adornUrl("/api/authentication/profile/getUserAddress"),
        method: "get"
    }).then((res) => {
        if (res.code === BusinessCode.SUCCESS && res.data && res.data.address && res.data.address.length > 0) {
            const addr = res.data.address[0];
            addressForm.receiverName = addr.receiverName || '';
            addressForm.receiverPhone = addr.receiverPhone || '';
            addressForm.province = addr.province || '';
            addressForm.city = addr.city || '';
            addressForm.district = addr.district || '';
            addressForm.detailAddress = addr.detailAddress || '';
            addressForm.postalCode = addr.postalCode || '';
        }
    }).catch((err) => {
        console.error('获取收货地址失败', err);
    });
};

// 打开编辑弹窗
const handleEditProfile = () => {
  if (userInfo.value) {
    infoForm.nickname = userInfo.value.nickname || '';
    infoForm.mobilePhone = userInfo.value.mobilePhone || '';
    infoForm.email = userInfo.value.email || '';
  }
  infoForm.code = '';
  addressForm.code = '';
  
  // 重置地址表单
  addressForm.receiverName = '';
  addressForm.receiverPhone = '';
  addressForm.province = '';
  addressForm.city = '';
  addressForm.district = '';
  addressForm.detailAddress = '';
  addressForm.postalCode = '';

  // 获取已存地址
  getAddress();

  editDialogVisible.value = true;
  getCaptchaUrl();
};

const handleDialogClose = () => {
  infoForm.code = '';
  addressForm.code = '';
};

const handleTabChange = () => {
  infoForm.code = '';
  addressForm.code = '';
  getCaptchaUrl();
};

// 获取验证码
const getCaptchaUrl = () => {
  http.request<IHttpResponse>({
    url: http.adornUrl("/authentication/authenticate/captchaImage"),
    method: "get",
  }).then((res) => {
    if (res.code === BusinessCode.SUCCESS && res.data) {
       captchaState.uuid = res.data.uuid;
       captchaState.img = `data:image/png;base64,${res.data.img}`;
    } else {
       throw new Error("获取验证码失败");
    }
  }).catch((err) => {
    ElMessage.error(err.message || '验证码加载失败');
  });
};

// 提交个人信息修改
const submitUpdateInfo = () => {
  if (!infoForm.code) {
    ElMessage.warning('请输入验证码');
    return;
  }
  submitting.value = true;

  const payload = {
    ...infoForm,
    uuid: captchaState.uuid
  };

  http.request<IHttpResponse>({
    url: http.adornUrl("/api/authentication/profile/updateUserInfo"),
    method: "post",
    data: payload
  }).then((res) => {
    if (res.code === BusinessCode.SUCCESS) {
      ElMessage.success('个人信息修改成功');
      editDialogVisible.value = false;
      initData();
    } else {
      throw new Error(res.msg || '修改失败');
    }
  }).catch((err) => {
    ElMessage.error(err.message || '修改失败，请检查验证码');
    getCaptchaUrl();
  }).finally(() => {
    submitting.value = false;
  });
};

const submitUpdateAddress = () => {
  const payload = {
    receiverName: addressForm.receiverName,
    receiverPhone: addressForm.receiverPhone,
    province: addressForm.province,
    city: addressForm.city,
    district: addressForm.district,
    detailAddress: addressForm.detailAddress,
    postalCode: addressForm.postalCode ? Number(addressForm.postalCode) : null,
    isDefault: 1
  };

  submitting.value = true;
  http.request<IHttpResponse>({
    url: http.adornUrl("/api/authentication/profile/updateUserAddress"),
    method: "post",
    data: payload
  }).then((res) => {
    if (res.code === BusinessCode.SUCCESS) {
      ElMessage.success('地址更新成功');
      editDialogVisible.value = false;
    } else {
      throw new Error(res.msg || '地址更新失败');
    }
  }).catch((err) => {
    ElMessage.error(err.message || '更新失败');
  }).finally(() => {
    submitting.value = false;
  });
};

const handleImageError = () => {
  avatarSrc.value = defaultAvatar;
};

const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  
  if (file) {
    if (!file.type.startsWith('image/')) {
      ElMessage.error('请选择图片文件');
      return;
    }
    // 限制 2MB
    if (file.size > 2 * 1024 * 1024) {
      ElMessage.warning('图片大小不能超过 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        avatarSrc.value = result;
        setCache('custom_avatar', result);
        // 触发全局事件，通知 UserAvatar 组件更新
        window.dispatchEvent(new Event('avatar-changed'));
        ElMessage.success('头像已更新');
      }
    };
    reader.readAsDataURL(file);
  }
  target.value = '';
};

const formatLoginTime = (isoStr: string): string => {
  if (!isoStr) return '';
  try {
    return isoStr.replace('T', ' ').substring(0, 16);
  } catch (e) {
    return isoStr;
  }
};

const formatSimpleDate = (isoStr: string): string => {
  if (!isoStr) return '';
  return isoStr.split('T')[0];
};

// --- API Logic ---
const initData = async () => {
  loading.value = true;
  try {
    const results = await Promise.allSettled([
      http.request<IHttpResponse>({ url: '/api/authentication/profile/profile', method: 'get' }),
      http.request<IHttpResponse>({ url: '/api/authentication/profile/consumeCount', method: 'get' }),
      http.request<IHttpResponse>({ url: '/api/authentication/profile/reviewStatistics', method: 'get' }),
      http.request<IHttpResponse>({ url: '/api/authentication/profile/recentLogin', method: 'get' })
    ]);

    const [userRes, consumeRes, reviewRes, loginRes] = results;

    if (userRes.status === 'fulfilled' && userRes.value.code === BusinessCode.SUCCESS) {
      userInfo.value = userRes.value.data as UserInfo;
      const localAvatar = getCache('custom_avatar');
      avatarSrc.value = localAvatar || userInfo.value.avatarUrl || defaultAvatar;
    }

    if (consumeRes.status === 'fulfilled' && consumeRes.value.code === BusinessCode.SUCCESS) {
      const data = consumeRes.value.data as { consumeCount: number };
      consumeCount.value = data.consumeCount || 0;
    }

    if (reviewRes.status === 'fulfilled' && reviewRes.value.code === BusinessCode.SUCCESS) {
      const data = reviewRes.value.data as { reviewStatistics: Review[] };
      reviews.value = data.reviewStatistics || [];
      if (reviews.value.length > 0) selectedReviewIndex.value = 0;
    }

    if (loginRes.status === 'fulfilled' && loginRes.value.code === BusinessCode.SUCCESS) {
      const data = loginRes.value.data as { records: LoginRecord[] };
      loginRecords.value = data.records || [];
      if (loginRecords.value.length > 0) selectedLoginIndex.value = 0;
    }

  } catch (e) {
    console.error('初始化数据异常:', e);
    ElMessage.error('网络连接异常，部分数据加载失败');
  } finally {
    loading.value = false;
  }
};

// --- Lifecycle ---
onMounted(() => {
  initData();
});
</script>

<style scoped>
/* 基础布局 */
.profile-page {
  min-height: 100vh;
  background-color: #f6f6f6;
  padding: 32px 0;
  font-family: "Microsoft YaHei", sans-serif;
}

.container {
  max-width: 896px; /* max-w-4xl */
  margin: 0 auto;
  padding: 0 16px;
}

/* 头部操作 */
.header-actions {
  margin-bottom: 16px;
}

.back-btn {
  color: #6b7280; /* text-gray-500 */
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 500;
  transition: color 0.2s;
  background: none;
  border: none;
  cursor: pointer;
}

.back-btn:hover {
  color: #e1251b;
}

/* 用户卡片 */
.user-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  margin-bottom: 24px;
  overflow: hidden;
  position: relative;
}

.card-bg {
  height: 96px; /* h-24 */
  background: linear-gradient(to right, #e1251b, #ff7300);
  opacity: 0.9;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 0;
}

.user-content {
  padding: 24px;
  padding-top: 40px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  position: relative;
  z-index: 10;
}

@media (min-width: 768px) {
  .user-content {
    flex-direction: row;
    align-items: flex-end;
    gap: 24px;
  }
}

.avatar-wrapper {
  position: relative;
  flex-shrink: 0;
  cursor: pointer;
}

.avatar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
  /* 适配图片的边框，让遮罩层稍微小一圈或者完全覆盖 */
  border: 4px solid transparent; 
}

.avatar-wrapper:hover .avatar-overlay {
  opacity: 1;
}

.camera-icon {
  color: #fff;
  font-size: 28px;
}

.avatar-img {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #fff;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  background: #fff;
}

.user-details {
  flex: 1;
  margin-top: 8px;
  width: 100%;
}

.user-header {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
}

@media (min-width: 768px) {
  .user-header {
    flex-direction: row;
    align-items: center;
  }
}

.user-info-group {
  margin-top: 32px;
}

@media (min-width: 768px) {
  .user-info-group {
    margin-top: 0;
  }
}

.name-badge-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-name {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937; /* text-gray-800 */
  margin: 0;
}

.level-badge {
  padding: 2px 8px;
  font-size: 12px;
  border-radius: 9999px;
  font-style: italic;
  font-weight: 700;
  color: #fff;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

/* 徽章颜色 */
.badge-gray { background-color: #9ca3af; }
.badge-slate { background-color: #94a3b8; }
.badge-yellow { background-color: #eab308; }
.badge-cyan { background-color: #06b6d4; }
.badge-purple { background-color: #9333ea; }

.username-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  font-size: 14px;
  color: #6b7280;
}

.edit-btn {
  margin-top: 16px;
  background: linear-gradient(to right, #e1251b, #ff7300);
  color: #fff;
  padding: 8px 20px;
  border-radius: 9999px;
  font-weight: 500;
  font-size: 14px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  cursor: pointer;
  transition: box-shadow 0.2s;
}

@media (min-width: 768px) {
  .edit-btn {
    margin-top: 0;
  }
}

.edit-btn:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.edit-btn:active {
  transform: scale(0.95);
}

.contact-info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  font-size: 14px;
  color: #6b7280;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f3f4f6;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.icon-red {
  color: #e1251b;
}

/* 通用卡片样式 */
.info-card {
  background: #fff;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  margin-bottom: 24px;
}

.mb-last {
  margin-bottom: 32px;
}

.card-title {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 16px;
  color: #1f2937;
  display: flex;
  align-items: center;
}

.title-bar {
  display: block;
  width: 4px;
  height: 16px;
  background-color: #e1251b;
  margin-right: 8px;
  border-radius: 9999px;
}

/* 资产卡片 */
.asset-row {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-bottom: 16px;
}

@media (min-width: 768px) {
  .asset-row {
    flex-direction: row;
    align-items: flex-end;
  }
}

.consume-info {
  display: flex;
  align-items: baseline;
}

.consume-info .label {
  font-size: 14px;
  color: #6b7280;
  margin-right: 8px;
}

.consume-info .amount {
  font-size: 30px;
  font-weight: 800;
  color: #e1251b;
  font-family: monospace;
}

.level-hint {
  font-size: 14px;
  color: #6b7280;
  margin-top: 8px;
}

@media (min-width: 768px) {
  .level-hint {
    margin-top: 0;
  }
}

.next-level-name {
  color: #374151;
}

.needed-amount {
  color: #e1251b;
  font-weight: 700;
}

.max-level {
  color: #e1251b;
  font-weight: 700;
}

.progress-bar-bg {
  width: 100%;
  background-color: #f3f4f6;
  border-radius: 9999px;
  height: 12px;
  margin-bottom: 4px;
  overflow: hidden;
}

.progress-bar-fill {
  background: linear-gradient(to right, #ff7300, #e1251b);
  height: 12px;
  border-radius: 9999px;
  transition: width 1s ease-out;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

/* 评论卡片 */
.custom-select {
  width: 100%;
}

.review-detail {
  margin-top: 16px;
  padding: 16px;
  background-color: #fff5f0;
  border-radius: 12px;
  border: 1px solid #ffe4dc;
  transition: all 0.2s;
}

.review-header {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 8px;
}

.rating {
  font-weight: 700;
  color: #ff7300;
}

.review-content {
  color: #1f2937;
  line-height: 1.625;
  font-weight: 500;
  margin: 0;
}

/* --- 嵌入式商品卡片样式 --- */
.product-embed-card {
  display: flex;
  align-items: center;
  margin-top: 16px;
  padding: 10px;
  background-color: #f6f8fa; /* 默认浅灰背景，融入感强 */
  border: 1px solid #edf2f7;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

/* 悬停时的交互：上浮 + 阴影 + 边框变色 */
.product-embed-card:hover {
  background-color: #ffffff;
  border-color: #e1251b; /* 主题红 */
  box-shadow: 0 8px 16px -4px rgba(225, 37, 27, 0.08); /* 淡淡的红色光晕 */
  transform: translateY(-2px);
}

.embed-thumb {
  width: 48px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid #e5e7eb;
  background-color: #fff;
}

/* 占位图样式 */
.embed-thumb.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #e5e7eb;
  color: #9ca3af;
  font-size: 20px;
}

.embed-info {
  margin-left: 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden; /* 防止文字溢出 */
}

.embed-name {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 2px;
  
  /* 单行文字截断 */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.text-gray {
  color: #9ca3af;
  font-style: italic;
}

.embed-hint {
  font-size: 12px;
  color: #9ca3af;
}

.embed-arrow {
  margin-left: 12px;
  color: #cbd5e1;
  font-size: 16px;
  transition: transform 0.3s ease, color 0.3s ease;
}

/* 悬停时箭头变红并右移 */
.product-embed-card:hover .embed-arrow {
  color: #e1251b;
  transform: translateX(4px);
}

.empty-text {
  color: #9ca3af;
  text-align: center;
  padding: 16px 0;
}

/* 安全中心 */
.login-records {
  font-size: 14px;
}

.record-label {
  display: block;
  color: #374151;
  margin-bottom: 8px;
  font-weight: 500;
}

.login-detail {
  margin-top: 12px;
  padding: 12px;
  background-color: #f9fafb;
  border-radius: 8px;
  color: #4b5563;
  border: 1px solid #f3f4f6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.login-time {
  margin: 0;
}

.time-val {
  font-family: monospace;
  color: #1f2937;
}

.login-type {
  background-color: #fff0f0;
  color: #e1251b;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

/* 弹窗样式补丁 */
.edit-form {
  padding: 10px 20px 0;
}

.captcha-row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.captcha-img-box {
  height: 32px;
  cursor: pointer;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #dcdfe6;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100px;
  background: #f5f7fa;
  font-size: 12px;
  color: #909399;
}

.captcha-img-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.dialog-footer-btn {
  text-align: right;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

/* 确保 Element Plus 图标颜色与主题一致 */
:deep(.el-icon) {
  vertical-align: middle;
}
</style>