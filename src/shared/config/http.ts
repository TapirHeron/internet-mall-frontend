import axios from 'axios'
import app from '@/constants/app'
import router from '@/router/router'
import { ElMessage } from 'element-plus'
import { getCache } from '@/shared/utils/cache'
import { CacheToken } from '@/constants/cacheKey'

declare module 'axios' {
  interface AxiosInstance {
    adornUrl(url: string): string
    adornParams(params: Record<string, any>): Record<string, any>
    adornData(data: any, isDelete?: boolean): any
  }
}

const httpService = axios.create({
  baseURL: app.api,
  timeout: 5000,
})

httpService.interceptors.request.use(
  config => {
    const token = getCache(CacheToken)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

httpService.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    // 统一处理网络错误或服务器返回的非2xx状态码
    if (error.response) {
      switch (error.response.status) {
        case 401:
          localStorage.removeItem('token')
          router.push('/user/login').then(r => null)
          // 处理未授权，可跳转登录页
          break
        case 403:
          // 处理禁止访问
          break
        case 404:
          // 处理资源未找到
          break
        case 500:
          // 处理服务器内部错误
          break
        default:
          ElMessage.error(error.response.data?.msg)
          console.error('请求错误:', error)
      }
    } else {
      // 处理网络错误等
      console.error('网络错误或请求超时')
    }
    return Promise.reject(error)
  }
)

// 辅助方法：处理URL
httpService.adornUrl = (url: string) => {
  if (url.endsWith('/')) {
    url = url.slice(0, -1)
  }
  // 如果URL已经包含api/前缀，则不再添加
  if (url.startsWith('/api/') || url.startsWith('api/')) {
    return url.startsWith('/') ? url : `/${url}`
  }
  // 确保URL以/开头，然后添加api/前缀
  const normalizedUrl = url.startsWith('/') ? url : `/${url}`
  return `/api${normalizedUrl}`
}

// 辅助方法：处理参数
httpService.adornParams = (params: Record<string, any>) => {
  return params
}

// 辅助方法：处理数据
httpService.adornData = (data: any, isDelete: boolean = false) => {
  return data
}

export default httpService

