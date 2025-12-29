<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-4xl mx-auto px-4">
      <h1 class="text-2xl font-bold text-gray-800 mb-6">个人中心</h1>

      <!-- 1. 个人信息卡片 (Header) -->
      <div v-if="userInfo" class="bg-white p-6 rounded-xl shadow-sm flex items-center space-x-6 mb-6">
        <div class="relative">
          <img 
            :src="userInfo.avatarUrl || 'https://via.placeholder.com/100'" 
            :alt="userInfo.nickname" 
            class="w-20 h-20 rounded-full object-cover border-2 border-gray-100"
          />
          <span v-if="userInfo.isVip" class="absolute -bottom-1 -right-1 bg-yellow-500 text-white text-xs px-2 py-0.5 rounded-full border border-white">
            VIP
          </span>
        </div>
        
        <div class="flex-1">
          <div class="flex items-center space-x-2 mb-1">
            <h2 class="text-xl font-bold text-gray-800">{{ userInfo.nickname }}</h2>
            <span class="text-sm text-gray-500">(@{{ userInfo.username }})</span>
            <span v-if="userInfo.isAdmin" class="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded">管理员</span>
            <span v-if="userInfo.memberLevel" class="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded">{{ userInfo.memberLevel }}</span>
          </div>
          
          <div class="flex items-center space-x-4 text-sm text-gray-500 mt-2">
            <span>📱 {{ userInfo.mobile || '未绑定' }}</span>
            <span>📧 {{ userInfo.email || '未绑定' }}</span>
          </div>
        </div>
      </div>
      <div v-else class="h-32 bg-gray-100 animate-pulse rounded-lg mb-6"></div>

      <!-- 2. 资产总览 (Assets) -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <!-- 消费统计 -->
        <div class="bg-white p-6 rounded-xl shadow-sm">
          <h3 class="text-lg font-bold mb-4">我的资产</h3>
          <div v-if="stats">
            <div class="flex justify-between items-end mb-2">
              <span class="text-gray-500 text-sm">等级: <span class="font-bold text-blue-600">{{ stats.currentLevel }}</span></span>
              <span class="text-2xl font-bold">¥{{ stats.totalConsumptionAmount.toFixed(2) }}</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2.5 mb-2">
              <div class="bg-blue-600 h-2.5 rounded-full transition-all duration-500" :style="{ width: Math.min(stats.progress, 100) + '%' }"></div>
            </div>
            <p class="text-xs text-gray-400 text-right">再消费 ¥{{ stats.nextLevelAmount.toFixed(2) }} 升级</p>
          </div>
          <div v-else class="h-20 bg-gray-100 animate-pulse rounded"></div>
        </div>

        <!-- 秒杀战绩 -->
        <div class="bg-white p-6 rounded-xl shadow-sm">
          <h3 class="text-lg font-bold mb-4 flex items-center">
            秒杀战绩 
            <span class="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">抢到 {{ seckillRecords.length }} 次</span>
          </h3>
          <div class="space-y-3">
            <div v-if="seckillRecords.length > 0">
              <div v-for="(record, idx) in seckillRecords" :key="idx" class="flex justify-between items-center text-sm border-b border-dashed pb-2 last:border-0 mb-2">
                <div class="truncate flex-1 pr-2">
                  <div class="font-medium truncate">{{ record.productName }}</div>
                  <div class="text-xs text-gray-400">{{ record.sessionName }}</div>
                </div>
                <div class="text-right">
                  <div class="text-red-600 font-bold">¥{{ record.seckillPrice }}</div>
                  <div class="text-xs text-green-600">省 ¥{{ record.savedAmount }}</div>
                </div>
              </div>
            </div>
            <div v-else class="text-gray-400 text-sm">暂无秒杀记录</div>
          </div>
        </div>
      </div>

      <!-- 3. 订单中心 (Order Center) -->
      <div class="bg-white p-6 rounded-xl shadow-sm mb-6">
        <h3 class="text-lg font-bold mb-4">我的订单</h3>
        
        <!-- Tabs -->
        <div class="flex border-b mb-4">
          <button
            v-for="tab in tabs"
            :key="String(tab.value)"
            @click="currentTab = tab.value"
            class="flex-1 pb-3 text-sm font-medium relative transition-colors"
            :class="currentTab === tab.value ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'"
          >
            {{ tab.label }}
            <span v-if="tab.count" class="ml-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
              {{ tab.count > 99 ? '99+' : tab.count }}
            </span>
          </button>
        </div>

        <!-- List -->
        <div class="space-y-4">
          <div v-if="loadingOrders" class="text-center py-8 text-gray-400">加载中...</div>
          <div v-else-if="orders.length === 0" class="text-center py-8 text-gray-400">暂无订单</div>
          <div v-else v-for="order in orders" :key="order.orderId" class="border rounded-lg p-4 hover:shadow-md transition-shadow">
            <div class="flex justify-between items-center mb-3 text-sm text-gray-500 border-b pb-2">
              <span>{{ order.createTime }}</span>
              <div class="flex items-center">
                <span v-if="order.status === 0 && order.remainingSeconds && order.remainingSeconds > 0" class="text-red-500 mr-2 text-xs">
                  剩余 {{ formatTime(order.remainingSeconds) }}
                </span>
                <span :class="order.status === 0 ? 'text-red-600 font-medium' : 'text-gray-700'">
                  {{ getStatusText(order.status) }}
                </span>
              </div>
            </div>
            
            <div class="flex items-center">
              <div class="flex -space-x-2 overflow-hidden mr-4">
                <img 
                  v-for="(item, idx) in order.orderItems.slice(0, 3)" 
                  :key="idx" 
                  :src="item.productPic" 
                  class="inline-block h-12 w-12 rounded-md ring-2 ring-white object-cover"
                />
              </div>
              <div class="flex-1">
                <div class="text-sm font-medium truncate">
                  {{ order.orderItems[0].productName }} 
                  <span v-if="order.orderItems.length > 1">等{{ order.orderItems.length }}件商品</span>
                </div>
                <div class="text-xs text-gray-500 mt-1">订单号: {{ order.orderSn }}</div>
              </div>
              <div class="text-right">
                <div class="font-bold">¥{{ order.totalAmount.toFixed(2) }}</div>
                <button v-if="order.status === 0" class="mt-1 bg-blue-600 text-white text-xs px-3 py-1 rounded hover:bg-blue-700">
                  去支付
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. 安全中心 (Security) -->
      <div v-if="lastLogin" class="bg-white p-4 rounded-xl shadow-sm flex items-center justify-between text-sm text-gray-600">
        <div class="flex items-center">
          <span class="text-green-500 mr-2 text-lg">🛡️</span>
          <span>安全中心</span>
        </div>
        <div>
          您最近一次登录是在 <span class="font-medium text-gray-800">{{ lastLogin.createTime }}</span> 
          <span class="mx-2">|</span>
          {{ lastLogin.city }} ({{ lastLogin.device }})
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useHttp } from '@shared/composables/useHttp';
import type { IHttpResponse } from '@/types/interface';
import { BusinessCode } from '@/constants/response';

