import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from radio.model import Track, TrackProperties

dusk = Track(title="Dusk")


def show_title(change):
    print(change.old_value, "->", change.new_value)


stop = TrackProperties.title.subscribe(dusk, show_title)
try:
    dusk.title = "Afterglow"
finally:
    stop()
dusk.title = "Night"
