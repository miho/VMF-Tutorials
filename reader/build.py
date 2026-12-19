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
LESSONS = re.findall(r"\[([0-9]+b?) · ([^\]]+)\]\((VMF-Tutorial-[^)]+\.md)\)", INDEX)
PAGES = {ROOT / "README.md": "home", ROOT / "start/README.md": "playlist"}
PAGES.update({ROOT / f"start/{name}/README.md": name for name in LANGUAGES})
PAGES.update({ROOT / path: number for number, _, path in LESSONS})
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
    if key in LANGUAGES:
        heading += '<nav class="tabs" aria-label="Switch language">' + "".join(
            f'<a href="#{lang}"' + (' aria-current="page"' if key == lang else '') + f'>{name}</a>'
            for lang, name in LANGUAGES.items()) + '</nav>'
    return heading + body


def nav():
    yield '<a href="#home">Overview</a>'
    yield '<h2>First project</h2><a href="#playlist">The playlist model</a>'
    for lang, name in LANGUAGES.items():
        yield f'<a href="#{lang}"><i class="{lang}"></i>{name}</a>'
    yield '<h2>Java lessons</h2>'
    for number, label, _ in LESSONS:
        yield f'<a href="#{number}"><span>{number}</span> {escape(label)}</a>'


def build():
    if set(ROOT.glob("VMF-Tutorial-*/README.md")) - PAGES.keys():
        raise ValueError("A numbered tutorial is missing from the index")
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
    page = template.replace("@VERSION@", VERSION).replace("@NAV@", "\n".join(nav()))
    output = ROOT / "build/VMF-Tutorials.html"
    output.parent.mkdir(exist_ok=True)
    output.write_text(page.replace("@PAGES@", "\n".join(parts)), encoding="utf-8")
    print(f"{output} ({len(bodies)} pages, {len(SOURCES)} source files)")


if __name__ == "__main__":
    build()
