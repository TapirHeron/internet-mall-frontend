<template>
  <div class="min-h-screen bg-[#f6f6f6] py-8 font-sans">
    <div class="max-w-4xl mx-auto px-4">
      <div class="mb-4">
        <button @click="goBack" class="text-gray-500 hover:text-[#e1251b] flex items-center gap-1 text-sm font-medium transition-colors">
          <el-icon><ArrowLeft /></el-icon> 返回商品列表
        </button>
      </div>

      <div class="bg-white rounded-2xl shadow-sm mb-6 overflow-hidden relative">
        <div class="h-24 bg-gradient-to-r from-[#e1251b] to-[#ff7300] opacity-90 absolute top-0 left-0 w-full z-0"></div>
        
        <div class="p-6 pt-10 flex flex-col md:flex-row items-start md:items-end space-y-4 md:space-y-0 md:space-x-6 relative z-10">
          <div class="relative flex-shrink-0">
            <img
              :src="userInfo?.avatarUrl || 'https://via.placeholder.com/100'"
              :alt="userInfo?.nickname || userInfo?.username"
              class="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md bg-white"
            />
          </div>
          
          <div class="flex-1 mt-2 w-full">
            <div class="flex flex-col md:flex-row md:items-center justify-between w-full">
              <div>
                <div class="flex items-center gap-3 mt-8 md:mt-0">
                   <h2 class="text-2xl font-bold text-gray-800">
                    {{ userInfo?.nickname || userInfo?.username || '加载中...' }}
                  </h2>
                  <span 
                    class="px-2 py-0.5 text-xs rounded-full italic font-bold text-white shadow-sm"
                    :class="levelInfo.badgeColor"
                  >
                    {{ levelInfo.name }}
                  </span>
                </div>
               
                <div class="flex items-center space-x-2 mt-1 text-sm text-gray-500">
                  <span>用户名: {{ userInfo?.username }}</span>
                </div>
              </div>

              <button @click="handleEditProfile" class="mt-4 md:mt-0 bg-gradient-to-r from-[#e1251b] to-[#ff7300] text-white px-5 py-2 rounded-full font-medium text-sm shadow-md hover:shadow-lg transition-shadow flex items-center justify-center gap-2 active:scale-95">
                <el-icon><Edit /></el-icon>
                修改个人信息
              </button>
            </div>

            <div class="flex flex-wrap items-center gap-4 text-sm text-gray-500 mt-4 pt-4 border-t border-gray-100">
              <span class="flex items-center gap-1">
                <el-icon class="text-[#e1251b]"><Iphone /></el-icon>
                <span>{{ userInfo?.mobilePhone || '未绑定手机' }}</span>
              </span>
              <span class="flex items-center gap-1">
                <el-icon class="text-[#e1251b]"><Message /></el-icon>
                <span>{{ userInfo?.email || '未绑定邮箱' }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white p-6 rounded-2xl shadow-sm mb-6">
        <h3 class="text-lg font-bold mb-4 text-gray-800 flex items-center">
          <span class="block w-1 h-4 bg-[#e1251b] mr-2 rounded-full"></span>
          我的资产
        </h3>
        
        <div class="flex flex-col md:flex-row md:items-end justify-between mb-4">
           <div class="flex items-baseline">
            <span class="text-sm text-gray-500 mr-2">累计消费</span>
            <span class="text-3xl font-extrabold text-[#e1251b] font-mono">
              ¥{{ (consumeCount || 0).toFixed(2) }}
            </span>
          </div>
          <div class="text-sm text-gray-500 mt-2 md:mt-0">
            <span v-if="levelInfo.nextLevelThreshold !== Infinity">
              距离升级 <strong class="text-gray-700">{{ levelInfo.nextLevelName }}</strong> 还需消费 
              <span class="text-[#e1251b] font-bold">¥{{ (levelInfo.nextLevelThreshold - (consumeCount || 0)).toFixed(2) }}</span>
            </span>
            <span v-else class="text-[#e1251b] font-bold">您已达到最高等级！</span>
          </div>
        </div>

        <div class="w-full bg-gray-100 rounded-full h-3 mb-1 overflow-hidden">
          <div 
            class="bg-gradient-to-r from-[#ff7300] to-[#e1251b] h-3 rounded-full transition-all duration-1000 ease-out" 
            :style="{ width: levelInfo.progress + '%' }"
          ></div>
        </div>
        <div class="flex justify-between text-xs text-gray-400 mt-1">
          <span>当前: {{ levelInfo.name }}</span>
          <span v-if="levelInfo.nextLevelThreshold !== Infinity">{{ levelInfo.nextLevelName }} (¥{{ levelInfo.nextLevelThreshold }})</span>
          <span v-else>MAX</span>
        </div>
      </div>

      <div class="bg-white p-6 rounded-2xl shadow-sm mb-6">
        <h3 class="text-lg font-bold mb-4 text-gray-800 flex items-center">
          <span class="block w-1 h-4 bg-[#e1251b] mr-2 rounded-full"></span>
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

          <div v-if="selectedReview" class="mt-4 p-4 bg-[#fff5f0] rounded-xl border border-[#ffe4dc] transition-all">
            <div class="flex justify-between text-sm text-gray-500 mb-2">
              <span>{{ selectedReview.createTime.split('T')[0] }}</span>
              <span class="font-bold text-[#ff7300]">评分：{{ selectedReview.rating }} ⭐</span>
            </div>
            <p class="text-gray-800 leading-relaxed font-medium">{{ selectedReview.content }}</p>
          </div>
        </div>
        <div v-else class="text-gray-400 text-center py-4">暂无评论数据</div>
      </div>

      <div class="bg-white p-6 rounded-2xl shadow-sm mb-8">
        <h3 class="text-lg font-bold mb-3 text-gray-800 flex items-center">
          <span class="block w-1 h-4 bg-[#e1251b] mr-2 rounded-full"></span>
          安全中心
        </h3>
        <div v-if="loginRecords.length > 0" class="text-sm">
          <label class="block text-gray-700 mb-2 font-medium">最近登录记录：</label>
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
          <div v-if="selectedLogin" class="mt-3 p-3 bg-gray-50 rounded-lg text-gray-600 border border-gray-100 flex justify-between items-center">
            <p class="mb-0">时间：<span class="font-mono text-gray-800">{{ selectedLogin.opTime }}</span></p>
            <span class="bg-[#fff0f0] text-[#e1251b] px-3 py-1 rounded text-xs font-medium">{{ selectedLogin.opType }}</span>
          </div>
        </div>
        <div v-else class="text-gray-400 text-center py-4">暂无登录记录</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useHttp } from '@shared/composables/useHttp';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowLeft, Edit, Iphone, Message } from '@element-plus/icons-vue';
