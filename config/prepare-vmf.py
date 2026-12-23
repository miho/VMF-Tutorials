"""Install the pinned VMF snapshot for the tutorials, using only Python 3."""
import argparse
import hashlib
from io import BytesIO
from pathlib import Path
import tempfile
import urllib.request
import zipfile


ROOT = Path(__file__).resolve().parents[1]
VERSION = next(line.split("=", 1)[1] for line in
               (ROOT / "config/common.properties").read_text().splitlines()
               if line.startswith("vmf.sessions.version="))
REVISION = "c0a0b351"
SHA256 = "6e084e53acbe8c3542c5b0f94c31f0c411bf8b83b6e8445e25a174dd207c77c4"
BUNDLE = f"vmf-{VERSION}-{REVISION}.zip"
URL = f"https://github.com/miho/VMF/releases/download/v{VERSION}.{REVISION}/{BUNDLE}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", nargs="?", choices=["java", "csharp", "typescript", "python", "all"],
                        default="all", help="One small bundle contains the generator and all targets.")
    parser.parse_args()
    cache = ROOT / ".vmf"
    cache.mkdir(exist_ok=True)
    package = cache / BUNDLE
    if package.exists():
        data = package.read_bytes()
    else:
        print(f"Downloading {URL}", flush=True)
        with urllib.request.urlopen(URL, timeout=90) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != SHA256:
        raise SystemExit(f"VMF archive failed SHA-256 verification. Check {package} and retry.")
    if not package.exists():
        with tempfile.TemporaryDirectory(dir=cache) as tmp:
            download = Path(tmp) / BUNDLE
            download.write_bytes(data)
            download.replace(package)
    with zipfile.ZipFile(BytesIO(data)) as bundle:
        bundle.extractall(cache / VERSION)
    print(f"VMF {VERSION} ({REVISION}) installed in {cache / VERSION}")


if __name__ == "__main__":
    main()
