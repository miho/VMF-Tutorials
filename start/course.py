"""One topic list for the offline reader and the runnable examples."""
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


def topics():
    course = INDEX.split("## Topics\n", 1)[1].split("\n## ", 1)[0]
    section = ""
    seen = set()
    for line in course.splitlines():
        if line.startswith("### "):
            section = line[4:]
        row = re.fullmatch(r"\| ([^|]+?) \| (\[.+) \|", line)
        if not row:
            continue
        title, links = row.groups()
        paths = re.findall(r"\[([^\]]+)\]\(([^)]+\.md)\)", links)
        if not section or [name for name, _ in paths] != list(LANGUAGES.values()):
            raise ValueError(f"Check the section and language links for {title}")
        guides = {lang: ROOT / path for lang, (_, path) in zip(LANGUAGES, paths)}
        # Keep the existing command and bookmark IDs independent of reading order.
        stem = guides["typescript"].stem
        number = {"edit": "04b", "sync": "13"}.get(stem, stem)
        if number in seen or title in seen or guides["python"].stem != stem:
            raise ValueError(f"Duplicate or mismatched topic {number} ({title})")
        seen.update((number, title))
        yield Lesson(number, title, section, guides)


LESSONS = list(topics())
