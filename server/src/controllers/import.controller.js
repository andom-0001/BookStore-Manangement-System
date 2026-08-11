const {
  searchBooks,
  getCoverUrl
} = require("../services/openLibrary");

const Book = require("../models/Book");

const importBooks = async (req, res) => {
  try {
    const {
      query = "fiction",
      limit = 10
    } = req.body;

    const data = await searchBooks({
      query,
      limit: Math.min(Number(limit), 40)
    });

    const books = data.docs || [];

    let imported = 0;
    let skipped = 0;

    for (const item of books) {
      const title = item.title?.trim();
      const author =
        item.author_name?.[0] ||
        "Unknown Author";

      const isbn = item.isbn?.[0];

      if (!title || !isbn) {
        skipped++;
        continue;
      }

      const existing = await Book.findOne({
        isbn
      });

      if (existing) {
        skipped++;
        continue;
      }

      await Book.create({
        title,
        author,
        price: 499,
        genre:
          item.subject?.[0] ||
          query,
        stock: 10,
        isbn,
        description:
          `Published in ${
            item.first_publish_year ||
            "unknown year"
          }.`,
        imageUrl:
          getCoverUrl(item.cover_i)
      });

      imported++;
    }

    res.status(200).json({
      message: "Books imported successfully",
      imported,
      skipped
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  importBooks
};