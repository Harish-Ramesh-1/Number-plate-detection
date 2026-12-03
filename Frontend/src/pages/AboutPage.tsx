import { useEffect, useState } from 'react'
import { ArrowDown, ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import { getModelInfo } from '../services/anpr.service'
import type { ModelInfo } from '../types/anpr.types'

const stages = ['Input image', 'Plate detection', 'Plate cropping', 'Image enhancement', 'EasyOCR + PaddleOCR', 'Registration output']

export default function AboutPage() {
  const [modelInfo, setModelInfo] = useState<ModelInfo>()
  const [modelInfoError, setModelInfoError] = useState<string>()

  useEffect(() => {
    let active = true
    void getModelInfo().then((info) => {
      if (active) setModelInfo(info)
    }).catch((error: unknown) => {
      if (active) {
        setModelInfoError(error instanceof Error ? error.message : 'Model information is unavailable.')
      }
    })

    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <main className="page-container about-page">
        <div className="eyebrow"><span className="eyebrow-line" /> THE SYSTEM / 02</div>
        <section className="about-hero">
          <div><h1>Built to read<br /><span>through noise.</span></h1><p>Automatic Number Plate Recognition (ANPR) locates vehicle registration plates in an image, then reads the characters they contain.</p></div>
          <div className="about-stamp"><ScanLine size={30} /><span>MODEL<br />OVERVIEW</span><small>BLUR-ROBUST / IN</small></div>
        </section>
        <section className="pipeline-section">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PROCESSING PIPELINE</div><h2>From frame to text.</h2></div></div>
          <div className="pipeline">
            {stages.map((stage, index) => <div className="pipeline-step" key={stage}><span className="pipeline-index">0{index + 1}</span><span className="pipeline-icon">{index === 0 || index === 5 ? <ScanLine size={18} /> : <span className="pipeline-node" />}</span><strong>{stage}</strong>{index < stages.length - 1 && <ArrowDown className="pipeline-arrow" size={15} />}</div>)}
          </div>
        </section>
        <section className="model-details">
          <article><span className="detail-index">01 / DETECT</span><h3>{modelInfo?.detector.name || 'Plate detection'}</h3><p>A YOLO-based detector identifies plate regions in the full vehicle image and returns their location and detection confidence.</p><span className="model-state">{modelInfo?.detector.status || 'Loading model status…'}</span></article>
          <article><span className="detail-index">02 / PREPARE</span><h3>Enhance for clarity</h3><p>The plate is cropped and may be denoised, contrast-adjusted, sharpened or enhanced before recognition, depending on enabled backend options.</p></article>
          <article><span className="detail-index">03 / RECOGNIZE</span><h3>{modelInfo?.ocr.name || 'OCR recognition'}</h3><p>EasyOCR and PaddleOCR independently recognize the enhanced plate crop. Their candidates are ranked by OCR confidence and plate-length plausibility, then checked against an Indian registration format.</p><span className="model-state">{modelInfo?.ocr.status || 'Loading model status…'}</span></article>
          <article><span className="detail-index">04 / EVALUATE</span><h3>Blur robustness</h3><p>Robustness is assessed by observing detection and OCR performance under blur and other challenging image conditions. This page does not claim a specific benchmark score.</p></article>
        </section>
        {modelInfoError && <p className="model-info-error" role="status">Model information unavailable: {modelInfoError}</p>}
        <Link className="button button-primary about-cta" to="/">Analyze an image <span><ScanLine size={15} /></span></Link>
      </main>
      <Footer />
    </>
  )
}
