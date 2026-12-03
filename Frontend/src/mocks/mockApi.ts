import type { AnalysisRequest, AnalysisResponse, HealthResponse, ModelInfo } from '../types/anpr.types'
import { createMockResponse, demoModelInfo } from './mockData'

const delay = (duration: number) => new Promise((resolve) => window.setTimeout(resolve, duration))

export const mockAnalyze = async ({ file }: AnalysisRequest): Promise<AnalysisResponse> => {
  await delay(1450)
  const name = file.name.toLowerCase()

  if (name.includes('error')) {
    throw new Error('Demo API error: rename the file to try a successful mock analysis.')
  }
  if (name.includes('no-plate') || name.includes('no_plate')) {
    return createMockResponse('empty')
  }
  if (name.includes('multi')) {
    return createMockResponse('multiple')
  }
  return createMockResponse('single')
}

export const mockHealth = async (): Promise<HealthResponse> => ({
  status: 'healthy',
  version: 'demo',
  models: { detector: 'demo', ocr: 'demo' },
})

export const mockModelInfo = async (): Promise<ModelInfo> => demoModelInfo
