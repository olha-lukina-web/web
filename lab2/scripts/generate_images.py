"""Generate placeholder responsive images (webp + jpg) for the layout.
Usage: python3 scripts/generate_images.py  (requires Pillow)
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "images"
OUT.mkdir(parents=True, exist_ok=True)

COVERS = {  # name: (label, color-from, color-to)
    "cover-1": ("JS", (79, 70, 229), (129, 140, 248)),
    "cover-2": ("React", (14, 116, 144), (103, 232, 249)),
    "cover-3": ("Py", (180, 83, 9), (252, 211, 77)),
    "cover-4": ("Docker", (30, 64, 175), (147, 197, 253)),
    "cover-5": ("UX", (162, 28, 175), (240, 171, 252)),
    "cover-6": ("Node", (21, 128, 61), (134, 239, 172)),
    "hero": ("Skillforge", (67, 56, 202), (245, 158, 11)),
    "instructor": ("AK", (79, 70, 229), (224, 231, 255)),
}
SIZES = {"cover": (400, 800), "hero": (480, 960, 1440), "instructor": (96, 192)}
RATIO = {"cover": 9 / 16, "hero": 2 / 3, "instructor": 1}


def make(label, c1, c2, width, ratio):
    height = int(width * ratio)
    img = Image.new("RGB", (width, height))
    px = img.load()
    for y in range(height):
        for x in range(width):
            t = (x / width + y / height) / 2
            px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))
    draw = ImageDraw.Draw(img)
    try:
        font = ImageFont.load_default(size=max(16, width // 6))
    except TypeError:
        font = ImageFont.load_default()
    box = draw.textbbox((0, 0), label, font=font)
    draw.text(((width - box[2]) / 2, (height - box[3]) / 2), label, fill="white", font=font)
    return img


for name, (label, c1, c2) in COVERS.items():
    kind = name.split("-")[0]
    for w in SIZES[kind]:
        img = make(label, c1, c2, w, RATIO[kind])
        img.save(OUT / f"{name}-{w}.webp", "WEBP", quality=80)
        img.save(OUT / f"{name}-{w}.jpg", "JPEG", quality=82)
print("images written to", OUT)
