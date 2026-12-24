#!/usr/bin/env python3
"""Mã hóa ảnh học viên F.FIT cho js/photo-vault.js.

Cách dùng (cần: pip install cryptography pillow pillow-heif):
    PHOTO_PASSWORD='...' python3 scripts/encrypt-photos.py THU_MUC_ANH_GOC

THU_MUC_ANH_GOC chứa ffit-web/, myffit-web/ và MyF.FIT/ (bản gốc lưu ngoài repo).
Không commit ảnh gốc hoặc mật khẩu: repo này công khai.
"""
import base64, io, json, os, secrets, shutil, sys
from pathlib import Path

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from PIL import Image, ImageOps
from pillow_heif import register_heif_opener

ITERATIONS = 600_000
OUT = Path(__file__).resolve().parent.parent / 'assets/private/ffit'


def webp(path):
    """Trả về WebP không kèm EXIF/GPS; giữ nguyên hình nếu đã là WebP sạch."""
    image = Image.open(path)
    if image.format == 'WEBP' and not ({'exif', 'xmp'} & set(image.info)):
        return path.read_bytes()
    icc = image.info.get('icc_profile')
    image = ImageOps.exif_transpose(image).convert('RGB')
    image.thumbnail((1440, 1440))
    out = io.BytesIO()
    image.save(out, 'WEBP', quality=82, icc_profile=icc, exif=b'')
    return out.getvalue()


def main():
    register_heif_opener()
    source = Path(sys.argv[1])
    password = os.environ['PHOTO_PASSWORD'].strip().encode()
    photos = {f'kho-{p.stem}': p for p in (source / 'ffit-web').glob('*.webp')}
    photos |= {f'my-{p.stem}': p for p in (source / 'myffit-web').glob('*.webp')}
    photos |= {f'my-{n}': source / f'MyF.FIT/{n}.jpg' for n in (6, 7)}  # hai ảnh HEIC chưa có bản WebP

    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    data_key = AESGCM.generate_key(256)
    for name, path in photos.items():
        iv = secrets.token_bytes(12)
        (OUT / f'{name}.enc').write_bytes(iv + AESGCM(data_key).encrypt(iv, webp(path), name.encode()))

    salt, iv = secrets.token_bytes(16), secrets.token_bytes(12)
    wrap = PBKDF2HMAC(hashes.SHA256(), 32, salt, ITERATIONS).derive(password)
    b64 = lambda raw: base64.b64encode(raw).decode()
    (OUT / 'vault.json').write_text(json.dumps({
        'id': secrets.token_hex(8), 'iterations': ITERATIONS, 'salt': b64(salt), 'iv': b64(iv),
        'key': b64(AESGCM(wrap).encrypt(iv, data_key, None))}, indent=2) + '\n')
    print(f'Đã mã hóa {len(photos)} ảnh vào {OUT}')


main()
