<template>
  <div class="jd-mall-container">
    <!-- 1. 顶部搜索与工具栏 (仿京东头部) -->
    <div class="jd-header-bar">
      <div class="w-1200 search-row">
        <div class="logo-text">91商城</div>
        <div class="search-input-group">
          <input
            v-model="dataForm.key"
            @keyup.enter="getDataList()"
            placeholder="请输入商品名称"
            class="jd-input"
          />
          <button @click="getDataList()" class="jd-search-btn">
            <el-icon><Search /></el-icon> 搜索
          </button>
        </div>
        <div class="cart-btn" @click="goToCart">
          <el-icon><ShoppingCart /></el-icon> 我的购物车
        </div>

          <!-- 用户头像和下拉菜单 -->
          <el-dropdown class="user-dropdown" trigger="click" @command="handleUserCommand">
            <div class="user-avatar-wrapper">
              <el-avatar :size="36" :src="userAvatar" class="user-avatar" />
              <el-icon class="arrow-down"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="userInfo">
                  <el-icon><User /></el-icon> 用户信息
                </el-dropdown-item>
                <el-dropdown-item command="myOrders">
                  <el-icon><Document /></el-icon> 我的订单
                </el-dropdown-item>
                <el-dropdown-item command="logout" divided>
                  <el-icon><SwitchButton /></el-icon> 退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

      </div>
    </div>

    <!-- 2. 筛选排序栏 -->
    <div class="w-1200 filter-bar">
      <div class="filter-group">
        <span class="f-item active">综合</span>
        <span class="f-item">销量</span>
        <span class="f-item">评论数</span>
        <span class="f-item">新品</span>
        <span class="f-item price-item">
          价格 <span class="arrows"><i>▲</i><i>▼</i></span>
        </span>
      </div>
      <div class="top-page-info">
        共 <span>{{ dataList.length }}</span> 件商品
      </div>
    </div>




    <template>
  <el-input
    v-model="filterText"
    class="w-60 mb-2"
    placeholder="Filter keyword"
  />

  <!-- 增加加载状态提示 -->
  <div v-if="loading" style="line-height: 40px; padding-left: 10px;">
    分类数据加载中...
  </div>

  <el-tree
    v-else
    ref="treeRef"
    style="max-width: 600px"
    class="filter-tree"
    :data="treeData"
    :props="defaultProps"
    default-expand-all
    :filter-node-method="filterNode"
  />
</template>



    <!-- 3. 商品列表展示区域 (核心改造点：Table -> Grid) -->
    <div class="w-1200 goods-list" v-loading="dataListLoading">
      <!-- 如果没有数据 -->
      <el-empty v-if="dataList.length === 0 && !dataListLoading" description="暂无商品"></el-empty>

      <!-- 商品卡片循环 -->
      <div
        v-for="item in dataList"
        :key="item.productId"
        class="gl-item"
      >
        <div class="gl-i-wrap">
          <!-- 图片 (由于接口未提供图片，这里使用占位符，实际请替换为 item.picUrl) -->
          <div class="p-img">
            <a href="javascript:;" target="_blank">
              <img :src="item.picUrl || `https://m.360buyimg.com/babel/jfs/t20280615/318148/22/9216/14627/684fdc85Fa154b4e0/0742847dfed41e81.png`" :alt="item.productName" />
            </a>
          </div>

          <!-- 价格 -->
          <div class="p-price">
            <strong><em>¥</em><i>{{ item.price }}</i></strong>
          </div>

          <!-- 标题 -->
          <div class="p-name">
            <a href="javascript:;" :title="item.productName">
              <span class="p-tag" v-if="item.isPublished === 1">自营</span>
              <span v-html="highlightKeyword(item.productName)"></span>
            </a>
          </div>

          <!-- 评价/销量 -->
          <div class="p-commit">
            <strong>{{ item.saleCount || 0 }}+</strong> 条评价
          </div>

          <!-- 店铺/品牌 -->
          <div class="p-shop">
            <span class="shop-name">品牌ID: {{ item.brandId }} 旗舰店</span>
          </div>

          <!-- 底部图标 -->
          <div class="p-icons">
            <i class="goods-icons">京东物流</i>
            <i class="goods-icons icon-new" v-if="item.stock > 0">有货</i>
            <i class="goods-icons" v-else style="color:#ccc;border-color:#ccc">无货</i>
          </div>

          <!-- 悬浮操作按钮 -->
          <div class="p-operate">
            <a href="javascript:;" class="p-o-btn focus"><i>❤</i> 关注</a>
            <a href="javascript:;" class="p-o-btn add-cart" @click="addToCart(item)"><i>+</i> 加入购物车</a>
          </div>
        </div>
      </div>
    </div>

    <!-- 4. 分页组件 (保持原有逻辑，样式微调) -->
    <div class="w-1200 bottom-page">
      <el-pagination
        @size-change="sizeChangeHandle"
        @current-change="currentChangeHandle"
        :current-page="pageIndex"
        :page-sizes="[20, 40, 60]"
        :page-size="pageSize"
        :total="totalPage"
        layout="prev, pager, next, jumper, total"
        background
      >
      </el-pagination>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref,  watch, reactive, onActivated, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { FilterNodeMethodFunction, TreeInstance } from 'element-plus'
