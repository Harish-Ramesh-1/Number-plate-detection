from ultralytics import YOLO

from app.config import (
    DETECTION_MODEL_PATH,
    DETECTION_CONFIDENCE,
    IOU_THRESHOLD,
    IMAGE_SIZE,
    DEVICE
)


class PlateDetector:

    def __init__(self):

        if not DETECTION_MODEL_PATH.exists():
            raise FileNotFoundError(
                f"YOLO weights not found: {DETECTION_MODEL_PATH}"
            )

        self.model = YOLO(
            str(DETECTION_MODEL_PATH)
        )

        print("YOLO model loaded.")
        print("Model classes:", self.model.names)

    def detect(self, image):

        results = self.model.predict(
            source=image,
            imgsz=IMAGE_SIZE,
            conf=DETECTION_CONFIDENCE,
            iou=IOU_THRESHOLD,
            device=DEVICE,
            verbose=False
        )

        detections = []

        for result in results:

            if result.boxes is None:
                continue

            for box in result.boxes:

                class_id = int(
                    box.cls[0].item()
                )

                # Your dataset uses only class 0
                if class_id != 0:
                    continue

                coordinates = (
                    box.xyxy[0]
                    .cpu()
                    .numpy()
                    .tolist()
                )

                x1, y1, x2, y2 = [
                    int(round(value))
                    for value in coordinates
                ]

                confidence = float(
                    box.conf[0].item()
                )

                detections.append({
                    "bbox": [x1, y1, x2, y2],
                    "confidence": round(confidence, 4),
                    "class_id": class_id,
                    "class_name": "license-plate"
                })

        return detections