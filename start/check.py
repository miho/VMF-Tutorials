"""Check the four built examples and every writer/reader pair from start/."""
import json
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path


def check_versions():
    properties = Path("../config/common.properties").read_text().splitlines()
    version = next(line.split("=", 1)[1] for line in properties if line.startswith("vmf.version="))
    pins = {
        "Maven": ET.parse("../VMF-Tutorial-16/pom.xml").findtext(".//{*}vmf.version"),
        "NuGet": ET.parse("csharp/Playlist.csproj").find(
            ".//PackageReference[@Include='Mihosoft.Vmf.Runtime']").get("Version"),
        "npm": json.loads(Path("package.json").read_text())["dependencies"]["@mihosoft/vmf-runtime"],
        "PyPI": Path("python/requirements.txt").read_text().strip(),
    }
    expected = {"Maven": version, "NuGet": f"[{version}]", "npm": version,
                "PyPI": f"mihosoft-vmf-runtime=={version}"}
    for source, value in pins.items():
        if value != expected[source]:
            raise ValueError(f"{source} has {value}, expected {expected[source]}")


def check_snapshots():
    readers = {
        "java": ["java", "-cp", "build/install/vmf-playlist/lib/*", "Main"],
        "csharp": ["dotnet", "csharp/bin/Debug/net10.0/Playlist.dll"],
        "typescript": ["node", "build/js/typescript/main.js"],
        "python": [sys.executable, "python/main.py"],
    }
    expected = {
        "currentTrack": "t2",
        "tracks": [{"id": "t1", "title": "Daybreak"}, {"id": "t2", "title": "Dusk"}],
    }
    exchange = Path("build/exchange.json")
    for writer in readers:
        document = Path(f"build/{writer}.json").read_text(encoding="utf-8")
        if json.loads(document) != expected:
            raise ValueError(f"Unexpected {writer} snapshot: {document}")
        for reader, command in readers.items():
            # A unique title catches readers that silently reload their own file.
            title = f"{writer} to {reader}"
            exchange.write_text(document.replace('"Dusk"', json.dumps(title)), encoding="utf-8")
            output = subprocess.check_output([*command, str(exchange)], text=True)
            if output.strip() != f"Now playing: {title}":
                raise ValueError(f"Failed {title}: {output}")
            print(output.strip())


if __name__ == "__main__":
    check_versions()
    check_snapshots()
