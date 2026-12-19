import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track

dusk = Track(id="t2", title="Dusk")
view = dusk.as_read_only()
copy = dusk.deep_copy()
print("Same content:", dusk.content_equals(copy))
dusk.title = "Afterglow"
print(f"View: {view.title}, copy: {copy.title}")
