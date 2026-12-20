# Your first playlist in Python

[All guides](../README.md) · [Java](../java/README.md) · [C#](../csharp/README.md) · [TypeScript](../typescript/README.md) · **Python**

Create two tracks, save a selection and check that it still points to the second track after loading. [Shared model](../src/main/vmf/radio/vmfmodel/Playlist.java) · [Full program](main.py)

[Build a track](lessons/01.md) · [Batch edits](edit.md) · [Sync an outline](sync.md)

## Run the player

[Prepare the local VMF snapshot](../../README.md#vmf-versions) once for this language.

Use **JDK 21** for generation and **Python 3.10+** with pip and venv for the player. The [requirements file](requirements.txt) pins `mihosoft-vmf-runtime` 0.6.1.dev0. The commands call the virtual environment directly.

From the root of [VMF-Tutorials](../../README.md), open `start`.

**macOS or Linux**

```sh
cd start
sh gradlew vmfGenModelSources
python3 -m venv .venv
.venv/bin/python -m pip install -r python/requirements.txt
.venv/bin/python python/main.py
```

**Windows PowerShell**

```powershell
cd start
.\gradlew.bat vmfGenModelSources
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r python/requirements.txt
.\.venv\Scripts\python.exe python/main.py
```

Look for `Now playing: Dusk` and the new file `build/python.json`.

[main.py](main.py) adds `build/generated-src/vmf-main-python` to its import path and imports `ModelSnapshot`, `Playlist` and `Track` from `radio.model`. After editing the player, rerun just the last command.

## Build the playlist

The generated constructors accept keyword arguments. Supply a list of tracks and use `current_track` for the model property `currentTrack`.

```python
daybreak = Track(id="t1", title="Daybreak")
dusk = Track(id="t2", title="Dusk")
playlist = Playlist(tracks=[daybreak, dusk])
playlist.current_track = dusk
```

The constructor adds each track to a managed collection. It sets `dusk.playlist` to the owner, so `dusk.playlist is playlist` is true.

## Save and reopen

Use the generated `ModelSnapshot` class for the JSON and `pathlib.Path` for the file. Pass the `Playlist` class so the reader can restore the model and its links.

```python
output = Path("build/python.json")
output.write_text(ModelSnapshot.write(playlist), encoding="utf-8")

input_file = Path(sys.argv[1]) if len(sys.argv) > 1 else output
restored = ModelSnapshot.read(input_file.read_text(encoding="utf-8"), Playlist)
```

In the file, `"currentTrack":"t2"` refers to the track with `"id":"t2"`. `restored.current_track is restored.tracks.at(1)` checks object identity. The player also checks the track's owner. The JSON key stays `currentTrack` so other languages can read it.

## Try an edit

Add these lines at the end of the program, after the identity check. Run it again.

```python
current.title = "Afterglow"
print(restored.tracks.at(1).title)
```

The second line prints `Afterglow`. You edited the selection and read the change through the list. The file still says `Dusk` because the player saved it before the edit.

[Build a track](lessons/01.md) · [Exchange a playlist](../README.md#exchange-a-playlist) · [Explore the Python API](https://github.com/miho/VMF/blob/v0.6.0/docs/targets/python.md)
