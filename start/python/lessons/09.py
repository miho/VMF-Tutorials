import sys
from pathlib import Path

from vmf_runtime import model_type_of

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track

declaration = model_type_of(Track)
track = declaration.new_builder().with_value("title", "Dusk").build()
print(track.title)
