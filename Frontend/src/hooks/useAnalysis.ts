import { useEffect, useState } from 'react'
import { analyzeImage } from '../services/anpr.service'
import type { AnalysisResponse, APIError } from '../types/anpr.types'

export interface AnalysisSettings {
  enhance: boolean
  denoise: boolean
  contrast: boolean
  sharpen: boolean
}

const defaultSettings: AnalysisSettings = {
  enhance: true,
  denoise: false,
  contrast: false,
  sharpen: false,
}

export const useAnalysis = () => {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>()
  const [result, setResult] = useState<AnalysisResponse>()
  const [error, setError] = useState<APIError>()
  const [isProcessing, setIsProcessing] = useState(false)
  const [settings, setSettings] = useState(defaultSettings)

  useEffect(() => {
    if (previewUrl?.startsWith('blob:')) return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const chooseFile = (nextFile: File) => {
    setError(undefined)
    setResult(undefined)
    setPreviewUrl(URL.createObjectURL(nextFile))
    setFile(nextFile)
  }

  const clear = () => {
    setFile(null)
    setPreviewUrl(undefined)
    setResult(undefined)
    setError(undefined)
  }

  const runAnalysis = async () => {
    if (!file || isProcessing) return
    setIsProcessing(true)
    setError(undefined)
    setResult(undefined)
    try {
      const response = await analyzeImage({ file, ...settings })
      if (!response.success) throw new Error(response.message || 'The analysis could not be completed.')
      setResult(response)
    } catch (reason) {
      setError({
        message: reason instanceof Error ? reason.message : 'An unexpected error occurred.',
      })
    } finally {
      setIsProcessing(false)
    }
  }

  return {
    file,
    previewUrl,
    result,
    error,
    isProcessing,
    settings,
    setSettings,
    chooseFile,
    clear,
    runAnalysis,
  }
}
