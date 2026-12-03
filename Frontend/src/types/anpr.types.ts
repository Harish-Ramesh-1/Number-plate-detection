export interface AnalysisRequest {
  file: File
  enhance: boolean
  denoise: boolean
  contrast: boolean
  sharpen: boolean
}

export interface RecognitionResult {
  plate_id: string
  plate_text: string
  ocr_confidence: number
  detection_confidence: number
  valid_format: boolean
  bbox: [number, number, number, number]
  cropped_plate_url?: string | null
  enhanced_plate_url?: string | null
  detection_overlay_url?: string | null
}

export interface AnalysisResponse {
  success: boolean
  request_id: string
  processing_time_ms: number
  original_image_url?: string
  enhanced_image_url?: string | null
  enhancement?: {
    applied: boolean
    method: string
  }
  results: RecognitionResult[]
  message?: string
}

export interface HealthResponse {
  status: string
  version?: string
  models?: {
    detector?: string
    ocr?: string
  }
  model_error?: string | null
}

export interface ModelInfo {
  detector: {
    name: string
    status: string
  }
  ocr: {
    name: string
    architecture: string
    status: string
    classes?: number
  }
  supported_characters?: string
}

export interface APIError {
  message: string
  status?: number
}
