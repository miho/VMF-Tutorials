import { Author, Book } from "../../build/generated-src/vmf-main-typescript/eu/mihosoft/vmf/tutorial03b/model.g.js";

const book = Object.assign(new Book(), { title: "My Book" });
const ada = Object.assign(new Author(), { name: "Ada" });
const lin = Object.assign(new Author(), { name: "Lin" });
ada.books.add(book);
lin.books.add(book);

const show = () => console.log([...book.authors].map(a => a.name).join(", "));
show();
lin.books.remove(book);
show();
