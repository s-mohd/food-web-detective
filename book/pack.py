# يحزم مجلد EPUB: mimetype أولًا دون ضغط، ثم بقية الملفات مضغوطة
import os, sys, zipfile
src, out = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(out, 'w') as z:
    z.write(os.path.join(src, 'mimetype'), 'mimetype', compress_type=zipfile.ZIP_STORED)
    for root, _, files in os.walk(src):
        for f in sorted(files):
            p = os.path.join(root, f); rel = os.path.relpath(p, src)
            if rel != 'mimetype': z.write(p, rel, compress_type=zipfile.ZIP_DEFLATED)
