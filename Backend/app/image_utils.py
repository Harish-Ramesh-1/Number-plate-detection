import cv2
import numpy as np


def decode_image(image_bytes: bytes):

    array = np.frombuffer(
        image_bytes,
        dtype=np.uint8
    )

    image = cv2.imdecode(
        array,
        cv2.IMREAD_COLOR
    )

    if image is None:
        raise ValueError("Invalid image file.")

    return image


def encode_image(image):

    success, buffer = cv2.imencode(
        ".jpg",
        image
    )

    if not success:
        raise ValueError("Could not encode image.")

    return buffer.tobytes()


def image_to_base64(image):

    import base64

    encoded = base64.b64encode(
        encode_image(image)
    ).decode("utf-8")

    return f"data:image/jpeg;base64,{encoded}"