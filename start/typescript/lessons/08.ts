import { Author, Book, ModelSnapshot, Review } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial03c/model.g.js";

const ada = Object.assign(new Author(), { name: "Ada" });
const review = Object.assign(new Review(), { headline: "A fresh look", quotedAuthor: ada });
const book = Object.assign(new Book(), { title: "My Book" });
book.authors.add(ada);
book.reviews.add(review);

console.log("Ada wrote:", ada.books.at(0)!.title);
for (const use of ModelSnapshot.findUsages(book, ada)) {
    const owner = use.owner instanceof Review ? use.owner.headline : book.title;
    const slot = use.position === undefined ? "" : `[${use.position}]`;
    console.log(`${owner}: ${use.property.name}${slot}`);
}
