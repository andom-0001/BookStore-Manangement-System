import { useState } from "react";
import {
  Link,
  useNavigate
} from "react-router-dom";

import api from "../services/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function Checkout() {
  const navigate = useNavigate();

  const { user } = useAuth();

  const {
    cart,
    totalPrice,
    clearCart
  } = useCart();

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const placeOrder = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const books = cart.map(
        (item) => ({
          book: item._id,
          quantity: item.quantity
        })
      );

      const response =
        await api.post(
          "/orders",
          { books }
        );

      clearCart();

      navigate(
        `/orders/${response.data.order._id}`
      );
    } catch (error) {
      setError(
        error.response?.data
          ?.message ||
          "Unable to place order"
      );
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <main className="container empty-cart">
        <h1>Checkout</h1>

        <p>
          Your cart is empty.
        </p>

        <Link
          to="/books"
          className="primary-btn"
        >
          Browse Books
        </Link>
      </main>
    );
  }

  return (
    <main className="container">
      <h1>Checkout</h1>

      {error && (
        <div className="error-box">
          {error}
        </div>
      )}

      <div className="checkout-layout">
        <div className="checkout-products">
          <h2>
            Your Books
          </h2>

          {cart.map((item) => (
            <div
              className="checkout-item"
              key={item._id}
            >
              <span>
                {item.title}
              </span>

              <span>
                {item.quantity} × ₹
                {item.price}
              </span>
            </div>
          ))}
        </div>

        <div className="checkout-summary">
          <h2>
            Order Total
          </h2>

          <div className="summary-row total">
            <span>Total</span>

            <strong>
              ₹{totalPrice}
            </strong>
          </div>

          <button
            onClick={placeOrder}
            disabled={loading}
            className="checkout-btn"
          >
            {loading
              ? "Placing Order..."
              : "Place Order"}
          </button>
        </div>
      </div>
    </main>
  );
}

export default Checkout;