const path = require("path");

require("dotenv").config({
  path: path.resolve(
    __dirname,
    "../.env"
  )
});

const connectDB =
  require("../src/config/db");

const Book =
  require("../src/models/Book");

const {
  searchBooks,
  getCoverUrl
} = require("../src/services/openLibrary");


const importBooks = async () => {
  try {
    await connectDB();

    console.log(
      "Searching Open Library..."
    );

    const data =
      await searchBooks({
        query:
          "fiction",
        limit: 20
      });

    const books =
      data.docs || [];

    console.log(
      `Found ${books.length} books`
    );

    let imported = 0;
    let skipped = 0;

    for (const book of books) {

      const title =
        book.title?.trim();

      const author =
        book.author_name?.[0] ||
        "Unknown Author";

      const isbn =
        book.isbn?.[0];

      if (!title || !isbn) {
        skipped++;
        continue;
      }

      const existing =
        await Book.findOne({
          isbn
        });

      if (existing) {
        skipped++;

        console.log(
          `Skipped: ${title}`
        );

        continue;
      }

      await Book.create({
        title,
        author,

        price: 499,

        genre:
          book.subject?.[0] ||
          "Fiction",

        stock: 10,

        isbn,

        description:
          `Published in ${
            book.first_publish_year ||
            "unknown year"
          }. Imported from Open Library.`,

        imageUrl:
          getCoverUrl(
            book.cover_i
          )
      });

      imported++;

      console.log(
        `Imported: ${title}`
      );
    }

    console.log("");
    console.log(
      `Imported: ${imported}`
    );

    console.log(
      `Skipped: ${skipped}`
    );

    process.exit(0);

  } catch (error) {

    console.error(
      "Import failed:"
    );

    console.error(error);

    process.exit(1);
  }
};

importBooks();