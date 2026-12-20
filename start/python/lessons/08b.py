import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "build/generated-src/vmf-main-python"))
from eu.mihosoft.vmf.tutorial03d.model import Author, Book, ModelSnapshot, Review

ada, lin = Author(name="Ada"), Author(name="Lin")
review = Review(headline="A fresh look", quoted_author=ada)
book = Book(title="My Book", authors=[ada, lin], reviews=[review])

with ModelSnapshot.index_references(book) as index:
    def show(author):
        names = [use.property.name for use in index.find_usages(author)]
        print(f"{author.name}: [{', '.join(names)}]")

    show(ada)
    show(lin)
    review.quoted_author = lin
    print("Quote credited to", review.quoted_author.name)
    show(ada)
    show(lin)
