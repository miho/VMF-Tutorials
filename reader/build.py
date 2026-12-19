"""Bundle the Markdown lessons, local diagrams and linked examples for offline reading."""
import base64
import re
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

from markdown import markdown
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name, get_lexer_for_filename
from pygments.lexers.special import TextLexer
from pygments.util import ClassNotFound

ROOT = Path(__file__).resolve().parents[1]
INDEX = (ROOT / "README.md").read_text(encoding="utf-8")
VERSION = re.search(r"^vmf.version=(.+)$", (ROOT / "config/common.properties").read_text(), re.M)[1]
LANGUAGES = {"java": "Java", "csharp": "C#", "typescript": "TypeScript", "python": "Python"}
TOPICS = {"edit": "Batch edits", "sync": "Sync two playlists"}
PREFIXES = {"java": "java", "csharp": "cs", "typescript": "ts", "python": "py"}
JAVA = re.findall(r"\[([0-9]+b?) · ([^\]]+)\]\((VMF-Tutorial-[^)]+\.md)\)", INDEX)
LESSONS = re.findall(r"^\| (\d+) · ([^|]+?) \| (.+) \|$", INDEX, re.M)
PAGES = {ROOT / "README.md": "home", ROOT / "start/README.md": "playlist"}
SWITCHES = {}


def register_group(paths, keys):
    """Keep the other three versions of each page one click away."""
    for language, key in keys.items():
        PAGES[ROOT / paths[language]] = key
        SWITCHES[key] = keys


register_group({lang: f"start/{lang}/README.md" for lang in LANGUAGES}, {lang: lang for lang in LANGUAGES})
for topic in TOPICS:
    register_group({lang: f"start/{lang}/{topic}.md" for lang in LANGUAGES},
                   {lang: f"{topic}-{lang}" for lang in LANGUAGES})
for number, title, links in LESSONS:
    guides = dict(re.findall(r"\[([^\]]+)\]\(([^)]+\.md)\)", links))
    if set(guides) != set(LANGUAGES.values()):
        raise ValueError(f"Expected all four languages in lesson {number}")
    register_group({lang: guides[name] for lang, name in LANGUAGES.items()},
                   {lang: f"{prefix}-{number}" for lang, prefix in PREFIXES.items()})
for number, _, path in JAVA:
    PAGES[ROOT / path] = number
SOURCES = {}
ANCHORS = set()


def snippet(label, code, lexer):
    body = highlight(code, lexer, HtmlFormatter(nowrap=True)).rstrip()
    return (f'<div class="snippet"><div class="bar"><span>{escape(label)}</span>'
            f'<button type="button" class="copy">Copy</button></div><pre><code>{body}</code></pre></div>')


def code_block(match):
    lang, code = match.groups()
    names = {**LANGUAGES, "text": "Output", "sh": "Shell", "powershell": "PowerShell",
             "groovy": "Gradle", "json": "JSON"}
    return snippet(names.get(lang, lang), code, get_lexer_by_name(lang))


def link(page, match):
    target = urlsplit(match[1])
    if target.scheme in ("https", "http"):
        return match[0] + ' target="_blank" rel="noopener"'
    path = (page.parent / target.path).resolve() if target.path else page
    path.relative_to(ROOT)
    if not path.is_file():
        raise ValueError(f"{page} links to missing {path}")
    if path.suffix == ".md":
        key = PAGES[path]
        if target.fragment:
            ANCHORS.add((key, target.fragment))
            key += "/" + target.fragment
        return f'href="#{key}"'
    if path not in SOURCES:
        SOURCES[path] = "file-" + str(len(SOURCES))
    return f'href="#{SOURCES[path]}" data-source="{SOURCES[path]}"'


def image(page, match):
    path = (page.parent / match[1]).resolve()
    path.relative_to(ROOT)
    data = base64.b64encode(path.read_bytes()).decode()
    return f'src="data:image/svg+xml;base64,{data}"'


