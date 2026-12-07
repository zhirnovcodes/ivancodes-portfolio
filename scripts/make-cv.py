# Puts the CV on the site (pages/cv/, docs/site.md): copies the PDF to public/cv/ for "Download PDF", draws each page
# as a WebP picture in pages/cv/img/ and lists the pages and their links in pages/cv/pages.ts, so the page shows the CV the
# same way in every browser (phones do not show a PDF inside a page) and its links still work.
# Needs PyMuPDF and Pillow (pip install pymupdf pillow). Run again after the CV changes:
#   python scripts/make-cv.py "path/to/Ivan Zhirnov - CV.pdf"
import io
import json
import shutil
import sys
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / 'public' / 'cv' / 'Ivan-Zhirnov-CV.pdf'
IMG = ROOT / 'pages' / 'cv' / 'img'
# Twice the desktop window's width, so the text stays sharp on high-density screens.
WIDTH = 1280

src = Path(sys.argv[1])
PDF.parent.mkdir(parents=True, exist_ok=True)
IMG.mkdir(parents=True, exist_ok=True)
for old in IMG.glob('page-*.webp'):
    old.unlink()
shutil.copyfile(src, PDF)

pages = []
for n, page in enumerate(pymupdf.open(PDF), 1):
    r = page.rect
    pix = page.get_pixmap(matrix=pymupdf.Matrix(WIDTH / r.width, WIDTH / r.width))
    name = f'page-{n}.webp'
    Image.open(io.BytesIO(pix.tobytes('png'))).save(IMG / name, 'WEBP', quality=90, method=6)
    # Links as fractions of the page, so they sit on the picture at any size.
    links = [
        {
            'url': l['uri'],
            'x': round(l['from'].x0 / r.width, 4),
            'y': round(l['from'].y0 / r.height, 4),
            'w': round(l['from'].width / r.width, 4),
            'h': round(l['from'].height / r.height, 4),
        }
        for l in page.get_links()
        if l.get('uri', '').startswith(('https://', 'http://', 'mailto:'))
    ]
    pages.append({'file': name, 'width': pix.width, 'height': pix.height, 'links': links})
    print(f'pages/cv/img/{name}  {pix.width}x{pix.height}  {(IMG / name).stat().st_size // 1024} KB, {len(links)} links')

(ROOT / 'pages' / 'cv' / 'pages.ts').write_text(
    '// Written by scripts/make-cv.py: do not edit.\n'
    'export interface CvLink { url: string; x: number; y: number; w: number; h: number }\n'
    'export interface CvPage { file: string; width: number; height: number; links: readonly CvLink[] }\n'
    "export const PDF = '/cv/Ivan-Zhirnov-CV.pdf';\n"
    f'export const PAGES: readonly CvPage[] = {json.dumps(pages, indent=2)};\n',
    newline='\n',
)