import type { IHttpResponse } from '@/types/interface';
import { BusinessCode } from '@/constants/response';

const router = useRouter();
const http = useHttp();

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
}

interface LoginRecord {
  recordId: number | string;
  opType: string;
  opTime: string;
}

// --- State ---
const userInfo = ref<UserInfo | null>(null);
const consumeCount = ref<number>(0); // 默认为0方便计算
const reviews = ref<Review[]>([]);
const loginRecords = ref<LoginRecord[]>([]);

const selectedReviewIndex = ref<number | null>(null);
const selectedLoginIndex = ref<number>(0);

// --- Computed Properties ---

const selectedReview = computed(() => {
  if (selectedReviewIndex.value === null) return null;
  return reviews.value[selectedReviewIndex.value] || null;
});

const selectedLogin = computed(() => {
  return loginRecords.value[selectedLoginIndex.value] || null;
});

// 计算等级和进度
const levelInfo = computed(() => {
  const amount = consumeCount.value || 0;
  
  // 等级规则配置
  const levels = [
    { name: '普通会员', limit: 2000, color: 'bg-gray-400' },
    { name: '白银会员', limit: 10000, color: 'bg-slate-400' },
    { name: '黄金会员', limit: 30000, color: 'bg-yellow-500' },
    { name: '铂金会员', limit: 80000, color: 'bg-cyan-500' },
    { name: '钻石会员', limit: Infinity, color: 'bg-purple-600' }
  ];

  let currentLevel = levels[0];
  let nextLevel = levels[1];
  let levelIndex = 0;

  // 查找当前等级
  for (let i = 0; i < levels.length; i++) {
    if (amount < levels[i].limit) {
      currentLevel = i === 0 ? levels[0] : levels[i-1]; // 修正逻辑：小于limit属于上一个等级范围吗？通常是：小于2000是普通(level 0)。
      // 重新定义逻辑：
      // 0-2000: 普通
      // 2000-10000: 白银
      // ...
      break; 
    }
  }
  
  // 修正后的查找逻辑
  if (amount < 2000) { levelIndex = 0; }
  else if (amount < 10000) { levelIndex = 1; }
  else if (amount < 30000) { levelIndex = 2; }
  else if (amount < 80000) { levelIndex = 3; }
  else { levelIndex = 4; }

  currentLevel = levels[levelIndex];
  nextLevel = levels[levelIndex + 1] || null;

  // 计算进度百分比
  let progress = 0;
  let prevLimit = levelIndex === 0 ? 0 : levels[levelIndex - 1].limit;
  
  if (nextLevel) {
    // 当前等级内的进度 = (当前金额 - 当前等级起步金额) / (下一等级门槛 - 当前等级起步金额)
    const totalNeeded = nextLevel.limit - prevLimit;
    const currentGained = amount - prevLimit;
    progress = Math.min(100, Math.max(0, (currentGained / totalNeeded) * 100));
  } else {
    progress = 100; // 满级
  }

  return {
    name: currentLevel.name,
    badgeColor: currentLevel.color,
    nextLevelName: nextLevel ? nextLevel.name : '已满级',
    nextLevelThreshold: nextLevel ? nextLevel.limit : Infinity,
    progress: progress
  };
});

