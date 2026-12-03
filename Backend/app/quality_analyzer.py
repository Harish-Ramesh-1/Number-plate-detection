import cv2

from app.config import (
    BLUR_THRESHOLD,
    LOW_BRIGHTNESS_THRESHOLD,
    LOW_CONTRAST_THRESHOLD
)


def analyze_quality(image):

    gray = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2GRAY
    )

    blur_score = cv2.Laplacian(
        gray,
        cv2.CV_64F
    ).var()

    brightness = float(gray.mean())
    contrast = float(gray.std())

    return {
        "blur_score": round(float(blur_score), 2),
        "brightness": round(brightness, 2),
        "contrast": round(contrast, 2),

        "blur_detected": (
            blur_score < BLUR_THRESHOLD
        ),

        "low_light_detected": (
            brightness < LOW_BRIGHTNESS_THRESHOLD
        ),

        "low_contrast_detected": (
            contrast < LOW_CONTRAST_THRESHOLD
        )
    }