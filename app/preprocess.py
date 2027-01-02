from io import BytesIO

import cv2
import numpy as np
from PIL import Image, ImageEnhance


def preprocess_image(file_bytes: bytes) -> np.ndarray:
    pil = Image.open(BytesIO(file_bytes)).convert("RGB")
    pil.thumbnail((2400, 2400))
    rgb = np.array(pil)
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (5, 5), 0)
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    coords = cv2.findNonZero(cv2.bitwise_not(thresh))
    if coords is not None:
        rect = cv2.minAreaRect(coords)
        angle = rect[-1]
        if angle < -45:
            angle = -(90 + angle)
        elif angle > 45:
            angle = 90 - angle
        else:
            angle = -angle
        if abs(angle) > 0.5:
            h, w = gray.shape
            matrix = cv2.getRotationMatrix2D((w // 2, h // 2), angle, 1.0)
            gray = cv2.warpAffine(gray, matrix, (w, h), flags=cv2.INTER_CUBIC,
                                  borderMode=cv2.BORDER_REPLICATE)

    enhanced = Image.fromarray(gray)
    enhanced = ImageEnhance.Contrast(enhanced).enhance(1.35)
    enhanced = ImageEnhance.Sharpness(enhanced).enhance(1.25)
    rgb_out = np.array(enhanced.convert("RGB"))
    return cv2.cvtColor(rgb_out, cv2.COLOR_RGB2BGR)
