"""Run one native VMF example. The child process does all model and journal work."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
GENERATED = HERE / "build/generated-src"
LANGUAGES = {"java": "Java", "csharp": "C#", "typescript": "TypeScript", "python": "Python"}


def run(*args, **kwargs):
    subprocess.run(args, cwd=HERE, check=True, **kwargs)


def runtime_wheel():
    properties = (ROOT / "config/common.properties").read_text().splitlines()
    version = next(line.split("=", 1)[1] for line in properties if line.startswith("vmf.version="))
    folder = HERE / "build/python"
    wheel = folder / f"mihosoft_vmf_runtime-{version}-py3-none-any.whl"
    if not wheel.exists():
        run(sys.executable, "-m", "pip", "download", "--no-deps", "--only-binary=:all:",
            "--dest", folder, f"mihosoft-vmf-runtime=={version}")
    return wheel


def prepare(language):
    gradle = [ROOT / "start/gradlew.bat"] if os.name == "nt" else ["sh", ROOT / "start/gradlew"]
    if language == "java":
        run(*gradle, "-q", "installDist")
        return ["java", "-cp", "build/install/vmf-replay/lib/*", "Replay"]
    # The downloadable project includes generated sources. In a checkout always regenerate.
    if not (ROOT / "Replay.html").exists() or not (GENERATED / f"vmf-main-{language}").exists():
        run(*gradle, "-q", "vmfGenModelSources")
    if language == "python":
        wheel = runtime_wheel()
        os.environ["PYTHONPATH"] = os.pathsep.join(map(str, [wheel, GENERATED / "vmf-main-python"]))
        return [sys.executable, "-sS", "python/replay.py"]
    if language == "csharp":
        run("dotnet", "build", "csharp", "-c", "Release", "--nologo")
        return ["dotnet", "csharp/bin/Release/net10.0/Replay.dll"]
    npm = "npm.cmd" if os.name == "nt" else "npm"
    run(npm, "ci", "--ignore-scripts", "--no-audit", "--no-fund")
    run(npm, "run", "build")
    return ["node", "build/js/typescript/replay.js"]


def recording(path):
    if path.stat().st_size > 2_000_000:
        raise ValueError("The editor accepts files up to 2 MB.")
    data = json.loads(path.read_text(encoding="utf-8"))
    if data.get("format") == "vmf-flow-recording" and data.get("version") != 2:
        raise ValueError("Unsupported recording version. Save a version 2 recording in Replay.")
    if (data.get("format") != "vmf-flow-recording"
            or not isinstance(data.get("frames"), list) or not isinstance(data.get("checkpointId"), str)
            or not isinstance(data.get("checkpoint"), dict)):
        raise ValueError("Use Journal → Save recording in Replay to create the input file.")
    for i, frame in enumerate(data["frames"]):
        if not isinstance(frame.get("label"), str) or len(frame["journal"]["transactions"]) != 1:
            raise ValueError(f"Expected a label and one transaction in frame {i + 1}.")
    return data


def main():
    parser = argparse.ArgumentParser(description="Replay a recording and append one move and rename.")
    parser.add_argument("language", choices=LANGUAGES)
    parser.add_argument("input", type=Path, nargs="?", default=HERE / "article.json")
    parser.add_argument("output", type=Path, nargs="?")
    parser.add_argument("--name", help="New name of the first step")
    args = parser.parse_args()
    title = LANGUAGES[args.language]
    name = args.name if args.name is not None else f"Edited in {title}"
    if not name.strip() or len(name.encode("utf-16-le")) > 80:
        parser.error("Choose a nonempty name of up to 40 characters.")
    source = args.input.resolve()
    target = (args.output or Path(f"from-{args.language}.json")).resolve()
    if source == target:
        parser.error("Choose a different output file to keep the original recording.")
    original = recording(source)
    command = prepare(args.language)
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        result = Path(tmp) / "recording.json"
        run(*command, source, result, name)
        updated = recording(result)
        frames = updated["frames"]
        if (len(frames) != len(original["frames"]) + 1 or frames[:-1] != original["frames"]
                or updated["checkpoint"] != original["checkpoint"]
                or updated["checkpointId"] != original["checkpointId"]):
            raise ValueError("The recording did not preserve the original checkpoint and frames.")
        result.replace(target)
    print(f"{title} replayed {len(frames) - 1} frames and added frame {len(frames)}. Open {target} in Replay.")


if __name__ == "__main__":
    main()
