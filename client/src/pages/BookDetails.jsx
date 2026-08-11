import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams
} from "react-router-dom";

import api from "../services/api";
import { useCart } from "../context/CartContext";

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const [book, setBook] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [message, setMessage] =
    useState("");

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const response =
          await api.get(`/books/${id}`);

        setBook(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(book);

    setMessage(
      "Book added to cart!"
    );
  };

  if (loading) {
    return (
      <p className="loading">
        Loading...
      </p>
    );
  }

  if (!book) {
    return (
      <p className="error">
        Book not found
      </p>
    );
  }

  return (
    <main className="container">
      <div className="book-details">
        <div className="details-image">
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

        <div className="details-content">
          <span className="genre">
            {book.genre}
          </span>

          <h1>{book.title}</h1>

          <h3>
            By {book.author}
          </h3>

          <p>
            {book.description}
          </p>

          <div className="price">
            ₹{book.price}
          </div>

          <p>
            Available: {book.stock}
          </p>

          {message && (
            <p className="success">
              {message}
            </p>
          )}

          <div className="details-actions">
            <button
              onClick={handleAddToCart}
              disabled={book.stock === 0}
            >
              {book.stock === 0
                ? "Out of Stock"
                : "Add to Cart"}
            </button>

            <button
              onClick={() =>
                navigate("/cart")
              }
              className="secondary-btn"
            >
              View Cart
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default BookDetails;