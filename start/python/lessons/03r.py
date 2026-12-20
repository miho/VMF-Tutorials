import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial03b.model import Author, Book

book = Book(title="My Book")
ada = Author(name="Ada", books=[book])
lin = Author(name="Lin", books=[book])

print(", ".join(a.name for a in book.authors))
lin.books.remove(book)
print(", ".join(a.name for a in book.authors))
