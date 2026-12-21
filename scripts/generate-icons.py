"""Generates VALI SMART MAP app icons (original pin mark). Requires Pillow.
Usage: python3 scripts/generate-icons.py   (run from the repo root)"""
from PIL import Image, ImageDraw

BG = (10, 16, 32, 255)      # midnight-900
EDGE = (44, 59, 96, 255)    # line-strong
SIGNAL = (70, 215, 200, 255)  # signal-400
SS = 4  # supersampling factor


def draw_icon(size: int, maskable: bool = False) -> Image.Image:
    s = size * SS
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable:
        d.rectangle((0, 0, s, s), fill=BG)  # full bleed; the OS applies its own mask
        scale = 0.52  # keep the mark inside the 80% safe zone
    else:
        r = int(s * 0.22)
        d.rounded_rectangle((0, 0, s - 1, s - 1), radius=r, fill=BG, outline=EDGE, width=max(2, s // 64))
        scale = 0.6
    cx, cy = s / 2, s / 2 - s * 0.03
    R = s * scale * 0.30           # radius of the pin head
    tip = (cx, cy + R * 2.25)
    w = max(3, int(s * 0.035))
    # pin outline: top arc of the head + two lines meeting at the tip
    left = (cx - R * 0.93, cy + R * 0.38)
    right = (cx + R * 0.93, cy + R * 0.38)
    d.arc((cx - R, cy - R, cx + R, cy + R), start=157.7, end=22.3, fill=SIGNAL, width=w)
    d.line([left, tip, right], fill=SIGNAL, width=w, joint="curve")
    for pt in (left, tip, right):  # round the joints
        d.ellipse((pt[0] - w / 2, pt[1] - w / 2, pt[0] + w / 2, pt[1] + w / 2), fill=SIGNAL)
    d.ellipse((cx - R * 0.36, cy - R * 0.36, cx + R * 0.36, cy + R * 0.36), fill=SIGNAL)
    return img.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    draw_icon(192).save("public/icons/icon-192.png")
    draw_icon(512).save("public/icons/icon-512.png")
    draw_icon(512, maskable=True).save("public/icons/maskable-512.png")
    draw_icon(180).save("public/icons/apple-touch-icon.png")
    draw_icon(256).save("app/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    print("icons written")
