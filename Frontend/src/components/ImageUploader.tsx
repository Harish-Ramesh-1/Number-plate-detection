import { useDropzone, type FileRejection } from 'react-dropzone'
import { AlertCircle, ArrowUpFromLine, FileImage, RotateCcw, Trash2 } from 'lucide-react'
import { formatFileSize } from '../utils/formatters'

interface Props {
  file: File | null
  previewUrl?: string
  disabled: boolean
  error?: string
  onFile: (file: File) => void
  onClear: () => void
  onError: (message: string) => void
}

const acceptedTypes = { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/webp': ['.webp'] }

export default function ImageUploader({ file, previewUrl, disabled, error, onFile, onClear, onError }: Props) {
  const onDrop = (accepted: File[], rejected: FileRejection[]) => {
    if (accepted[0]) onFile(accepted[0])
    else if (rejected.length) {
      const tooLarge = rejected[0].errors.some((item) => item.code === 'file-too-large')
      onError(tooLarge ? 'File exceeds the 10 MB limit.' : 'Choose a JPG, PNG or WEBP image.')
    }
  }
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: acceptedTypes,
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    disabled,
    noClick: true,
    noKeyboard: true,
  })

  return (
    <div className={`upload-shell ${isDragActive ? 'is-dragging' : ''} ${file ? 'has-file' : ''}`} {...getRootProps()}>
      <input {...getInputProps()} aria-label="Select vehicle image" />
      {file && previewUrl ? (
        <div className="preview-layout">
          <div className="preview-image-wrap">
            <img className="preview-image" src={previewUrl} alt={`Preview of ${file.name}`} />
            <span className="preview-overlay"><span className="status-dot" /> IMAGE LOADED</span>
          </div>
          <div className="preview-info">
            <div className="preview-file-icon"><FileImage size={20} /></div>
            <div className="preview-file-name" title={file.name}>{file.name}</div>
            <div className="preview-file-meta">{formatFileSize(file.size)} <span>·</span> Ready to analyze</div>
            <div className="preview-actions">
              <button type="button" className="button button-quiet" onClick={open} disabled={disabled}><RotateCcw size={14} /> Replace</button>
              <button type="button" className="button button-quiet button-danger" onClick={onClear} disabled={disabled}><Trash2 size={14} /> Remove</button>
            </div>
          </div>
        </div>
      ) : (
        <button type="button" className="dropzone-content" onClick={open} disabled={disabled}>
          <span className="upload-icon"><ArrowUpFromLine size={19} /></span>
          <strong>{isDragActive ? 'Drop your image here' : 'Drop a vehicle image here'}</strong>
          <span className="upload-subtext">or <span className="browse-link">browse files</span> from your device</span>
          <span className="upload-formats">JPG · JPEG · PNG · WEBP <i /> MAX 10 MB</span>
        </button>
      )}
      {error && <p className="upload-error"><AlertCircle size={14} />{error}</p>}
    </div>
  )
}