// --- Interfaces ---
interface UserInfo {
  id: number;
  username: string;
  nickname: string;
  avatarUrl: string;
  mobile: string;
  email: string;
  isVip: boolean;
  isAdmin: boolean;
  memberLevel: string;
}

interface OrderItem {
  productId: number;
  productName: string;
  productPic: string;
  productPrice: number;
  productQuantity: number;
}

interface Order {
  orderId: number;
  orderSn: string;
  status: number;
  createTime: string;
  totalAmount: number;
  remainingSeconds?: number;
  orderItems: OrderItem[];
}

interface OrderStatusCount {
  pendingPayment: number;
  pendingDelivery: number;
  pendingReceipt: number;
  completed: number;
}

interface ConsumptionStats {
  totalConsumptionAmount: number;
  currentLevel: string;
  nextLevelAmount: number;
  progress: number;
}

interface SeckillRecord {
  productName: string;
  seckillPrice: number;
  savedAmount: number;
  sessionName: string;
}

interface LoginRecord {
  createTime: string;
  city: string;
  device: string;
}

// --- State ---
const http = useHttp();
const userInfo = ref<UserInfo | null>(null);
const stats = ref<ConsumptionStats | null>(null);
const seckillRecords = ref<SeckillRecord[]>([]);
const lastLogin = ref<LoginRecord | null>(null);

// Order State
const currentTab = ref<number | undefined>(undefined);
const orders = ref<Order[]>([]);
const orderCounts = ref<OrderStatusCount>({
  pendingPayment: 0,
  pendingDelivery: 0,
  pendingReceipt: 0,
  completed: 0
});
const loadingOrders = ref(false);

// --- Computed ---
const tabs = computed(() => [
  { label: '全部订单', value: undefined, count: 0 },
  { label: '待付款', value: 0, count: orderCounts.value.pendingPayment },
  { label: '待发货', value: 1, count: orderCounts.value.pendingDelivery },
  { label: '待收货', value: 2, count: orderCounts.value.pendingReceipt },
  { label: '已完成', value: 4, count: orderCounts.value.completed },
]);

