import axios from 'axios'
import type { AxiosInstance, AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'

/** Standard API response format */
interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

/** API Error class that preserves full response data */
export class ApiError extends Error {
  code: number
  data?: any

  constructor(message: string, code: number, data?: any) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.data = data
  }
}

// Override the return type because our interceptor returns the data directly
declare module 'axios' {
  interface AxiosInstance {
    get<T = any>(url: string, config?: any): Promise<T>
    post<T = any>(url: string, data?: any, config?: any): Promise<T>
    put<T = any>(url: string, data?: any, config?: any): Promise<T>
    delete<T = any>(url: string, config?: any): Promise<T>
  }
}

const baseURL = import.meta.env.VITE_API_BASE_URL
if (!baseURL) {
  throw new Error('Environment variable VITE_API_BASE_URL is not defined')
}

const service: AxiosInstance = axios.create({
  baseURL,
  timeout: 120000
})

service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: AxiosError) => {
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const res = response.data
    const { code, message, data } = res
    if (code === 0 || code === 200) {
      return data
    } else {
      ElMessage.error(message || '请求失败')
      return Promise.reject(new ApiError(message || '请求失败', code, data))
    }
  },
  (error: AxiosError) => {
    let message = error.message
    
    // Handle timeout specifically
    if (error.code === 'ECONNABORTED' && error.message.includes('timeout')) {
      message = '请求超时，请检查网络连接后重试'
    } else if (error.response) {
      // Handle 401 unauthorized
      if (error.response.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/login'
        return Promise.reject(error)
      }
      
      const data = error.response.data as { message?: string }
      message = data.message || `HTTP ${error.response.status}: ${message}`
    } else if (!window.navigator.onLine) {
      message = '网络连接已断开，请检查网络'
    }
    
    ElMessage.error(message)
    return Promise.reject(error)
  }
)

export default service