def render(path, key):
    title, navigation, content = path.read_text(encoding="utf-8").split("\n\n", 2)
    # Each guide opens with navigation for GitHub. The reader has its own menu.
    if not navigation.startswith("["):
        raise ValueError(f"Expected a navigation paragraph in {path}")
    title = title.removeprefix("# ").removeprefix(f"Tutorial {key} · ")
    content = re.sub(r"^```(\w+)\n(.*?)^```$", code_block, content, flags=re.M | re.S)
    body = markdown(content, extensions=["tables", "toc"])
    body = re.sub(r'href="([^"]+)"', lambda m: link(path, m), body)
    body = re.sub(r'src="([^"]+)"', lambda m: image(path, m), body)
    body = body.replace("<table>", '<div class="table"><table>').replace("</table>", "</table></div>")
    style = ' class="visually-hidden"' if key == "home" else ""
    heading = f"<h1{style}>{escape(title)}</h1>"
    if key in SWITCHES:
        heading += '<nav class="tabs" aria-label="Switch language">' + "".join(
            f'<a href="#{route}"' + (' aria-current="page"' if key == route else '') + f'>{LANGUAGES[lang]}</a>'
            for lang, route in SWITCHES[key].items()) + '</nav>'
    return heading + body


def nav():
    yield '<a href="#home">Overview</a>'
    yield '<a href="#playlist">The playlist model</a>'
    yield f'<details><summary>Java in depth <small>{len(JAVA)}</small></summary>'
    for number, label, _ in JAVA:
        yield (f'<a href="#{number}" data-lang="java" data-label="Java in depth" '
               f'data-deep="{number}"><span>{number}</span> {escape(label)}</a>')
    yield '</details>'
    yield '<h2>Language</h2><div class="courses" role="group" aria-label="Choose a language">'
    for lang, name in LANGUAGES.items():
        yield f'<button type="button" data-course="{lang}"><i class="{lang}"></i>{name}</button>'
    yield '</div>'
    for lang, name in LANGUAGES.items():
        yield f'<a href="#{lang}" data-lang="{lang}" data-label="{name}" data-guide>{name} setup</a>'
    for topic, label in TOPICS.items():
        for lang, name in LANGUAGES.items():
            yield (f'<a href="#{topic}-{lang}" data-lang="{lang}" data-label="{name}" '
                   f'data-topic="{topic}">{label}</a>')
    yield f'<h2>Playlist lessons · {len(LESSONS)}</h2>'
    for number, label, _ in LESSONS:
        for lang, name in LANGUAGES.items():
            yield (f'<a href="#{PREFIXES[lang]}-{number}" data-lang="{lang}" data-label="{name}" '
                   f'data-lesson="{number}"><span>{number}</span> {escape(label)}</a>')


def build():
    guides = set(ROOT.glob("VMF-Tutorial-*/*.md")) | set(ROOT.glob("start/lessons/*.md"))
    for lang in LANGUAGES:
        guides.update((ROOT / "start" / lang).glob("lessons/*.md"))
    missing = guides - PAGES.keys()
    expected = 2 + len(JAVA) + len(LANGUAGES) * (1 + len(TOPICS) + len(LESSONS))
    if missing or not JAVA or not LESSONS or len(set(PAGES.values())) != expected:
        raise ValueError(f"Check the tutorial index for duplicate numbers or missing lessons: {missing}")
    bodies = {key: render(path, key) for path, key in PAGES.items()}
    for key, fragment in ANCHORS:
        if f'id="{fragment}"' not in bodies[key]:
            raise ValueError(f"Unknown heading {key}/{fragment}")
    parts = [f'<template id="page-{key}">{body}</template>' for key, body in bodies.items()]
    for path, key in SOURCES.items():
        try:
            lexer = get_lexer_for_filename(path.name)
        except ClassNotFound:
            lexer = TextLexer()
        view = snippet(path.name, path.read_text(encoding="utf-8"), lexer)
        parts.append(f'<template id="{key}">{view}</template>')
    template = (ROOT / "reader/template.html").read_text(encoding="utf-8")
    icon = base64.b64encode((ROOT / "resources/img/vrl-icon.png").read_bytes()).decode()
    page = template.replace("@VERSION@", VERSION).replace("@NAV@", "\n".join(nav())).replace("@ICON@", icon)
    output = ROOT / "build/VMF-Tutorials.html"
    output.parent.mkdir(exist_ok=True)
    output.write_text(page.replace("@PAGES@", "\n".join(parts)), encoding="utf-8")
    print(f"{output} ({len(bodies)} pages, {len(SOURCES)} source files)")


if __name__ == "__main__":
    build()
