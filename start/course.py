"""Read the playlist course once for both the offline reader and the example checks."""
from dataclasses import dataclass
from pathlib import Path
import re

LANGUAGES = {"java": "Java", "csharp": "C#", "typescript": "TypeScript", "python": "Python"}
ROOT = Path(__file__).resolve().parents[1]
INDEX = (ROOT / "README.md").read_text(encoding="utf-8")


@dataclass(frozen=True)
class Lesson:
    number: str
    title: str
    section: str
    guides: dict[str, Path]


def playlist_lessons():
    course = INDEX.split("## Playlist lessons\n", 1)[1].split("\n## ", 1)[0]
    section = ""
    previous = ""
    for line in course.splitlines():
        if line.startswith("### "):
            section = line[4:]
        row = re.fullmatch(r"\| (\d{2}[a-z]?) · ([^|]+?) \| (.+) \|", line)
        if not row:
            continue
        number, title, links = row.groups()
        paths = dict(re.findall(r"\[([^\]]+)\]\((start/[^)]+\.md)\)", links))
        if not section or number <= previous or set(paths) != set(LANGUAGES.values()):
            raise ValueError(f"Check section, order and language links for lesson {number}")
        previous = number
        yield Lesson(number, title, section, {lang: ROOT / paths[name] for lang, name in LANGUAGES.items()})


LESSONS = list(playlist_lessons())
