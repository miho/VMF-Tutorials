import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial03c.model import Author, Book, ModelSnapshot, Review

ada = Author(name="Ada")
review = Review(headline="A fresh look", quoted_author=ada)
book = Book(title="My Book", authors=[ada], reviews=[review])

print("Ada wrote:", ada.books[0].title)
for use in ModelSnapshot.find_usages(book, ada):
    owner = use.owner.headline if isinstance(use.owner, Review) else book.title
    slot = "" if use.position is None else f"[{use.position}]"
    print(f"{owner}: {use.property.name}{slot}")
