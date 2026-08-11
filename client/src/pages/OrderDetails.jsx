import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import api from "../services/api";

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response =
          await api.get(
            `/orders/${id}`
          );

        setOrder(response.data);
      } catch (error) {
        setError(
          error.response?.data
            ?.message ||
            "Unable to load order"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <p className="loading">
        Loading order...
      </p>
    );
  }

  if (error) {
    return (
      <p className="error">
        {error}
      </p>
    );
  }

  if (!order) {
    return (
      <p className="error">
        Order not found
      </p>
    );
  }

  return (
    <main className="container">
      <h1>
        Order Details
      </h1>

      <div className="order-card">
        <div className="order-header">
          <div>
            <strong>
              Order #{order._id}
            </strong>

            <p>
              {new Date(
                order.createdAt
              ).toLocaleDateString()}
            </p>
          </div>

          <span className="status">
            {order.status}
          </span>
        </div>

        <div className="order-books">
          {order.books.map(
            (item) => (
              <div
                className="order-item"
                key={item.book._id}
              >
                <div>
                  <strong>
                    {item.book.title}
                  </strong>

                  <p>
                    Quantity:
                    {" "}
                    {item.quantity}
                  </p>
                </div>

                <strong>
                  ₹
                  {item.price *
                    item.quantity}
                </strong>
              </div>
            )
          )}
        </div>

        <div className="order-total">
          <span>
            Total
          </span>

          <strong>
            ₹{order.totalPrice}
          </strong>
        </div>
      </div>
    </main>
  );
}

export default OrderDetails;