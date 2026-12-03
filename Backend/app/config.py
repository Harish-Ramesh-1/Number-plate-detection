from pathlib import Path
import torch

BASE_DIR = Path(__file__).resolve().parent.parent

DETECTION_MODEL_PATH = (
    BASE_DIR / "models" / "detection" / "best.pt"
)

RESULTS_DIR = BASE_DIR / "results"
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

DEVICE = 0 if torch.cuda.is_available() else "cpu"

IMAGE_SIZE = 640
DETECTION_CONFIDENCE = 0.25
IOU_THRESHOLD = 0.45

MAX_IMAGE_SIZE_MB = 10

ALLOWED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp"
}

# Initial heuristic thresholds. Calibrate using your test images.
BLUR_THRESHOLD = 100.0
LOW_BRIGHTNESS_THRESHOLD = 65.0
LOW_CONTRAST_THRESHOLD = 35.0

OCR_LANGUAGES = ["en"]