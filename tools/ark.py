# lägger bilder bredvid varandra: python tools/ark.py ut.png bredd fil fil …
import sys
from PIL import Image
ut, b = sys.argv[1], int(sys.argv[2]); ims = [Image.open(f).convert('RGB') for f in sys.argv[3:]]
ims = [m.resize((b, round(m.height * b / m.width)), Image.LANCZOS if m.width > b else Image.NEAREST) for m in ims]
s = Image.new('RGB', (b * len(ims) + 6 * (len(ims) - 1), max(m.height for m in ims)), '#222')
for i, m in enumerate(ims): s.paste(m, (i * (b + 6), 0))
s.save(ut)
