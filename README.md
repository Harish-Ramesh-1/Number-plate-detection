# Blur-Robust ANPR

Blur-Robust ANPR is a web application for detecting Indian vehicle registration plates in uploaded images and recognizing their text. It combines a React frontend with a FastAPI computer-vision backend.

## What it does

- Accepts JPG, JPEG, PNG, and WEBP images up to 10 MB.
- Checks image sharpness, brightness, and contrast, then optionally enhances the image.
- Detects number plates with a YOLO model.
- Reads plate characters with an EasyOCR and PaddleOCR ensemble.
- Normalizes recognized text and checks it against a common Indian registration-number pattern.
- Shows the recognized text, confidence scores, detection boxes, and processed images.

Recognition is probabilistic: image quality, plate condition, and lighting can affect the result. A format match is a pattern check, not official verification of a vehicle registration.

## Processing pipeline

1. The frontend uploads the image and enhancement settings to the backend.
2. The backend validates the file type and size, decodes the image, and measures blur, brightness, and contrast.
3. If enabled or needed, the backend applies denoising, contrast enhancement, and/or sharpening.
4. YOLO detects plate regions in the processed image.
5. Each detected plate is cropped and passed through EasyOCR and PaddleOCR. The pipeline selects a candidate recognition result and validates its normalized format.
6. The API returns the recognition results, confidence values, enhancement details, and image previews to the frontend.

## Project layout

```text
Backend/
  app/                 Pipeline, detection, OCR, and image utilities
  models/
    detection/
      best.pt          YOLO plate-detection weights
  requirements.txt     Python dependencies
  main.py              FastAPI application
Frontend/
  src/                 React + TypeScript application
  .env.example         Frontend API configuration example
  package.json         Frontend scripts and dependencies
notebooks/             Recommended location for the model-training Colab notebook
```

The model-training notebook is not included yet. Add the Colab-exported `.ipynb` file under `notebooks/` (for example, `notebooks/anpr_model_training.ipynb`) and link it here when it is ready.

## Requirements

- Python 3.12 (used for the current backend environment)
- Node.js and npm
- Git
- The YOLO weights file at `Backend/models/detection/best.pt`

The OCR engines may download their own model data the first time they initialize. The backend uses CPU inference for OCR; YOLO uses CUDA when available and otherwise runs on CPU.

## Download and setup

Replace `OWNER` and `REPOSITORY` with the repository's GitHub owner and name, then open a terminal in the cloned directory:

```powershell
git clone https://github.com/OWNER/REPOSITORY.git
Set-Location REPOSITORY
```

### Backend

Create and activate a virtual environment, install dependencies, and start the API:

```powershell
Set-Location Backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn main:app --reload
```

The API is available at `http://localhost:8000`. Interactive API documentation is at `http://localhost:8000/docs`.

If PowerShell prevents environment activation, either allow local scripts for your user according to your organization's policy, or run the backend with the virtual-environment interpreter directly:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

### Model weights

The backend loads the detector from `Backend/models/detection/best.pt`. Keep the file at that exact path. If it is missing, train/export the detector using the project’s Colab notebook and copy its `best.pt` output into that directory. The repository does not currently specify a separate hosted weights download URL.

### Frontend

In a second terminal at the repository root:

```powershell
Set-Location Frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Keep the backend running in the first terminal.

The frontend reads these values from `Frontend/.env.local`:

```dotenv
VITE_API_BASE_URL=http://localhost:8000
VITE_USE_MOCK_API=false
```

Set `VITE_USE_MOCK_API=true` to try the frontend with illustrative mock responses when the backend or model weights are unavailable. Mock mode does not run the computer-vision models.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Reports whether the backend models loaded |
| `GET` | `/api/model-info` | Returns detector and OCR engine information |
| `POST` | `/api/analyze` | Analyzes an image and accepts optional `enhance`, `denoise`, `contrast`, and `sharpen` form fields |
| `POST` | `/anpr/image` | Runs image analysis with the default enhancement settings |

For `/api/analyze`, send the image as a multipart form field named `file`. API errors include unsupported file type, empty upload, oversized upload, and unavailable model weights.

## Development checks

Run these from their respective directories:

```powershell
# Backend syntax check
Set-Location Backend
python -m compileall app main.py

# Frontend checks
Set-Location ..\Frontend
npm run build
npm run lint
```

## Model training notebook

Keep the Colab notebook in `notebooks/` so training, evaluation, and export steps are versioned alongside the application. Document the dataset source and expected output in the notebook. The detector artifact needed by the backend is `best.pt`; after training, copy it to `Backend/models/detection/best.pt`.
