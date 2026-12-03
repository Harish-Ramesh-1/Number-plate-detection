import { useState } from 'react'
import { Check, Copy, Download, ShieldCheck } from 'lucide-react'
import type { RecognitionResult } from '../types/anpr.types'
import { formatConfidence } from '../utils/formatters'
import { resolveImageUrl } from '../utils/imageUrl'

interface Props {
  result: RecognitionResult
  originalImage: string
}

export default function PlateResultCard({ result, originalImage }: Props) {
  const [copied, setCopied] = useState(false)
  const cropUrl = resolveImageUrl(result.cropped_plate_url)
  const enhancedUrl = resolveImageUrl(result.enhanced_plate_url)
  const overlayUrl = resolveImageUrl(result.detection_overlay_url)
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })
  const [x1, y1, x2, y2] = result.bbox
  const boxStyle = imageSize.width && imageSize.height ? {
    left: `${(x1 / imageSize.width) * 100}%`,
    top: `${(y1 / imageSize.height) * 100}%`,
    width: `${((x2 - x1) / imageSize.width) * 100}%`,
    height: `${((y2 - y1) / imageSize.height) * 100}%`,
  } : undefined

  const copyPlate = async () => {
    await navigator.clipboard.writeText(result.plate_text)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <article className="result-card">
      <div className="result-card-heading">
        <div><span className="result-index">PLATE / {result.plate_id}</span><span className="result-card-subtitle">Recognition result</span></div>
        <span className={`validation-chip ${result.valid_format ? 'valid' : 'invalid'}`}><ShieldCheck size={13} />{result.valid_format ? 'FORMAT VALID' : 'CHECK FORMAT'}</span>
      </div>
      <div className="recognized-block">
        <div className="recognized-label">REGISTRATION NUMBER</div>
        <div className="recognized-number">{result.plate_text}</div>
        <div className="result-actions">
          <button type="button" className="button button-outline" onClick={copyPlate}><span>{copied ? <Check size={14} /> : <Copy size={14} />}</span>{copied ? 'Copied' : 'Copy number'}</button>
          {cropUrl && <a className="button button-outline" href={cropUrl} download={`${result.plate_text}-plate`}><span><Download size={14} /></span>Download crop</a>}
        </div>
      </div>
      <div className="result-metrics">
        <div><span>OCR CONFIDENCE</span><strong>{formatConfidence(result.ocr_confidence)}</strong></div>
        <div><span>DETECTION CONFIDENCE</span><strong>{formatConfidence(result.detection_confidence)}</strong></div>
      </div>
      <div className="result-images">
        <div className="result-image-panel">
          <div className="panel-caption"><span>01 / SOURCE FRAME</span><span>ORIGINAL</span></div>
          <div className="source-frame">
            <img src={overlayUrl || originalImage} alt="Original vehicle submitted for analysis" onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget
              setImageSize({ width: naturalWidth, height: naturalHeight })
            }} />
            {!overlayUrl && boxStyle && <span className="detection-box" style={boxStyle} />}
          </div>
        </div>
        <div className="result-image-panel">
          <div className="panel-caption"><span>02 / PLATE DETAIL</span><span>CROPPED</span></div>
          <div className="crop-frame">
            {cropUrl ? <img src={cropUrl} alt={`Cropped plate ${result.plate_text}`} loading="lazy" /> : <div className="image-unavailable">Crop image not provided by API</div>}
          </div>
        </div>
      </div>
      {(cropUrl || enhancedUrl) && (
        <div className="comparison-block">
          <div className="comparison-title">IMAGE COMPARISON <span>ORIGINAL PLATE / ENHANCED PLATE</span></div>
          <div className="comparison-grid">
            <div className="comparison-item"><span>ORIGINAL CROP</span>{cropUrl ? <img src={cropUrl} alt="Original cropped plate" loading="lazy" /> : <div className="image-unavailable">Not available</div>}</div>
            <div className="comparison-item"><span>ENHANCED</span>{enhancedUrl ? <img src={enhancedUrl} alt="Enhanced plate image" loading="lazy" /> : <div className="image-unavailable">Enhancement not provided</div>}</div>
          </div>
        </div>
      )}
    </article>
  )
}