import { Search, ShoppingCart } from '@element-plus/icons-vue'
// 假设这些是你项目中的工具，为了演示我保留了引用结构，实际运行时请确保路径正确
import { useHttp } from '@/shared/composables/useHttp'
import { IHttpResponse, IPageResponseBody } from '@/types/interface'
import { useRouter } from 'vue-router'
import { BusinessCode } from '@/constants/response'
const http = useHttp()
const router = useRouter()

// 搜索表单
const dataForm = reactive({
  key: ''
})

// 用户头像
const userAvatar = ref('/images/user.png')

// 数据列表相关
const dataList = ref<any[]>([])
const pageIndex = ref(1)
const pageSize = ref(20) // 电商页面通常每页展示更多
const totalPage = ref(0)
const dataListLoading = ref(false)



// 定义分类节点类型
interface CategoryNode {
  categoryId: number
  categoryName: string
  parentId: number
  level: number
  sortOrder: number
  createTime: string
  children: CategoryNode[]
  isDelete: number
}

// 响应式数据
const filterText = ref('')
const treeRef = ref<TreeInstance>()
const treeData = ref<CategoryNode[]>([])
const loading = ref(false) // 加载状态

// 树形组件字段映射
const defaultProps = {
  children: 'children',
  label: 'categoryName',
  value: 'categoryId'
}

// 监听搜索文本触发筛选
watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

// 筛选节点方法
const filterNode = (value: string, data: CategoryNode) => {
  if (!value) return true
  return data.categoryName.toLowerCase().includes(value.toLowerCase())
}

// 页面挂载后请求数据
onMounted(async () => {
  await fetchCategoryTree()
})

// 请求后端/list/tree接口
const fetchCategoryTree = async () => {
  try {
    // 使用项目统一的http请求方式，保持代码风格一致
    const res = await http.request({
      url: http.adornUrl('/product/productcategory/list/tree'),
      method: 'get'
    })
    
    // 检查响应是否成功
    if (res && res.code === BusinessCode.SUCCESS) {
      treeData.value = res.data?.tree || [] // 赋值树形数据
    } else {
      console.error('接口请求失败：', res?.msg || '未知错误')
      treeData.value = []
    }
  } catch (error) {
    console.error('请求分类树接口出错：', error)
    treeData.value = []
    ElMessage.error('获取分类数据失败')
  }
}




