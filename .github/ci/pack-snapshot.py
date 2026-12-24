"""Assemble the tutorials' unpublished VMF inputs from a pinned, clean CI build."""

import argparse
import hashlib
from io import BytesIO
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED


def check_revision(name, data, revision):
    # A cached pack can have the correct snapshot version but an older commit.
    with ZipFile(BytesIO(data)) as package:
        if name.endswith(".nupkg"):
            spec, = (p for p in package.namelist() if p.endswith(".nuspec"))
            repository = ET.fromstring(package.read(spec)).find(".//{*}repository")
            actual = repository.get("commit") if repository is not None else None
        else:
            lines = package.read("META-INF/MANIFEST.MF").decode().splitlines()
            actual = next((s.split(": ", 1)[1] for s in lines if s.startswith("Build-Revision: ")), None)
    if actual != revision:
        raise SystemExit(f"{name} reports {actual}, expected {revision}. Rebuild from clean outputs.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Checkout used for the VMF build")
    parser.add_argument("output", type=Path, help="Staging directory for the tutorial jobs")
    parser.add_argument("--maven", type=Path, default=Path.home() / ".m2/repository")
    args = parser.parse_args()
    settings = Path(__file__).resolve().parents[2] / "config/common.properties"
    pins = dict(line.split("=", 1) for line in settings.read_text().splitlines() if "=" in line)
    version, revision = pins["vmf.version"], pins["vmf.revision"]
    if not version.endswith("-SNAPSHOT"):
        raise SystemExit("Only unpublished snapshots can be staged here.")
    head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=args.source, text=True).strip()
    if head != revision:
        raise SystemExit(f"VMF checkout is {head}, expected {revision}")
    subprocess.run(["git", "diff", "--exit-code", "HEAD"], cwd=args.source, check=True)

    files = {"LICENSE": (args.source / "LICENSE").read_bytes()}

    def maven(group, name, release, extensions):
        for suffix in extensions:
            path = f"eu/mihosoft/{group}/{name}/{release}/{name}-{release}{suffix}"
            data = (args.maven / path).read_bytes()
            # Gradle-built VMF JARs carry Build-Revision. The Maven plugin does not.
            if group == "vmf" and suffix == ".jar" and name != "vmf-maven-plugin":
                check_revision(path, data, revision)
            files["maven/" + path] = data
            files["maven/" + path + ".sha1"] = hashlib.sha1(data).hexdigest().encode()

    maven("vcollections", "vcollections", "0.3.8", [".jar", "-sources.jar", ".module", ".pom"])
    for artifact in ("vmf", "vmf-gradle-plugin", "vmf-runtime", "vmf-sync", "vmf-jackson", "vmf-protobuf"):
        maven("vmf", artifact, version, [".jar", ".module", ".pom"])
    maven("vmf", "eu.mihosoft.vmf.gradle.plugin", version, [".pom"])
    maven("vmf", "vmf-maven-plugin", version, [".jar", ".pom"])

    build = args.source / "core/build"
    for folder, library in (("target-runtimes", "Runtime"), ("sync-packages", "Sync"), ("generation-tools", "Generation")):
        nuget = f"Mihosoft.Vmf.{library}.{version}.nupkg"
        data = (build / folder / nuget).read_bytes()
        check_revision(nuget, data, revision)
        files["nuget/" + nuget] = data
        if library != "Generation":
            npm = f"mihosoft-vmf-{library.lower()}-{version}.tgz"
            wheel = f"mihosoft_vmf_{library.lower()}-{version.replace('-SNAPSHOT', '.dev0')}-py3-none-any.whl"
            files["npm/" + npm] = (build / folder / npm).read_bytes()
            files["python/" + wheel] = (build / folder / wheel).read_bytes()

    package = args.output / ".vmf" / f"vmf-{version}-{revision[:8]}.zip"
    package.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(package, "w") as archive:
        hashes = []
        for name, data in sorted(files.items()):
            hashes.append(hashlib.sha256(data).hexdigest() + "  " + name)
            archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)
        archive.writestr(ZipInfo("SHA256SUMS"), "\n".join(hashes) + "\n")
        archive.writestr(ZipInfo("REVISION"), revision + "\n")
    digest = hashlib.sha256(package.read_bytes()).hexdigest()
    pin = args.output / "config/vmf.sha256"
    pin.parent.mkdir(parents=True, exist_ok=True)
    pin.write_text(digest + "\n", encoding="ascii")
    print(f"Built {package.name} from {revision} with SHA-256 {digest}")


if __name__ == "__main__":
    main()
