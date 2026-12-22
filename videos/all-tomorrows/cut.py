"""Cut the creatures out of the book's pages into ../book/cut<page>.png.
The book is copyrighted and not in the repository. Extract your own copy first:
    mkdir -p ../book/img && pdfimages -png -p book.pdf ../book/img/p
Needs: pip install "rembg[cpu]" opencv-python-headless pillow"""
import glob
import numpy as np, cv2
from PIL import Image
from rembg import remove, new_session

PAGES = [9, 20, 22, 24, 25, 27, 29, 33, 35, 39, 41, 43, 45, 47, 49, 51, 53, 55, 57, 65, 67, 69, 71, 73, 75, 77, 79, 85, 87, 95]
session = new_session('isnet-general-use')
for p in PAGES:
    im = Image.open(glob.glob(f'../book/img/p-{p:03d}-*.png')[0]).convert('RGB')
    m = np.array(remove(im, session=session, only_mask=True))
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 90).astype(np.uint8))
    keep = np.isin(lab, [k for k in range(1, n) if st[k, 4] > max(350, st[1:, 4].max() * .02)])
    a = np.where(cv2.dilate(keep.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0, m, 0).astype(np.uint8)
    Image.fromarray(np.dstack([np.array(im), a])).save(f'../book/cut{p}.png')
    print(p)
