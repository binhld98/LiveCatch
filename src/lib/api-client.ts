import Axios from 'axios'

import { env } from '@/config/env.ts'

import { i18n } from './i18n.ts'

export const api = Axios.create({ baseURL: env.API_URL })

api.interceptors.request.use((config) => {
  config.headers.Accept = 'application/json'
  config.headers['Accept-Language'] = i18n.language
  config.withCredentials = true
  return config
})

api.interceptors.response.use((response) => response.data)
