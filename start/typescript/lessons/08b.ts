import { Author, Book, ModelSnapshot, Review } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial03d/model.g.js";

const ada = Object.assign(new Author(), { name: "Ada" });
const lin = Object.assign(new Author(), { name: "Lin" });
const review = Object.assign(new Review(), { headline: "A fresh look", quotedAuthor: ada });
const book = Object.assign(new Book(), { title: "My Book" });
book.authors.add(ada);
book.authors.add(lin);
book.reviews.add(review);

const index = ModelSnapshot.indexReferences(book);
function show(author: Author) {
    const names = index.findUsages(author).map(use => use.property.name);
    console.log(`${author.name}: [${names.join(", ")}]`);
}
try {
    show(ada);
    show(lin);
    review.quotedAuthor = lin;
    console.log("Quote credited to", review.quotedAuthor.name);
    show(ada);
    show(lin);
} finally {
    index.close();
}
