import Axios from 'axios'

import { env } from '@/config/env.ts'

export const api = Axios.create({ baseURL: env.API_URL })

api.interceptors.request.use((config) => {
  config.headers.Accept = 'application/json'
  config.withCredentials = true
  return config
})

// Errors pass through as AxiosError: each mutation names its own failure, and the 401 redirect comes with auth.
api.interceptors.response.use((response) => response.data)
