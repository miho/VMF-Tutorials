"""Install the pinned VMF snapshot for the tutorials, using only Python 3."""
import argparse
import hashlib
from io import BytesIO
from pathlib import Path
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parents[1]
PINS = dict(line.split("=", 1) for line in (ROOT / "config/common.properties").read_text().splitlines() if "=" in line)
VERSION = PINS["vmf.version"]
REVISION = PINS["vmf.revision"]
SHA256 = (ROOT / "config/vmf.sha256").read_text(encoding="ascii").strip()
BUNDLE = f"vmf-{VERSION}-{REVISION[:8]}.zip"


def install(path, data, staging):
    # Replay may prepare the same files while a lesson is compiling against them.
    if path.is_file() and path.read_bytes() == data:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    staging.write_bytes(data)
    staging.replace(path)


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
        raise SystemExit(f"VMF archive failed SHA-256 verification. Check {source} and retry.")
    with zipfile.ZipFile(BytesIO(data)) as bundle:
        if bundle.read("REVISION").decode().strip() != REVISION:
            raise SystemExit(f"VMF archive does not match the pinned commit {REVISION}.")
        root = (cache / VERSION).resolve()
        with tempfile.TemporaryDirectory(dir=cache) as tmp:
            staging = Path(tmp) / "next"
            if source != package:
                install(package, data, staging)
            for item in bundle.infolist():
                if item.is_dir() or item.filename == "REVISION":
                    continue
                target = root / item.filename
                if not target.resolve().is_relative_to(root):
                    raise SystemExit(f"Invalid VMF archive path: {item.filename}")
                install(target, bundle.read(item), staging)
            install(root / "REVISION", bundle.read("REVISION"), staging)
    print(f"VMF {VERSION} ({REVISION}) installed in {cache / VERSION}")


if __name__ == "__main__":
    main()
