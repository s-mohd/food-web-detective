# يولّد فيديو y4m لكاميرا وهمية: بطاقة المحقّق مطبوعة على مكتب، بزاوية ميل خفيفة.
import sys
from PIL import Image, ImageDraw, ImageFilter
W, H = (480, 640) if len(sys.argv) > 3 and sys.argv[3] == 'portrait' else (640, 480)
def frame(marker_on=True, shift=0):
    bg = Image.new('RGB', (W, H), (196, 170, 128))
    d = ImageDraw.Draw(bg)
    for y in range(0, H, 6):  # خشب المكتب
        d.line([(0, y), (W, y + 10)], fill=(186 + (y * 7) % 18, 160 + (y * 5) % 14, 118), width=3)
    if marker_on:
        m = Image.open(sys.argv[1]).convert('RGB').resize((600, 600))
        # إسقاط منظوري: الحافة البعيدة أضيق
        cx, cy = W // 2, H // 2 + 40
        quad = [(cx - 120 + shift, cy - 120), (cx + 120 + shift, cy - 120), (cx + 160 + shift, cy + 120), (cx - 160 + shift, cy + 120)]
        coeffs = find_coeffs(quad, [(0, 0), (600, 0), (600, 600), (0, 600)])
        warped = m.transform((W, H), Image.PERSPECTIVE, coeffs, Image.BICUBIC)
        mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).polygon(quad, fill=255)
        bg.paste(warped, (0, 0), mask)
    return bg.filter(ImageFilter.GaussianBlur(0.6))
def find_coeffs(pa, pb):
    import numpy as np
    A = []
    for p1, p2 in zip(pa, pb):
        A.append([p1[0], p1[1], 1, 0, 0, 0, -p2[0] * p1[0], -p2[0] * p1[1]])
        A.append([0, 0, 0, p1[0], p1[1], 1, -p2[1] * p1[0], -p2[1] * p1[1]])
    A = np.array(A, dtype=float); B = np.array(pb, dtype=float).reshape(8)
    return np.linalg.solve(A, B).tolist()
out = open(sys.argv[2], 'wb')
out.write(('YUV4MPEG2 W%d H%d F15:1 Ip A1:1 C420jpeg\n' % (W, H)).encode())
frames = [frame(True, s) for s in (0, 2, 4, 2)]
for i in range(60):
    im = frames[i % 4].convert('YCbCr'); y, cb, cr = im.split()
    out.write(b'FRAME\n'); out.write(y.tobytes())
    out.write(cb.resize((W // 2, H // 2)).tobytes()); out.write(cr.resize((W // 2, H // 2)).tobytes())
out.close()
frame(True).save(sys.argv[2] + '.png')
