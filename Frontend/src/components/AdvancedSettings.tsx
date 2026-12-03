import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import type { AnalysisSettings } from '../hooks/useAnalysis'

interface Props {
  settings: AnalysisSettings
  onChange: (settings: AnalysisSettings) => void
  disabled: boolean
}

const controls: { key: keyof AnalysisSettings; title: string; description: string }[] = [
  { key: 'enhance', title: 'Image enhancement', description: 'Improve plate clarity before recognition' },
  { key: 'denoise', title: 'Denoising', description: 'Reduce image noise' },
  { key: 'contrast', title: 'Contrast', description: 'Increase local contrast' },
  { key: 'sharpen', title: 'Sharpening', description: 'Emphasize plate details' },
]

export default function AdvancedSettings({ settings, onChange, disabled }: Props) {
  return (
    <details className="settings-panel">
      <summary><SlidersHorizontal size={15} /><span>Advanced settings</span><span className="settings-summary-note">Optional</span><ChevronDown className="settings-chevron" size={15} /></summary>
      <p className="settings-note">These options are sent to the analysis service. No image processing is done in your browser.</p>
      <div className="settings-options">
        {controls.map(({ key, title, description }) => (
          <label className="setting-row" key={key}>
            <span className="setting-copy"><strong>{title}</strong><small>{description}</small></span>
            <input
              type="checkbox"
              checked={settings[key]}
              disabled={disabled}
              onChange={(event) => onChange({ ...settings, [key]: event.target.checked })}
            />
            <span className="switch" aria-hidden="true" />
          </label>
        ))}
      </div>
    </details>
  )
}
