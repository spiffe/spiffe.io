"""Write a reproducible archive of the static SVG downloads and their license."""
import io
import json
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

output = io.BytesIO()
with ZipFile(output, "w") as archive:
    for path, content in sorted(json.load(sys.stdin).items()):
        entry = ZipInfo(f"spiffe-illustrations/{path}")
        entry.external_attr = 0o644 << 16
        archive.writestr(entry, content.encode("utf-8"), compress_type=ZIP_DEFLATED)
sys.stdout.buffer.write(output.getvalue())
