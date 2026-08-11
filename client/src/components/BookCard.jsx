import { Link } from "react-router-dom";

function BookCard({ book }) {
  return (
    <article className="book-card">
      <div className="book-image">
        {book.imageUrl ? (
          <img
            src={book.imageUrl}
            alt={book.title}
          />
        ) : (
          <div className="no-image">
            No Image
          </div>
        )}
      </div>

      <div className="book-info">
        <span className="genre">
          {book.genre}
        </span>

        <h3>{book.title}</h3>

        <p className="author">
          {book.author}
        </p>

        <div className="book-bottom">
          <strong>
            ₹{book.price}
          </strong>

          <Link
            to={`/books/${book._id}`}
          >
            View
          </Link>
        </div>
      </div>
    </article>
  );
}

export default BookCard;