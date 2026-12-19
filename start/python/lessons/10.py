import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track

track = Track(title="")
issue, = track.validate()
print(issue.model_path, issue.model_code)
track.title = "Dusk"
print("Issues:", len(track.validate()))
