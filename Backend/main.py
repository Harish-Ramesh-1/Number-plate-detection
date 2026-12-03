from contextlib import asynccontextmanager
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.anpr_pipeline import ANPRPipeline
from app.config import (
    ALLOWED_EXTENSIONS,
    MAX_IMAGE_SIZE_MB
)
from app.image_utils import decode_image


pipeline: ANPRPipeline | None = None
model_error: str | None = None


@asynccontextmanager
async def lifespan(_: FastAPI):

    global pipeline, model_error

    try:
        pipeline = ANPRPipeline()
        model_error = None

        print("ANPR models loaded successfully.")

    except Exception as error:
        model_error = str(error)
        print("Model initialization failed:", error)

    yield

    pipeline = None


app = FastAPI(
    title="Indian ANPR System",
    description="Blur-Robust Number Plate Recognition",
    version="1.0.0",
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():

    return {
        "message": "ANPR backend running",
        "status": "online"
    }


@app.get("/health")
def health():

    return {
        "status": "healthy",
        "models_loaded": pipeline is not None,
        "model_error": model_error
    }


@app.get("/api/health")
def api_health():
    models_loaded = pipeline is not None
    return {
        "status": "healthy" if models_loaded else "unavailable",
        "version": app.version,
        "models": {
            "detector": "loaded" if models_loaded else "unavailable",
            "ocr": "loaded" if models_loaded else "unavailable"
        },
        "model_error": model_error
    }


@app.get("/api/model-info")
def model_info():
    model_status = "loaded" if pipeline is not None else "unavailable"
    return {
        "detector": {
            "name": "YOLO",
            "status": model_status
        },
        "ocr": {
            "name": "EasyOCR + PaddleOCR",
            "architecture": "Two-engine recognition ensemble",
            "status": model_status,
            "classes": 36
        },
        "supported_characters": "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    }


async def _process_upload(file: UploadFile, settings: dict[str, bool]):

    active_pipeline = pipeline
    if active_pipeline is None:
        raise HTTPException(
            status_code=503,
            detail=f"Model unavailable: {model_error or 'initializing'}"
        )

    extension = Path(
        file.filename or ""
    ).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail="Only JPG, JPEG, PNG and WEBP are supported."
        )

    if (
        file.content_type
        and not file.content_type.startswith("image/")
    ):
        raise HTTPException(
            status_code=415,
            detail="Uploaded file is not an image."
        )

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Empty file uploaded."
        )

    max_size = MAX_IMAGE_SIZE_MB * 1024 * 1024

    if len(image_bytes) > max_size:
        raise HTTPException(
            status_code=413,
            detail="Image exceeds the 10 MB upload limit."
        )

    try:
        image = decode_image(image_bytes)
        return active_pipeline.process(image, settings)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("Processing error:", error)
        raise HTTPException(
            status_code=500,
            detail="ANPR processing failed."
        )


@app.post("/anpr/image")
async def process_image(file: UploadFile = File(...)):
    settings = {
        "enhance": True,
        "denoise": False,
        "contrast": False,
        "sharpen": False
    }
    return await _process_upload(file, settings)


@app.post("/api/analyze")
async def analyze_image(
    file: UploadFile = File(...),
    enhance: bool = Form(True),
    denoise: bool = Form(False),
    contrast: bool = Form(False),
    sharpen: bool = Form(False)
):
    settings = {
        "enhance": enhance,
        "denoise": denoise,
        "contrast": contrast,
        "sharpen": sharpen
    }
    result = await _process_upload(file, settings)

    return {
        "success": result["success"],
        "request_id": f"ANPR-{uuid4().hex[:8].upper()}",
        "processing_time_ms": result["processing_time_ms"],
        "original_image_url": result["original_image"],
        "enhanced_image_url": result["processed_image"],
        "enhancement": result["enhancement"],
        "results": [
            {
                "plate_id": f"plate_{index:03d}",
                "plate_text": detection["plate_text"] or detection["raw_ocr_text"],
                "ocr_confidence": detection["ocr_confidence"],
                "detection_confidence": detection["detection_confidence"],
                "valid_format": detection["is_format_valid"],
                "bbox": detection["bbox"],
                "cropped_plate_url": detection["crop_image"],
                "enhanced_plate_url": detection["enhanced_crop_image"],
                "detection_overlay_url": result["annotated_image"]
            }
            for index, detection in enumerate(result["detections"], start=1)
        ]
    }