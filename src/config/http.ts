import axios from 'axios'

const httpService = axios.create({
  baseURL: 'http://localhost:8083/api',
  timeout: 5000,
})
httpService.interceptors.request.use(
  config =>{
    const token = localStorage.getItem('token')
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
  return url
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
