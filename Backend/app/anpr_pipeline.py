import time
import cv2

from app.quality_analyzer import analyze_quality
from .enhancer import enhance_image
from app.plate_detector import PlateDetector
from app.ocr_engine import OCREngine
from app.plate_validator import validate_plate
from app.image_utils import image_to_base64


class ANPRPipeline:

    def __init__(self):

        self.detector = PlateDetector()
        self.ocr = OCREngine()

        print("ANPR pipeline initialized.")

    def process(self, image, settings=None):

        start = time.perf_counter()
        settings = settings or {
            "enhance": True,
            "denoise": False,
            "contrast": False,
            "sharpen": False
        }

        # 1. Analyze input image
        quality = analyze_quality(image)

        # 2. Decide whether to enhance
        needs_enhancement = (
            settings["denoise"]
            or settings["contrast"]
            or settings["sharpen"]
            or (
                settings["enhance"]
                and (
                    quality["blur_detected"]
                    or quality["low_light_detected"]
                    or quality["low_contrast_detected"]
                )
            )
        )

        if needs_enhancement:

            processed_image = enhance_image(
                image,
                quality,
                settings
            )

            methods = []
            if settings["denoise"]:
                methods.append("bilateral_denoising")
            if settings["contrast"] or (
                settings["enhance"]
                and (
                    quality["low_light_detected"]
                    or quality["low_contrast_detected"]
                )
            ):
                methods.append("clahe_contrast")
            if settings["sharpen"] or (
                settings["enhance"] and quality["blur_detected"]
            ):
                methods.append("unsharp_mask")

            enhancement = {
                "applied": True,
                "method": "_".join(methods)
            }

        else:

            processed_image = image.copy()

            enhancement = {
                "applied": False,
                "method": "none"
            }

        # 3. Detect plates
        detections = self.detector.detect(
            processed_image
        )

        annotated_image = processed_image.copy()

        final_detections = []

        # 4. Crop each plate and recognize text
        for detection in detections:

            bbox = detection["bbox"]

            original_crop = self.ocr.crop_plate(
                image,
                bbox
            )

            crop = self.ocr.crop_plate(
                processed_image,
                bbox
            )

            raw_ocr_text, ocr_confidence = self.ocr.recognize(
                crop
            )

            validation = validate_plate(
                raw_ocr_text
            )

            x1, y1, x2, y2 = bbox

            cv2.rectangle(
                annotated_image,
                (x1, y1),
                (x2, y2),
                (0, 255, 0),
                2
            )

            label = (
                validation["normalized_text"]
                or "Plate detected"
            )

            cv2.putText(
                annotated_image,
                label,
                (x1, max(20, y1 - 10)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 255, 0),
                2
            )

            final_detections.append({
                "plate_text": validation["normalized_text"],
                "raw_ocr_text": raw_ocr_text,
                "is_format_valid": validation["is_format_valid"],
                "detection_confidence": detection["confidence"],
                "ocr_confidence": ocr_confidence,
                "bbox": bbox,
                "crop_image": (
                    image_to_base64(original_crop)
                    if original_crop is not None
                    else None
                ),
                "enhanced_crop_image": (
                    image_to_base64(crop)
                    if enhancement["applied"] and crop is not None
                    else None
                )
            })

        processing_time = (
            time.perf_counter() - start
        ) * 1000

        return {
            "success": True,
            "processing_time_ms": round(processing_time, 2),
            "image_quality": quality,
            "enhancement": enhancement,
            "detections": final_detections,
            "original_image": image_to_base64(image),
            "processed_image": image_to_base64(processed_image),
            "annotated_image": image_to_base64(annotated_image)
        }