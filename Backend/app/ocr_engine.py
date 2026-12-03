import easyocr
from paddleocr import PaddleOCR

from app.config import OCR_LANGUAGES


class OCREngine:

    def __init__(self):

        self.reader = easyocr.Reader(
            OCR_LANGUAGES,
            gpu=False
        )

        self.paddle_reader = PaddleOCR(
            use_doc_orientation_classify=False,
            use_doc_unwarping=False,
            use_textline_orientation=False,
            lang="en",
            device="cpu",
            engine="paddle",
            enable_mkldnn=False
        )

        print("EasyOCR and PaddleOCR loaded.")

    def crop_plate(self, image, bbox):

        x1, y1, x2, y2 = bbox

        height, width = image.shape[:2]

        # Slight padding around plate
        margin_x = int((x2 - x1) * 0.04)
        margin_y = int((y2 - y1) * 0.12)

        x1 = max(0, x1 - margin_x)
        y1 = max(0, y1 - margin_y)

        x2 = min(width, x2 + margin_x)
        y2 = min(height, y2 + margin_y)

        crop = image[y1:y2, x1:x2]

        if crop.size == 0:
            return None

        return crop

    def recognize(self, plate_image):
        import cv2

        if plate_image is None or plate_image.size == 0:
            return "", 0.0

        if len(plate_image.shape) == 3:
            gray = cv2.cvtColor(
                plate_image,
                cv2.COLOR_BGR2GRAY
            )
        else:
            gray = plate_image.copy()

        enlarged = cv2.resize(
            gray,
            None,
            fx=3,
            fy=3,
            interpolation=cv2.INTER_CUBIC
        )

        clahe = cv2.createCLAHE(
            clipLimit=2.0,
            tileGridSize=(8, 8)
        )
        enhanced = clahe.apply(enlarged)

        thresholded = cv2.adaptiveThreshold(
            enhanced,
            255,
            cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY,
            31,
            11
        )

        variants = [enlarged, enhanced, thresholded]
        candidates = []

        for variant in variants:
            results = self.reader.readtext(
                variant,
                detail=1,
                paragraph=False,
                allowlist="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
            )

            results = sorted(
                results,
                key=lambda item: min(point[0] for point in item[0])
            )

            text = "".join(item[1] for item in results)
            text = "".join(
                character for character in text.upper()
                if character.isalnum()
            )

            if not results or not text:
                continue

            confidence = sum(
                item[2] for item in results
            ) / len(results)

            score = confidence
            if 8 <= len(text) <= 10:
                score += 0.05

            candidates.append((score, text, confidence))

        paddle_input = cv2.cvtColor(
            enhanced,
            cv2.COLOR_GRAY2BGR
        )

        for result in self.paddle_reader.predict(input=paddle_input):
            payload = result.json
            if not isinstance(payload, dict):
                continue

            data = payload.get("res", payload)
            if not isinstance(data, dict):
                continue

            texts = data.get("rec_texts", [])
            scores = data.get("rec_scores", [])
            if not texts:
                continue
            if len(texts) != len(scores):
                raise ValueError(
                    "PaddleOCR returned mismatched text and confidence results."
                )

            boxes = data.get("rec_polys")
            if boxes is None:
                boxes = data.get("dt_polys")

            regions = list(zip(texts, scores))
            if boxes is not None and len(boxes) == len(regions):
                regions = [
                    (text, confidence)
                    for _, text, confidence in sorted(
                        zip(
                            boxes,
                            texts,
                            scores
                        ),
                        key=lambda item: min(point[0] for point in item[0])
                    )
                ]

            text = "".join(
                character
                for region_text, _ in regions
                for character in region_text.upper()
                if character.isalnum()
            )
            if not text:
                continue

            confidence = sum(
                float(region_confidence)
                for _, region_confidence in regions
            ) / len(regions)

            score = confidence
            if 8 <= len(text) <= 10:
                score += 0.05

            candidates.append((score, text, confidence))

        if not candidates:
            return "", 0.0

        _, best_text, best_confidence = max(
            candidates,
            key=lambda candidate: candidate[0]
        )

        return best_text, best_confidence