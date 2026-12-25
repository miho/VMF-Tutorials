"""Build the small source download for the Replay lesson and GitHub Pages."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

from run import runtime_wheel

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
wheel = runtime_wheel()
output = ROOT / "build/VMF-Replay.zip"
output.parent.mkdir(exist_ok=True)
with ZipFile(output, "w", compression=ZIP_DEFLATED) as package:
    package.write(HERE / "README.md", "README.md")
    package.write(ROOT / "editor/build/replay/index.html", "Replay.html")
    with ZipFile(wheel) as runtime:
        license_file, = (name for name in runtime.namelist() if name.endswith(".dist-info/LICENSE"))
        package.writestr("LICENSE", runtime.read(license_file))
    for path in [wheel, ROOT / "config/common.properties", ROOT / "config/tutorial.settings.gradle", ROOT / "start/gradlew", ROOT / "start/gradlew.bat",
                 ROOT / "start/gradle/wrapper/gradle-wrapper.jar", ROOT / "start/gradle/wrapper/gradle-wrapper.properties",
                 ROOT / "editor/src/main/vmf/flow/vmfmodel/Diagram.java"]:
        package.write(path, path.relative_to(ROOT))
    for name in ("run.py", "article.json", "build.gradle", "settings.gradle", "package.json", "package-lock.json",
                 "java/Replay.java", "csharp/Program.cs", "csharp/Replay.csproj",
                 "python/replay.py", "typescript/replay.ts", "typescript/tsconfig.json",
                 "build/generated-src/vmf-main-python/flow/model.py",
                 "build/generated-src/vmf-main-csharp/Flow/Model.g.cs",
                 "build/generated-src/vmf-main-typescript/flow/model.g.ts"):
        package.write(HERE / name, "replay/" + name)
print(output)
