import axios, { type AxiosResponse } from 'axios'
import type { AnalysisRequest, AnalysisResponse, HealthResponse, ModelInfo } from '../types/anpr.types'
import { api } from './api'
import { mockAnalyze, mockHealth, mockModelInfo } from '../mocks/mockApi'

const useMockApi = import.meta.env.VITE_USE_MOCK_API === 'true'

const apiRequest = async <T>(operation: () => Promise<AxiosResponse<T>>): Promise<T> => {
  try {
    const { data } = await operation()
    return data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const response = error.response?.data
      if (
        response &&
        typeof response === 'object' &&
        'detail' in response &&
        typeof response.detail === 'string'
      ) {
        throw new Error(response.detail)
      }
    }
    throw error
  }
}

export const analyzeImage = async (request: AnalysisRequest): Promise<AnalysisResponse> => {
  if (useMockApi) return mockAnalyze(request)

  const form = new FormData()
  form.append('file', request.file)
  form.append('enhance', String(request.enhance))
  form.append('denoise', String(request.denoise))
  form.append('contrast', String(request.contrast))
  form.append('sharpen', String(request.sharpen))
  return apiRequest(() => api.post<AnalysisResponse>('/api/analyze', form))
}

export const getHealth = async (): Promise<HealthResponse> => {
  if (useMockApi) return mockHealth()
  return apiRequest(() => api.get<HealthResponse>('/api/health'))
}

export const getModelInfo = async (): Promise<ModelInfo> => {
  if (useMockApi) return mockModelInfo()
  return apiRequest(() => api.get<ModelInfo>('/api/model-info'))
}

export const isMockMode = useMockApi
