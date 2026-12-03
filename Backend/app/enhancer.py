import cv2


def enhance_image(image, quality, settings):

    enhanced = image.copy()

    if settings["denoise"]:
        enhanced = cv2.bilateralFilter(
            enhanced,
            d=5,
            sigmaColor=35,
            sigmaSpace=35
        )

    should_enhance_contrast = settings["contrast"] or (
        settings["enhance"]
        and (
            quality["low_light_detected"]
            or quality["low_contrast_detected"]
        )
    )

    if should_enhance_contrast:

        lab = cv2.cvtColor(
            enhanced,
            cv2.COLOR_BGR2LAB
        )

        l, a, b = cv2.split(lab)

        clahe = cv2.createCLAHE(
            clipLimit=2.0,
            tileGridSize=(8, 8)
        )

        l = clahe.apply(l)

        enhanced = cv2.cvtColor(
            cv2.merge((l, a, b)),
            cv2.COLOR_LAB2BGR
        )

    should_sharpen = settings["sharpen"] or (
        settings["enhance"]
        and quality["blur_detected"]
    )

    if should_sharpen:

        blurred = cv2.GaussianBlur(
            enhanced,
            (0, 0),
            1.0
        )

        enhanced = cv2.addWeighted(
            enhanced,
            1.5,
            blurred,
            -0.5,
            0
        )

    return enhanced