// --- Methods ---
const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}分${s}秒`;
};

const getStatusText = (status: number) => {
  const map: Record<number, string> = {
    0: '待付款',
    1: '待发货',
    2: '待收货',
    4: '已完成'
  };
  return map[status] || '未知';
};

// --- API Calls ---
const fetchUserInfo = async () => {
  try {
    const res = await http.request({
      url: '/api/authentication/users/profileInfo', // ✅ 修改为新路径
      method: 'get'
    });
    if (res.code === BusinessCode.SUCCESS) {
      userInfo.value = res.data;
    }
  } catch (e) { console.error(e); }
};

const fetchAssets = async () => {
  try {
    // 消费统计
    const statRes = await http.request({
      url: '/api/authentication/order/orders/consumption', // ✅ 修改为新路径
      method: 'get'
    });
    if (statRes.code === BusinessCode.SUCCESS) {
      const amount = statRes.data.totalConsumptionAmount || 0;
      let currentLevel = '普通';
      let nextLevelAmount = 0;
      let progress = 0;

      // 💎 等级规则（按消费金额分段）
      if (amount < 500) {
        currentLevel = '普通';
        nextLevelAmount = 500 - amount;
        progress = (amount / 500) * 100;
      } else if (amount < 1500) {
        currentLevel = '白银';
        nextLevelAmount = 1500 - amount;
        progress = ((amount - 500) / 1000) * 100;
      } else if (amount < 3000) {
        currentLevel = '黄金';
        nextLevelAmount = 3000 - amount;
        progress = ((amount - 1500) / 1500) * 100;
      } else if (amount < 6000) {
        currentLevel = '钻石';
        nextLevelAmount = 6000 - amount;
        progress = ((amount - 3000) / 3000) * 100;
      } else if (amount < 10000) {
        currentLevel = '星耀';
        nextLevelAmount = 10000 - amount;
        progress = ((amount - 6000) / 4000) * 100;
      } else {
        currentLevel = '王者';
        nextLevelAmount = 0;
        progress = 100;
      }

      stats.value = {
        totalConsumptionAmount: amount,
        currentLevel,
        nextLevelAmount,
        progress
      };
    }

    // 秒杀战绩
    const seckillRes = await http.request({
      url: '/api/secondkill/sku/personalAchievement', // ✅ 修改为新路径
      method: 'get',
      params: { page: 1, size: 3 }
    });
    if (seckillRes.code === BusinessCode.SUCCESS) {
      seckillRecords.value = seckillRes.data.list || seckillRes.data || [];
    }
  } catch (e) { console.error(e); }
};

const fetchLoginHistory = async () => {
  try {
    const res = await http.request({
      url: '/api/authentication/users/latestLogin', // ✅ 修改为新路径
      method: 'get'
    });
    if (res.code === BusinessCode.SUCCESS && res.data) {
      lastLogin.value = res.data;
    }
  } catch (e) { console.error(e); }
};

// ✅ 新增：评论管理（预留接口）
const fetchUserRemarks = async () => {
  try {
    const res = await http.request({
      url: '/api/product/remark/remarkManage', // ✅ 修正路径和拼写
      method: 'get'
    });
    if (res.code === BusinessCode.SUCCESS) {
      // 未来用于展示评论列表（当前未在UI中使用）
      console.log('用户评论数据:', res.data);
    }
  } catch (e) { console.error('加载评论失败:', e); }
};

// --- Lifecycle ---
onMounted(() => {
  fetchUserInfo();
  fetchAssets();
  fetchLoginHistory();
  fetchOrderCounts();
  fetchOrders();
  // fetchUserRemarks(); // 可选：如需加载评论可取消注释
});

watch(currentTab, () => {
  fetchOrders();
});

// --- 保留原订单相关方法（未要求修改）---
const fetchOrderCounts = async () => {
  try {
    const res = await http.request({
      url: '/oms/order/status-count',
      method: 'get'
    });
    if (res.code === BusinessCode.SUCCESS) {
      orderCounts.value = res.data;
    }
  } catch (e) { console.error(e); }
};

const fetchOrders = async () => {
  loadingOrders.value = true;
  try {
    const res = await http.request({
      url: '/oms/order/list',
      method: 'get',
      params: {
        status: currentTab.value,
        page: 1,
        size: 10
      }
    });
    if (res.code === BusinessCode.SUCCESS) {
      orders.value = res.data.list;
    }
  } catch (e) { console.error(e); }
  finally { loadingOrders.value = false; }
};
</script>