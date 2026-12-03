import { Activity, Check, ScanLine } from 'lucide-react'

const stages = [
  'Image received',
  'License plate detection',
  'Plate extraction',
  'Image enhancement',
  'OCR recognition',
  'Result generation',
]

export default function ProcessingStatus() {
  return (
    <div className="processing-card" role="status" aria-live="polite">
      <div className="processing-topline"><span><Activity size={14} /> ANALYSIS IN PROGRESS</span><span className="processing-pulse" /></div>
      <div className="processing-main">
        <div className="processing-visual"><ScanLine size={26} /><span className="scan-beam" /></div>
        <div><h3>Reading the signal</h3><p>Processing your image through the recognition pipeline.</p></div>
      </div>
      <div className="processing-stages">
        {stages.map((stage, index) => (
          <div className={`processing-stage ${index === 0 ? 'stage-complete' : ''} ${index === 1 ? 'stage-current' : ''}`} key={stage}>
            <span className="stage-marker">{index === 0 ? <Check size={11} /> : index + 1}</span>{stage}
          </div>
        ))}
      </div>
      <p className="processing-footnote">Pipeline stages shown for reference · progress is not reported by the service</p>
    </div>
  )
}
