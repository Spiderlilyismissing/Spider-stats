"""Download the full (tall) art for every player card in collection-catalog.json.

The catalog's card images are the small square icons. This saves each card's full
"large art" as WebP in collection/cards-full/ and records it as fullImage in the catalog.
Runs on GitHub Actions (see .github/workflows/card-art.yml). Safe to run again: it
only downloads cards that are missing.
"""
import io
import json
import os
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

CATALOG = 'collection-catalog.json'
OUT = 'collection/cards-full'
URL = 'https://media.valorant-api.com/playercards/{id}/largeart.png'


def fetch(card_id):
    path = f'{OUT}/{card_id}.webp'
    if os.path.exists(path):
        return card_id, True
    for attempt in range(4):
        try:
            req = urllib.request.Request(URL.format(id=card_id), headers={'User-Agent': 'spider-stats-art-fetcher'})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
            im = Image.open(io.BytesIO(data)).convert('RGB')
            if max(im.size) > 640:
                scale = 640 / max(im.size)
                im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
            im.save(path, 'WEBP', quality=80, method=6)
            return card_id, True
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return card_id, False
            time.sleep(2 * (attempt + 1))
        except Exception:
            time.sleep(2 * (attempt + 1))
    return card_id, False


def main():
    os.makedirs(OUT, exist_ok=True)
    with open(CATALOG, encoding='utf-8') as f:
        catalog = json.load(f)
    cards = catalog['categories']['cards']
    ids = [c['id'].split(':', 1)[1] for c in cards]
    with ThreadPoolExecutor(12) as pool:
        ok = dict(pool.map(fetch, ids))
    have = 0
    for card in cards:
        card_id = card['id'].split(':', 1)[1]
        if ok.get(card_id):
            card['fullImage'] = f'./{OUT}/{card_id}.webp'
            have += 1
    with open(CATALOG, 'w', encoding='utf-8') as f:
        json.dump(catalog, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{have} of {len(cards)} cards have full art')
    if have < len(cards) * 0.5:
        sys.exit('Too few cards downloaded; not committing.')


if __name__ == '__main__':
    main()
