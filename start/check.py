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


def check_snippet(path, language):
    guide = path.read_text(encoding="utf-8")
    block = re.search(rf"```{language}\n(.*?)\n```", guide, re.S)
    links = re.findall(r"\]\(([^()]+\.(?:java|cs|py|ts))\)", guide)
    if not block or not links:
        raise ValueError(f"{path} needs a {language} snippet and a source link")

    def lines(text):
        return "\n".join(line if language == "python" else line.strip()
                         for line in text.splitlines() if line.strip())

    for link in links:
        source = path.parent / link
        if lines(block[1]) in lines(source.read_text(encoding="utf-8")):
            return source
    raise ValueError(f"The snippet in {path} differs from the linked source files")


def check_protobuf(readers):
    # Each example selects a distinct track, so ignoring the input file fails.
    titles = {"java": "Dusk", "csharp": "Daybreak", "typescript": "Midnight", "python": "Noon"}
    for writer, title in titles.items():
        for command in readers.values():
            expect([*command, f"build/{writer}.pb"], f"Protobuf: {title}")
        print(f"All four targets read the {writer} Protobuf snapshot")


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

    # The four columns for a lesson share a number. The original C# pages use names.
    index = Path("../README.md").read_text(encoding="utf-8")
    lessons = re.findall(r"^\| (\d+) · [^|]+ \| .*?\[C#\]\(start/(lessons/\w+\.md)\)", index, re.M)
    if [number for number, _ in lessons] != [f"{i:02}" for i in range(1, 13)]:
        raise ValueError("Expected playlist lessons 01 through 12 in order")
    for number, csharp_path in lessons:
        guides = {lang: Path(lang, "lessons", f"{number}.md") for lang in ("java", "typescript", "python")}
        guides["csharp"] = Path(csharp_path)
        sources = {lang: check_snippet(path, lang) for lang, path in guides.items()}
        java_class = sources["java"].resolve().relative_to(Path("java").resolve()).with_suffix("")
        commands = {
            "java": [*java, ".".join(java_class.parts)],
            "csharp": [*csharp, number],
            "typescript": ["node", str(Path("build/js") / sources["typescript"].with_suffix(".js"))],
            "python": [sys.executable, str(sources["python"])],
        }
        for lang, command in commands.items():
            expect(command, documented_output(guides[lang]))
        print(f"Lesson {number} passed on all four targets")
        if number == "12":
            check_protobuf(commands)


if __name__ == "__main__":
    check_versions()
    check_snapshots()
    check_lessons()
