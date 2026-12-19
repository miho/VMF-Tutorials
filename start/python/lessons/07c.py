import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track

a = Track(title="Dusk")
b = Track(title="Dusk")
print("Same object:", a is b)
print("Same content:", a.content_equals(b))
