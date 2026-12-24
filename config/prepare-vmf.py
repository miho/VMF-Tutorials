"""Install the pinned VMF snapshot for the tutorials, using only Python 3."""
import argparse
import hashlib
from io import BytesIO
from pathlib import Path
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parents[1]
VERSION = next(line.split("=", 1)[1] for line in
               (ROOT / "config/common.properties").read_text().splitlines()
               if line.startswith("vmf.version="))
REVISION = "9b272ee8"
SHA256 = "4144d9d1fed4952bad918e155ce8eb0208d059fc02ce2944d1cf3acba435f377"
BUNDLE = f"vmf-{VERSION}-{REVISION}.zip"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", nargs="?", choices=["java", "csharp", "typescript", "python", "all"],
                        default="all", help="One small bundle contains the generator and all targets.")
    parser.add_argument("--bundle", type=Path, help="Local archive for the unpublished stabilization build.")
    args = parser.parse_args()
    cache = ROOT / ".vmf"
    cache.mkdir(exist_ok=True)
    package = cache / BUNDLE
    source = args.bundle or package
    if not source.is_file():
        raise SystemExit(f"This candidate is unpublished. Supply --bundle PATH/{BUNDLE} or put it in {cache}.")
    data = source.read_bytes()
    if hashlib.sha256(data).hexdigest() != SHA256:
        raise SystemExit(f"VMF archive failed SHA-256 verification. Check {package} and retry.")
    if source != package:
        with tempfile.TemporaryDirectory(dir=cache) as tmp:
            download = Path(tmp) / BUNDLE
            download.write_bytes(data)
            download.replace(package)
    with zipfile.ZipFile(BytesIO(data)) as bundle:
        bundle.extractall(cache / VERSION)
    print(f"VMF {VERSION} ({REVISION}) installed in {cache / VERSION}")


if __name__ == "__main__":
    main()