// 获取数据列表 (逻辑保持不变)
const getDataList = () => {
  dataListLoading.value = true
  http.request({
    url: http.adornUrl('/product/products/list'),
    method: 'get',
    params: http.adornParams({
      'page': pageIndex.value,
      'limit': pageSize.value,
      'key': dataForm.key
    })
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      return response.data
    }
    // 模拟空数据或错误处理
    dataList.value = []
    totalPage.value = 0
    throw new Error('获取数据失败')
  }).then((data: IPageResponseBody) => {
    if(data && data.page) {
      dataList.value = data.page.records || []
      totalPage.value = data.page.total == null ? 0 : data.page.total
    }
  }).catch((error: Error) => {
    ElMessage.error(error.message)
  }).finally(() => {
    dataListLoading.value = false
  })
}
// 模拟加入购物车
const addToCart = (item: any) => {

  const cartItem = {
    productId: item.productId,
    productName: item.productName,
    productImage: item.picUrl || `https://via.placeholder.com/220x220/f4f4f4/666?text=Product-${item.productId}`,
    productPrice: item.price,
    quantity: 1, // 默认添加数量为1
    isChecked: 1 // 默认选中状态
  }

  http.request({
    url: http.adornUrl('/cart/cart/saveByUserId'),
    method: 'post',
    data: http.adornData(cartItem)
  }).then((response: IHttpResponse) => {
    if (response && response.code === BusinessCode.SUCCESS) {
      ElMessage.success(`已将 "${item.productName}" 加入购物车`)
      return
    }
    throw new Error(response?.msg || '添加失败')
  }).catch((err: Error) => {
    ElMessage.error(err.message || '网络异常，请稍后再试')
  })
}

// 关键词高亮辅助函数
const highlightKeyword = (str: string) => {
  if (!dataForm.key) return str;
  const reg = new RegExp(dataForm.key, 'gi');
  return str.replace(reg, (match) => `<font style="color:#e4393c">${match}</font>`);
}

// 分页处理
const sizeChangeHandle = (val: number) => {
  pageSize.value = val
  pageIndex.value = 1
  getDataList()
}

const currentChangeHandle = (val: number) => {
  pageIndex.value = val
  getDataList()
}

// 跳转到购物车页面
const goToCart = () => {
  router.push('/user/cart')
}

// 初始化
onMounted(() => {
  getDataList()
})


// 处理用户下拉菜单命令
const handleUserCommand = (command: string) => {
  switch (command) {
    case 'userInfo':
      //TODO 跳转到用户信息页面(未实现)
      router.push('/user/info')
      break
    case 'myOrders':
      // 这里可以跳转到订单页面，暂时用购物车页面代替
      router.push('/user/cart')
      break
    case 'logout':
      ElMessage.info('退出登录功能待实现')
      // 实际项目中这里应该清除用户认证信息并跳转到登录页
      break
    default:
      break
  }
}


</script>

<style scoped>
/* --- 基础重置与布局 --- */
* { box-sizing: border-box; }
.jd-mall-container {
  background-color: #f4f4f4;
  min-height: 100vh;
  font-family: "Microsoft YaHei", tahoma, arial, sans-serif;
  color: #666;
  padding-bottom: 40px;
}
.w-1200 { width: 1200px; margin: 0 auto; }

