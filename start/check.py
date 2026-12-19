"""Run the playlist lessons and cross-language checks from start/."""
import json
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path


def check_versions():
    properties = Path("../config/common.properties").read_text().splitlines()
    version = next(line.split("=", 1)[1] for line in properties if line.startswith("vmf.version="))

    def require(source, value, expected):
        if value != expected:
            raise ValueError(f"{source} has {value}, expected {expected}")

    require("Maven", ET.parse("../VMF-Tutorial-16/pom.xml").findtext(".//{*}vmf.version"), version)
    require("MSBuild", ET.parse("msbuild/Radio/Radio.csproj").findtext(".//VmfGeneratorVersion"), version)
    for project in ("csharp/Playlist.csproj", "lessons/Lessons.csproj"):
        pins = {pkg.get("Include"): pkg.get("Version") for pkg in ET.parse(project).iter("PackageReference")}
        require(project, pins.get("Mihosoft.Vmf.Runtime"), f"[{version}]")
        if project.startswith("lessons"):
            require(project, pins.get("Mihosoft.Vmf.Sync"), f"[{version}]")
    npm = json.loads(Path("package.json").read_text())["dependencies"]
    python = Path("python/requirements.txt").read_text().splitlines()
    for package in ("runtime", "sync"):
        require("npm", npm.get(f"@mihosoft/vmf-{package}"), version)
        if f"mihosoft-vmf-{package}=={version}" not in python:
            raise ValueError(f"Pin Python {package} to {version}")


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


def expect(command, expected):
    output = subprocess.check_output(command, text=True).strip()
    if output != expected:
        raise ValueError(f"{command} printed {output!r}, expected {expected!r}")


def documented_output(path):
    guide = Path(path).read_text(encoding="utf-8")
    match = re.search(r"```text\n(.*?)\n```", guide, re.S)
    if not match:
        raise ValueError(f"{path} needs an expected output block")
    return match[1]


def check_lessons():
    java = ["java", "-cp", "build/install/vmf-playlist/lib/*"]
    csharp = ["dotnet", "lessons/bin/Debug/net10.0/Lessons.dll"]
    expect(["dotnet", "msbuild/Player/bin/Debug/net10.0/Player.dll"], "Now playing: Dusk")
    for topic, main in [("edit", "Edit"), ("sync", "SyncPlaylists")]:
        commands = {
            "java": [*java, main],
            "csharp": [*csharp, topic],
            "typescript": ["node", f"build/js/typescript/{topic}.js"],
            "python": [sys.executable, f"python/{topic}.py"],
        }
        for language, command in commands.items():
            expect(command, documented_output(f"{language}/{topic}.md"))
        print(f"{topic} passed on all four targets")

    # Run every indexed lesson against the output printed in its Markdown guide.
    index = Path("../README.md").read_text(encoding="utf-8")
    lessons = re.findall(r"\[(\d+) · [^\]]+\]\(start/(lessons/[^)]+\.md)\)", index)
    if not lessons:
        raise ValueError("Missing C# lessons")
    for number, path in lessons:
        expect([*csharp, number], documented_output(path))
        print(f"C# {number} passed")

    expect([*java, "Protobuf"], "Protobuf: Dusk")
    expect([*csharp, "12", "build/java.pb"], "Protobuf: Dusk")
    expect([*java, "Protobuf", "build/csharp.pb"], "Protobuf: Daybreak")
    print("Java and C# exchanged Protobuf snapshots")


if __name__ == "__main__":
    check_versions()
    check_snapshots()
    check_lessons()