// --- Methods ---
const goBack = () => {
  router.push('/user/product/products');
};

const handleEditProfile = () => {
  ElMessageBox.alert('修改个人信息功能开发中...', '提示', {
    confirmButtonText: '确定'
  });
};

const formatLoginTime = (isoStr: string): string => {
  if (!isoStr) return '';
  return isoStr.replace('T', ' ').substring(0, 16);
};

// --- API Fetchers ---
const fetchUserInfo = async () => {
  try {
    const res = await http.request<IHttpResponse>({
      url: '/api/authentication/profile/profile',
      method: 'get'
    });
    if (res.code === BusinessCode.SUCCESS) {
      userInfo.value = res.data as UserInfo;
    }
  } catch (e) {
    console.error('获取用户信息失败:', e);
  }
};

const fetchConsumeCount = async () => {
  try {
    const res = await http.request<IHttpResponse>({
      url: '/api/authentication/profile/consumeCount',
      method: 'get'
    });
    if (res.code === BusinessCode.SUCCESS) {
      const data = res.data as { consumeCount: number };
      consumeCount.value = data.consumeCount || 0;
    }
  } catch (e) {
    console.error('获取消费统计失败:', e);
  }
};

const fetchReviews = async () => {
  try {
    const res = await http.request<IHttpResponse>({
      url: '/api/authentication/profile/reviewStatistics',
      method: 'get'
    });
    if (res.code === BusinessCode.SUCCESS) {
      const data = res.data as { reviewStatistics: Review[] };
      reviews.value = data.reviewStatistics || [];
      selectedReviewIndex.value = reviews.value.length > 0 ? 0 : null;
    }
  } catch (e) {
    console.error('获取评论失败:', e);
  }
};

const fetchLoginRecords = async () => {
  try {
    const res = await http.request<IHttpResponse>({
      url: '/api/authentication/users/latestLogin',
      method: 'get'
    });
    if (res.code === BusinessCode.SUCCESS) {
      const data = res.data as { records: LoginRecord[] };
      loginRecords.value = data.records || [];
      if (loginRecords.value.length > 0) {
        selectedLoginIndex.value = 0;
      }
    }
  } catch (e) {
    console.error('获取登录记录失败:', e);
  }
};

// --- Lifecycle ---
onMounted(() => {
  fetchUserInfo();
  fetchConsumeCount();
  fetchReviews();
  fetchLoginRecords();
});
</script>

<style scoped>
/* 确保 Element Plus 图标颜色与主题一致 */
:deep(.el-icon) {
  vertical-align: middle;
}
</style>