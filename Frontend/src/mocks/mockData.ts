import type { AnalysisResponse } from '../types/anpr.types'

const demoPlateSvg = (text: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="180" viewBox="0 0 640 180"><rect x="4" y="4" width="632" height="172" rx="18" fill="#e8edf0" stroke="#aab4c0" stroke-width="8"/><rect x="26" y="26" width="30" height="128" rx="5" fill="#28d7e5"/><text x="332" y="111" text-anchor="middle" font-family="monospace" font-size="68" font-weight="700" letter-spacing="5" fill="#171b22">${text}</text></svg>`)}` 

export const createMockResponse = (scenario: 'single' | 'multiple' | 'empty'): AnalysisResponse => {
  const entries = [
    { plate_id: 'demo-plate-01', plate_text: 'MH12AB1234', ocr_confidence: 0.964, detection_confidence: 0.982, valid_format: true },
    { plate_id: 'demo-plate-02', plate_text: 'KA03MN5678', ocr_confidence: 0.931, detection_confidence: 0.956, valid_format: true },
  ]

  return {
    success: true,
    request_id: `DEMO-${Date.now().toString().slice(-6)}`,
    processing_time_ms: 1240,
    results: scenario === 'empty'
      ? []
      : entries.slice(0, scenario === 'multiple' ? 2 : 1).map((entry, index) => ({
          ...entry,
          bbox: [42 + index * 30, 58 + index * 20, 286 + index * 30, 112 + index * 20],
          cropped_plate_url: demoPlateSvg(entry.plate_text),
          enhanced_plate_url: demoPlateSvg(entry.plate_text),
        })),
  }
}

export const demoModelInfo = {
  detector: { name: 'YOLO', status: 'Demo mode' },
  ocr: { name: 'EasyOCR + PaddleOCR', architecture: 'Two-engine recognition ensemble', status: 'Demo mode', classes: 36 },
  supported_characters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
}
