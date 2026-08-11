import { Link } from "react-router-dom";

import { useCart } from "../context/CartContext";

function Cart() {
  const {
    cart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    totalPrice
  } = useCart();

  if (cart.length === 0) {
    return (
      <main className="container empty-cart">
        <h1>Your Cart</h1>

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
      <h1>Your Cart</h1>

      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <div
              className="cart-item"
              key={item._id}
            >
              <div className="cart-image">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                  />
                ) : (
                  <div className="no-image">
                    No Image
                  </div>
                )}
              </div>

              <div className="cart-info">
                <h3>
                  {item.title}
                </h3>

                <p>
                  {item.author}
                </p>

                <strong>
                  ₹{item.price}
                </strong>
              </div>

              <div className="quantity">
                <button
                  onClick={() =>
                    decreaseQuantity(
                      item._id
                    )
                  }
                >
                  −
                </button>

                <span>
                  {item.quantity}
                </span>

                <button
                  onClick={() =>
                    increaseQuantity(
                      item._id
                    )
                  }
                  disabled={
                    item.quantity >=
                    item.stock
                  }
                >
                  +
                </button>
              </div>

              <div className="item-total">
                ₹
                {item.price *
                  item.quantity}
              </div>

              <button
                className="remove-btn"
                onClick={() =>
                  removeFromCart(
                    item._id
                  )
                }
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <aside className="cart-summary">
          <h2>
            Order Summary
          </h2>

          <div className="summary-row">
            <span>Items</span>

            <span>
              {cart.reduce(
                (sum, item) =>
                  sum + item.quantity,
                0
              )}
            </span>
          </div>

          <div className="summary-row total">
            <span>Total</span>

            <strong>
              ₹{totalPrice}
            </strong>
          </div>

          <Link
            to="/checkout"
            className="checkout-btn"
          >
            Proceed to Checkout
          </Link>
        </aside>
      </div>
    </main>
  );
}

export default Cart;