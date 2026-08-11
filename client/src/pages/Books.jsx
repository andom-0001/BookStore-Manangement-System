import { useEffect, useState } from "react";

import api from "../services/api";
import BookCard from "../components/BookCard";

function Books() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/books",
        {
          params: {
            search,
            page: 1,
            limit: 12
          }
        }
      );

      setBooks(response.data.books);
    } catch (error) {
      setError(
        "Unable to load books"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchBooks();
  };

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Books</h1>

          <p>
            Find your next great read.
          </p>
        </div>

        <form
          className="search-form"
          onSubmit={handleSearch}
        >
          <input
            type="text"
            placeholder="Search title or author..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <button type="submit">
            Search
          </button>
        </form>
      </div>

      {loading && (
        <p>Loading books...</p>
      )}

      {error && (
        <p className="error">
          {error}
        </p>
      )}

      {!loading &&
        books.length === 0 && (
          <p>No books found.</p>
        )}

      <div className="book-grid">
        {books.map((book) => (
          <BookCard
            key={book._id}
            book={book}
          />
        ))}
      </div>
    </main>
  );
}

export default Books;