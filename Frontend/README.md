# Blur-Robust ANPR

Responsive React + TypeScript frontend for analyzing Indian vehicle registration plates.

## Run locally

```sh
npm install
npm run dev
```

The frontend connects to the FastAPI backend by default. Set `VITE_USE_MOCK_API=true` to use the demonstration API. Demo responses are illustrative and are not predictions from the computer-vision models. In mock mode, use image filenames containing `multi` to show two demo plates, `no-plate` to show an empty result, or `error` to exercise API error handling.

## API configuration

Copy `.env.example` to `.env.local` and set:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_USE_MOCK_API=false
```

The frontend uses `GET /api/health`, `POST /api/analyze` (multipart fields `file`, `enhance`, `denoise`, `contrast`, and `sharpen`), and `GET /api/model-info`. Backend-relative result image URLs are resolved against `VITE_API_BASE_URL`.

Run the backend from `Backend` with its virtual environment activated:

```powershell
.\.venv\Scripts\Activate.ps1
uvicorn main:app --reload
```

The API analysis response is adapted from the YOLO + EasyOCR pipeline. Enhancement controls are passed to the backend; the frontend displays the live API/model connection state in the navbar.

## Checks

```sh
npm run build
npm run lint
```
