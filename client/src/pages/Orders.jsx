import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";

function Orders() {
  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        /*
          The backend currently provides
          GET /api/orders for admin users.

          Customer-specific order listing
          is not defined in the supplied
          API specification, so we don't
          invent a new endpoint here.
        */
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  return (
    <main className="container">
      <h1>Orders</h1>

      {loading && (
        <p>
          Orders page ready.
        </p>
      )}

      <p className="info-text">
        Your order details can be
        opened directly after checkout.
      </p>
    </main>
  );
}

export default Orders;