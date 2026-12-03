import { ArrowDown, ScanLine } from 'lucide-react'

export default function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line" /> COMPUTER VISION / 01</div>
        <h1>See beyond<br /><span>the blur.</span></h1>
        <p>Intelligent number plate recognition, built for the unpredictable conditions of Indian roads.</p>
        <a className="hero-scroll" href="#analyze"><ArrowDown size={14} /> START ANALYSIS</a>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="art-glow" />
        <div className="art-grid" />
        <div className="art-corner corner-tl" /><div className="art-corner corner-tr" />
        <div className="art-corner corner-bl" /><div className="art-corner corner-br" />
        <div className="art-coordinate">LAT 19.0760° N<br />LNG 72.8777° E</div>
        <div className="art-plate">
          <span className="art-plate-mark"><ScanLine size={15} /></span>
          <span className="art-plate-text">TN 40&nbsp; AA 2819</span>
          <span className="art-plate-light" />
        </div>
        <div className="art-target target-left" /><div className="art-target target-right" />
        <span className="art-caption">SIGNAL / 0042</span>
      </div>
    </section>
  )
}
