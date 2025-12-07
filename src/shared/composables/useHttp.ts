import httpService from '../config/http'
import type { AxiosRequestConfig } from 'axios'

/**
 * HTTP请求组合式函数
 */
export function useHttp() {
  const request = <T = any>(config: AxiosRequestConfig): Promise<T> => {
    return httpService(config) as Promise<T>
  }

  const adornUrl = (url: string): string => {
    return httpService.adornUrl(url)
  }

  const adornParams = (params: Record<string, any>) => {
    return httpService.adornParams(params)
  }

  const adornData = (data: any, isDelete: boolean = false) => {
    return httpService.adornData({ ...data, "isDelete": isDelete })
  }

  return {
    request,
    adornUrl,
    adornParams,
    adornData
  }
}

