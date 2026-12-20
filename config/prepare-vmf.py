"""Prepare the local VMF development packages used by the session lessons."""
import argparse
import os
from pathlib import Path
import subprocess


ROOT = Path(__file__).resolve().parents[1]
VMF = ROOT.parent / "VMF"
PACKAGES = {
    "java": [],
    "csharp": [":vmf:packCSharpGeneration", ":vmf:packCSharpRuntime", ":vmf:packCSharpSync"],
    "typescript": [":vmf:packTypeScriptSync"],
    "python": [":vmf:packPythonSync"],
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", choices=[*PACKAGES, "all"])
    target = parser.parse_args().target
    if not (VMF / "targets/java/runtime/src/main/java/eu/mihosoft/vmf/runtime/core/UndoHistory.java").is_file():
        parser.error(f"Place the VMF checkout with UndoHistory.open in {VMF}")
    wrapper = [str(VMF / "gradlew.bat")] if os.name == "nt" else ["sh", "./gradlew"]
    packages = [task for language, tasks in PACKAGES.items()
                if target in ("all", language) for task in tasks]
    subprocess.run([*wrapper, "publishToMavenLocal", *packages], cwd=VMF, check=True)
    for module in ("jackson", "protobuf"):
        subprocess.run([*wrapper, "-p", f"targets/java/{module}", "publishToMavenLocal"], cwd=VMF, check=True)


if __name__ == "__main__":
    main()
