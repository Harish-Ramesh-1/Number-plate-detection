import { lazy, Suspense, useState } from 'react'
import { AlertTriangle, ArrowRight, LockKeyhole, Zap } from 'lucide-react'
import AdvancedSettings from '../components/AdvancedSettings'
import Footer from '../components/Footer'
import Hero from '../components/Hero'
import ImageUploader from '../components/ImageUploader'
import ProcessingStatus from '../components/ProcessingStatus'
import { useAnalysis } from '../hooks/useAnalysis'
import { isMockMode } from '../services/anpr.service'

const ResultsSection = lazy(() => import('../components/ResultsSection'))

export default function HomePage() {
  const analysis = useAnalysis()
  const [uploadError, setUploadError] = useState<string>()

  const chooseFile = (file: File) => {
    setUploadError(undefined)
    analysis.chooseFile(file)
  }

  const reset = () => {
    setUploadError(undefined)
    analysis.clear()
  }

  return (
    <>
      <main className="page-container">
        <Hero />
        <section id="analyze" className="analyze-section">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> IMAGE ANALYSIS</div><h2>Start with an image.</h2></div>
            <div className="secure-label"><LockKeyhole size={13} /> PROCESSED SECURELY</div>
          </div>
          <div className="analyze-layout">
            <div className="upload-column">
              <ImageUploader
                file={analysis.file}
                previewUrl={analysis.previewUrl}
                disabled={analysis.isProcessing}
                error={uploadError}
                onFile={chooseFile}
                onClear={reset}
                onError={setUploadError}
              />
              <AdvancedSettings settings={analysis.settings} onChange={analysis.setSettings} disabled={analysis.isProcessing} />
              {analysis.error && <div className="api-error" role="alert"><AlertTriangle size={16} /><span>{analysis.error.message}</span></div>}
              <button type="button" className="button button-primary analyze-button" onClick={analysis.runAnalysis} disabled={!analysis.file || analysis.isProcessing}>
                <span>{analysis.isProcessing ? <Zap size={16} className="icon-pulse" /> : <Zap size={16} />}</span>
                {analysis.isProcessing ? 'Analyzing image' : 'Analyze image'}
                {!analysis.isProcessing && <ArrowRight size={16} className="button-arrow" />}
              </button>
              <div className="privacy-note"><LockKeyhole size={12} /> Images are used only for this analysis and are not stored by the frontend.</div>
            </div>
            <aside className="side-note">
              <span className="side-note-index">01 — INPUT</span>
              <h3>One image.<br />A clearer signal.</h3>
              <p>Upload a vehicle image to detect Indian registration plates, even when motion blur or difficult lighting gets in the way.</p>
              <div className="side-note-divider" />
              <span className="side-note-foot"><span className="status-dot" /> {isMockMode ? 'DEMO MODE ACTIVE' : 'LIVE API CONNECTION'}</span>
            </aside>
          </div>
          {analysis.isProcessing && <ProcessingStatus />}
          {analysis.result && analysis.previewUrl && (
            <Suspense fallback={<div className="page-loading">Preparing results…</div>}>
              <ResultsSection result={analysis.result} previewUrl={analysis.previewUrl} onReset={reset} />
            </Suspense>
          )}
        </section>
        {isMockMode && <div className="demo-notice"><span>DEMO</span> Mock recognition is illustrative only and is not a real model prediction.</div>}
      </main>
      <Footer />
    </>
  )
}
