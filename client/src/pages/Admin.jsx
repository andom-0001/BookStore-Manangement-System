import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

import api from "../services/api";

import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";


function Admin() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [books, setBooks] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [editingBook, setEditingBook] =
    useState(null);

  const [importQuery, setImportQuery] =
    useState("fiction");

  const [importLimit, setImportLimit] =
    useState(10);

  const [importing, setImporting] =
    useState(false);

  const emptyForm = {
    title: "",
    author: "",
    price: "",
    genre: "",
    stock: "",
    isbn: "",
    description: "",
    imageUrl: ""
  };

  const [form, setForm] =
    useState(emptyForm);


  /* =========================
     Load Dashboard Data
  ========================= */

  const loadData = async () => {
    try {
      setLoading(true);

      const [
        booksResponse,
        ordersResponse
      ] = await Promise.all([
        api.get("/books"),
        api.get("/orders")
      ]);

      setBooks(
        booksResponse.data.books || []
      );

      setOrders(
        ordersResponse.data || []
      );

    } catch (error) {
      console.error(error);

      showToast(
        error.response?.data?.message ||
        "Unable to load dashboard",
        "error"
      );

    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (user?.role === "admin") {
      loadData();
    }
  }, [user]);


  /* =========================
     Book Form
  ========================= */

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const bookData = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock)
      };

      if (editingBook) {
        await api.put(
          `/books/${editingBook._id}`,
          bookData
        );

        showToast(
          "Book updated successfully",
          "success"
        );

      } else {
        await api.post(
          "/books",
          bookData
        );

        showToast(
          "Book added successfully",
          "success"
        );
      }

      setForm(emptyForm);
      setEditingBook(null);

      await loadData();

    } catch (error) {
      showToast(
        error.response?.data?.message ||
        "Unable to save book",
        "error"
      );
    }
  };


  const editBook = (book) => {
    setEditingBook(book);

    setForm({
      title: book.title || "",
      author: book.author || "",
      price: book.price || "",
      genre: book.genre || "",
      stock: book.stock || "",
      isbn: book.isbn || "",
      description: book.description || "",
      imageUrl: book.imageUrl || ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };


  const cancelEdit = () => {
    setEditingBook(null);
    setForm(emptyForm);
  };


  const deleteBook = async (id) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this book?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(
        `/books/${id}`
      );

      showToast(
        "Book deleted successfully",
        "success"
      );

      await loadData();

    } catch (error) {
      showToast(
        error.response?.data?.message ||
        "Unable to delete book",
        "error"
      );
    }
  };


  /* =========================
     Import Books
  ========================= */

  const handleImport = async () => {
    if (!importQuery.trim()) {
      showToast(
        "Please enter a search term",
        "error"
      );

      return;
    }

    try {
      setImporting(true);

      const response = await api.post(
        "/import/books",
        {
          query: importQuery,
          limit: Number(importLimit)
        }
      );

      showToast(
        `${response.data.imported} books imported`,
        "success"
      );

      await loadData();

    } catch (error) {
      showToast(
        error.response?.data?.message ||
        "Book import failed",
        "error"
      );

    } finally {
      setImporting(false);
    }
  };


  /* =========================
     Order Management
  ========================= */

  const updateOrderStatus = async (
    id,
    status
  ) => {
    try {
      await api.put(
        `/orders/${id}/status`,
        { status }
      );

      showToast(
        "Order status updated",
        "success"
      );

      await loadData();

    } catch (error) {
      showToast(
        error.response?.data?.message ||
        "Unable to update order",
        "error"
      );
    }
  };


  /* =========================
     Chart Data
  ========================= */

  const orderStatusData = [
    {
      name: "Pending",
      value: orders.filter(
        (order) =>
          order.status === "pending"
      ).length
    },
    {
      name: "Processing",
      value: orders.filter(
        (order) =>
          order.status === "processing"
      ).length
    },
    {
      name: "Shipped",
      value: orders.filter(
        (order) =>
          order.status === "shipped"
      ).length
    },
    {
      name: "Delivered",
      value: orders.filter(
        (order) =>
          order.status === "delivered"
      ).length
    },
    {
      name: "Cancelled",
      value: orders.filter(
        (order) =>
          order.status === "cancelled"
      ).length
    }
  ];


  const inventoryData = books
    .slice(0, 10)
    .map((book) => ({
      name:
        book.title?.length > 15
          ? `${book.title.slice(0, 15)}...`
          : book.title,

      stock: Number(book.stock) || 0
    }));


  /* =========================
     Access Control
  ========================= */

  if (
    !user ||
    user.role !== "admin"
  ) {
    return (
      <main className="container">

        <h1>Access Denied</h1>

        <p>
          Admin access is required.
        </p>

      </main>
    );
  }


  /* =========================
     Loading
  ========================= */

  if (loading) {
    return (
      <p className="loading">
        Loading dashboard...
      </p>
    );
  }


  /* =========================
     Dashboard
  ========================= */

  return (
    <main className="container admin-page">

      {/* Header */}

      <div className="admin-header">

        <h1>
          Admin Dashboard
        </h1>

        <p>
          Manage books, inventory
          and customer orders.
        </p>

      </div>


      {/* Statistics */}

      <section className="stats-grid">

        <div className="stat-card">

          <span>
            Total Books
          </span>

          <strong>
            {books.length}
          </strong>

        </div>


        <div className="stat-card">

          <span>
            Total Orders
          </span>

          <strong>
            {orders.length}
          </strong>

        </div>


        <div className="stat-card">

          <span>
            Pending Orders
          </span>

          <strong>
            {
              orders.filter(
                (order) =>
                  order.status ===
                  "pending"
              ).length
            }
          </strong>

        </div>

      </section>


      {/* Charts */}

      <section className="charts-grid">

        {/* Inventory */}

        <div className="chart-card">

          <div className="chart-header">

            <h2>
              Inventory Overview
            </h2>

            <p>
              Current stock for your
              books.
            </p>

          </div>


          {inventoryData.length === 0 ? (

            <div className="empty-cart">
              No books available.
            </div>

          ) : (

            <div className="chart-container">

              <ResponsiveContainer
                width="100%"
                height={320}
              >

                <BarChart
                  data={inventoryData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: 0,
                    bottom: 55
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="name"
                    angle={-35}
                    textAnchor="end"
                    interval={0}
                    tick={{
                      fontSize: 11
                    }}
                  />

                  <YAxis />

                  <Tooltip />

                  <Bar
                    dataKey="stock"
                    name="Stock"
                    radius={[
                      6,
                      6,
                      0,
                      0
                    ]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          )}

        </div>


        {/* Order Status */}

        <div className="chart-card">

          <div className="chart-header">

            <h2>
              Order Status
            </h2>

            <p>
              Current order distribution.
            </p>

          </div>


          {orders.length === 0 ? (

            <div className="empty-cart">
              No orders available.
            </div>

          ) : (

            <div className="chart-container">

              <ResponsiveContainer
                width="100%"
                height={320}
              >

                <PieChart>

                  <Pie
                    data={orderStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={95}
                    label
                  />

                  <Tooltip />

                  <Legend />

                </PieChart>

              </ResponsiveContainer>

            </div>

          )}

        </div>

      </section>


      {/* Import Books */}

      <section className="admin-section">

        <div className="section-header">

          <div>

            <h2>
              Import Books
            </h2>

            <p>
              Automatically import books
              from Open Library.
            </p>

          </div>

        </div>


        <div className="import-form">

          <input
            type="text"
            value={importQuery}
            onChange={(e) =>
              setImportQuery(
                e.target.value
              )
            }
            placeholder="Search books..."
          />


          <input
            type="number"
            min="1"
            max="40"
            value={importLimit}
            onChange={(e) =>
              setImportLimit(
                e.target.value
              )
            }
          />


          <button
            onClick={handleImport}
            disabled={importing}
          >
            {importing
              ? "Importing..."
              : "Import Books"}
          </button>

        </div>

      </section>


      {/* Add/Edit Book */}

      <section className="admin-section">

        <div className="section-header">

          <h2>
            {editingBook
              ? "Edit Book"
              : "Add Book"}
          </h2>


          {editingBook && (

            <button
              onClick={cancelEdit}
              className="secondary-btn"
            >
              Cancel
            </button>

          )}

        </div>


        <form
          className="book-form"
          onSubmit={handleSubmit}
        >

          <input
            name="title"
            placeholder="Book Title"
            value={form.title}
            onChange={handleChange}
            required
          />


          <input
            name="author"
            placeholder="Author"
            value={form.author}
            onChange={handleChange}
            required
          />


          <input
            name="price"
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            min="0"
            required
          />


          <input
            name="genre"
            placeholder="Genre"
            value={form.genre}
            onChange={handleChange}
            required
          />


          <input
            name="stock"
            type="number"
            placeholder="Stock"
            value={form.stock}
            onChange={handleChange}
            min="0"
            required
          />


          <input
            name="isbn"
            placeholder="ISBN"
            value={form.isbn}
            onChange={handleChange}
            required
          />


          <input
            name="imageUrl"
            placeholder="Image URL"
            value={form.imageUrl}
            onChange={handleChange}
          />


          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            required
          />


          <button type="submit">

            {editingBook
              ? "Update Book"
              : "Add Book"}

          </button>

        </form>

      </section>


      {/* Manage Books */}

      <section className="admin-section">

        <div className="section-header">

          <h2>
            Manage Books
          </h2>

        </div>


        <div className="admin-table-wrapper">

          <table className="admin-table">

            <thead>

              <tr>
                <th>Book</th>
                <th>Author</th>
                <th>Genre</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>

            </thead>


            <tbody>

              {books.length === 0 ? (

                <tr>

                  <td
                    colSpan="6"
                    style={{
                      textAlign: "center"
                    }}
                  >
                    No books found.
                  </td>

                </tr>

              ) : (

                books.map((book) => (

                  <tr key={book._id}>

                    <td>
                      {book.title}
                    </td>

                    <td>
                      {book.author}
                    </td>

                    <td>
                      {book.genre}
                    </td>

                    <td>
                      ₹{book.price}
                    </td>

                    <td>
                      {book.stock}
                    </td>

                    <td>

                      <div className="table-actions">

                        <button
                          onClick={() =>
                            editBook(book)
                          }
                          className="edit-btn"
                        >
                          Edit
                        </button>


                        <button
                          onClick={() =>
                            deleteBook(
                              book._id
                            )
                          }
                          className="delete-btn"
                        >
                          Delete
                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </section>


      {/* Manage Orders */}

      <section className="admin-section">

        <div className="section-header">

          <h2>
            Manage Orders
          </h2>

        </div>


        <div className="admin-table-wrapper">

          <table className="admin-table">

            <thead>

              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>

            </thead>


            <tbody>

              {orders.length === 0 ? (

                <tr>

                  <td
                    colSpan="5"
                    style={{
                      textAlign: "center"
                    }}
                  >
                    No orders found.
                  </td>

                </tr>

              ) : (

                orders.map((order) => (

                  <tr key={order._id}>

                    <td>
                      #{order._id.slice(-6)}
                    </td>


                    <td>
                      {order.user?.name ||
                        "Customer"}
                    </td>


                    <td>
                      ₹{order.totalPrice}
                    </td>


                    <td>

                      <select
                        value={
                          order.status
                        }
                        onChange={(e) =>
                          updateOrderStatus(
                            order._id,
                            e.target.value
                          )
                        }
                      >

                        <option value="pending">
                          Pending
                        </option>

                        <option value="processing">
                          Processing
                        </option>

                        <option value="shipped">
                          Shipped
                        </option>

                        <option value="delivered">
                          Delivered
                        </option>

                        <option value="cancelled">
                          Cancelled
                        </option>

                      </select>

                    </td>


                    <td>

                      {new Date(
                        order.createdAt
                      ).toLocaleDateString()}

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </section>

    </main>
  );
}

export default Admin;