/* --- 头部搜索栏 --- */
.jd-header-bar { background: #fff; border-bottom: 1px solid #ddd; padding: 20px 0; margin-bottom: 10px; }
.search-row { display: flex; align-items: center; }
.logo-text { font-size: 36px; font-weight: bold; color: #e4393c; margin-right: 60px; }
.search-input-group { display: flex; flex: 1; max-width: 600px; border: 2px solid #e4393c; }
.jd-input { flex: 1; border: none; padding: 8px 10px; outline: none; height: 36px; }
.jd-search-btn { background: #e4393c; color: #fff; border: none; width: 80px; font-size: 16px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px;}
.cart-btn { margin-left: 40px; border: 1px solid #eee; padding: 8px 20px; color: #e4393c; background: #fff; cursor: pointer; display: flex; align-items: center; gap: 5px; font-size: 12px;}


.user-dropdown { display: flex;
  align-items: center;
   gap: 20px;
  position: absolute;
  top: 30px;
  right: calc((100% - 1200px) / 2);
}



/* 用户头像和下拉菜单样式 */
.user-dropdown {
  cursor: pointer;
}

.user-avatar-wrapper {
  display: flex;
  align-items: center;
  gap: 5px;
}

.user-avatar {
  border: 2px solid #e4393c;
}

.arrow-down {
  color: #999;
  font-size: 14px;
}


/* --- 筛选条 --- */
.filter-bar { background: #fff; padding: 10px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; border: 1px solid #eee; }
.filter-group { display: flex; font-size: 12px; }
.f-item { padding: 0 10px; height: 24px; line-height: 24px; border: 1px solid #ccc; border-left: none; background: #fff; cursor: pointer; transition: all 0.1s; }
.f-item:first-child { border-left: 1px solid #ccc; }
.f-item:hover { color: #e4393c; }
.f-item.active { background: #e4393c; color: #fff; border-color: #e4393c; }
.top-page-info { font-size: 12px; color: #999; }

/* --- 商品列表 Grid --- */
.goods-list {
  display: grid;
  grid-template-columns: repeat(5, 1fr); /* 一行5个 */
  gap: 10px;
}

/* --- 商品卡片核心样式 --- */
.gl-item {
  background: #fff;
  border: 1px solid #fff;
  transition: border-color 0.1s;
  position: relative;
}
.gl-item:hover {
  border: 1px solid #e9e9e9;
  box-shadow: 0 0 10px rgba(0,0,0,0.1);
  z-index: 2;
}

.gl-i-wrap { padding: 12px 9px; }

/* 图片 */
.p-img { height: 220px; margin-bottom: 5px; display: flex; align-items: center; justify-content: center; }
.p-img img { max-width: 100%; max-height: 100%; transition: opacity 0.2s; }

/* 价格 */
.p-price { margin-bottom: 8px; color: #e4393c; font-size: 20px; line-height: 1; }
.p-price strong { font-weight: 400; }
.p-price em { font-size: 14px; margin-right: 3px; font-family: verdana; font-style: normal;}
.p-price i { font-style: normal; font-family: verdana; }

/* 标题 */
.p-name { height: 40px; margin-bottom: 8px; overflow: hidden; line-height: 20px; font-size: 12px; word-break: break-all; }
.p-name a { color: #666; text-decoration: none; transition: color 0.2s; }
.p-name a:hover { color: #e4393c; }
.p-tag { background: #e4393c; color: #fff; padding: 0 3px; margin-right: 4px; border-radius: 2px; font-size: 12px; vertical-align: middle; }

/* 评价 */
.p-commit { height: 18px; margin-bottom: 8px; overflow: hidden; color: #a7a7a7; font-size: 12px; }
.p-commit strong { color: #646fb0; font-family: verdana; font-weight: 700; margin-right: 5px; }

/* 店铺 */
.p-shop { line-height: 18px; margin-bottom: 9px; overflow: hidden; color: #999; font-size: 12px; }

/* 图标 */
.p-icons { height: 19px; overflow: hidden; margin-bottom: 10px; display: flex; gap: 5px;}
.goods-icons { border: 1px solid #e4393c; color: #e4393c; padding: 0 3px; height: 16px; line-height: 16px; font-size: 12px; font-style: normal; border-radius: 2px; }
.icon-new { border-color: #41b035; color: #41b035; }

/* 悬浮按钮区 */
.p-operate {
  display: none; /* 默认隐藏 */
  width: 100%;
  margin-top: 10px;
  justify-content: space-between;
}
.gl-item:hover .p-operate { display: flex; }

.p-o-btn {
  flex: 1;
  height: 28px;
  line-height: 26px;
  border: 1px solid #ddd;
  text-align: center;
  color: #999;
  text-decoration: none;
  font-size: 12px;
  margin: 0 2px;
  background: #fff;
}
.p-o-btn i { font-style: normal; margin-right: 3px; }
.p-o-btn:hover { border-color: #e4393c; color: #e4393c; }
.add-cart { border-color: #e4393c; color: #e4393c; }
.add-cart:hover { background: #e4393c; color: #fff; }

/* 分页 */
.bottom-page { margin-top: 20px; display: flex; justify-content: center; }
</style>
