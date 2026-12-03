import re


def normalize_plate(text):

    return re.sub(
        r"[^A-Z0-9]",
        "",
        text.upper()
    )


def validate_plate(text):

    normalized = normalize_plate(text)

    # Common Indian registration pattern
    pattern = (
        r"^[A-Z]{2}\d{1,2}[A-Z]{1,3}\d{1,4}$"
    )

    valid = bool(
        re.fullmatch(pattern, normalized)
    )

    return {
        "normalized_text": normalized,
        "is_format_valid": valid
    }