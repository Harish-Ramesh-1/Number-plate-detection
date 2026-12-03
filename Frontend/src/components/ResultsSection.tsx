import { motion } from 'framer-motion'
import { CircleCheck, Clock3, Image as ImageIcon, ScanSearch } from 'lucide-react'
import type { AnalysisResponse } from '../types/anpr.types'
import { resolveImageUrl } from '../utils/imageUrl'
import PlateResultCard from './PlateResultCard'

interface Props {
  result: AnalysisResponse
  previewUrl: string
  onReset: () => void
}

export default function ResultsSection({ result, previewUrl, onReset }: Props) {
  const originalImage = resolveImageUrl(result.original_image_url) || previewUrl
  const enhancedImage = resolveImageUrl(result.enhanced_image_url)

  return (
    <motion.section className="results-section" aria-live="polite" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="section-heading results-heading">
        <div><div className="eyebrow"><span className="eyebrow-line" /> ANALYSIS OUTPUT</div><h2>{result.results.length ? 'Signal acquired.' : 'No plate detected.'}</h2></div>
        <div className="result-summary"><span><CircleCheck size={14} /> COMPLETE</span><span><Clock3 size={14} /> {result.processing_time_ms} MS</span></div>
      </div>
      {enhancedImage && (
        <div className="pre-ocr-panel">
          <div className="pre-ocr-heading">
            <span><ImageIcon size={14} /> IMAGE SENT TO OCR</span>
            <span>{result.enhancement?.applied ? 'ENHANCED BEFORE OCR' : 'ORIGINAL · NO ENHANCEMENT'}</span>
          </div>
          <img src={enhancedImage} alt="Processed vehicle image passed to plate recognition" loading="lazy" />
          {result.enhancement?.applied && <p>Enhancement: {result.enhancement.method.replaceAll('_', ' ')}</p>}
        </div>
      )}
      {result.results.length ? (
        <>
          <div className="results-note"><span className="status-dot" /> {result.results.length} {result.results.length === 1 ? 'plate' : 'plates'} identified <span className="request-id">REQUEST / {result.request_id}</span></div>
          <div className="result-list">{result.results.map((plate) => <PlateResultCard key={plate.plate_id} result={plate} originalImage={originalImage} />)}</div>
        </>
      ) : (
        <div className="empty-result">
          <span className="empty-icon"><ScanSearch size={23} /></span>
          <h3>No number plate found in this image</h3>
          <p>Try a clearer image with the vehicle and its plate in view. You can also adjust the image enhancement settings and run it again.</p>
        </div>
      )}
      <button type="button" className="button button-quiet reset-button" onClick={onReset}>Analyze another image <span>↗</span></button>
    </motion.section>
  )
}
