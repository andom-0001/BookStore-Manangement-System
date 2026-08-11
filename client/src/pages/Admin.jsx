import { useEffect, useState } from "react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function Admin() {
  const { user } = useAuth();
  const { showToast } = useToast();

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

  const [books, setBooks] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const [editingBook, setEditingBook] =
    useState(null);

  const [form, setForm] =
    useState(emptyForm);

  const [importQuery, setImportQuery] =
    useState("fiction");

  const [importLimit, setImportLimit] =
    useState(10);

  // -----------------------------
  // Load dashboard data
  // -----------------------------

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

  // -----------------------------
  // Form handling
  // -----------------------------

  const handleChange = (e) => {
    const {
      name,
      value
    } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  // -----------------------------
  // Add / Update book
  // -----------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const bookData = {
        title: form.title.trim(),
        author: form.author.trim(),
        price: Number(form.price),
        genre: form.genre.trim(),
        stock: Number(form.stock),
        isbn: form.isbn.trim(),
        description:
          form.description.trim(),
        imageUrl:
          form.imageUrl.trim()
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
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------
  // Edit book
  // -----------------------------

  const editBook = (book) => {
    setEditingBook(book);

    setForm({
      title: book.title || "",
      author: book.author || "",
      price: book.price ?? "",
      genre: book.genre || "",
      stock: book.stock ?? "",
      isbn: book.isbn || "",
      description:
        book.description || "",
      imageUrl:
        book.imageUrl || ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // -----------------------------
  // Cancel editing
  // -----------------------------

  const cancelEdit = () => {
    setEditingBook(null);
    setForm(emptyForm);
  };

  // -----------------------------
  // Delete book
  // -----------------------------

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

  // -----------------------------
  // Import books
  // -----------------------------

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
          query: importQuery.trim(),
          limit: Number(importLimit)
        }
      );

      showToast(
        `${response.data.imported} books imported successfully`,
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

  // -----------------------------
  // Update order status
  // -----------------------------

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

  // -----------------------------
  // Access control
  // -----------------------------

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

  // -----------------------------
  // Loading
  // -----------------------------

  if (loading) {
    return (
      <p className="loading">
        Loading dashboard...
      </p>
    );
  }

  // -----------------------------
  // Statistics
  // -----------------------------

  const pendingOrders =
    orders.filter(
      (order) =>
        order.status === "pending"
    ).length;

  const processingOrders =
    orders.filter(
      (order) =>
        order.status === "processing"
    ).length;

  const lowStockBooks =
    books.filter(
      (book) => book.stock <= 5
    ).length;

  // -----------------------------
  // Render
  // -----------------------------

  return (
    <main className="container admin-page">

      {/* Header */}

      <div className="admin-header">
        <div>
          <h1>
            Admin Dashboard
          </h1>

          <p>
            Manage books, inventory
            and customer orders.
          </p>
        </div>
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
            {pendingOrders}
          </strong>
        </div>

        <div className="stat-card">
          <span>
            Processing Orders
          </span>

          <strong>
            {processingOrders}
          </strong>
        </div>

        <div className="stat-card">
          <span>
            Low Stock Books
          </span>

          <strong>
            {lowStockBooks}
          </strong>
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
            type="button"
            onClick={handleImport}
            disabled={importing}
          >
            {importing
              ? "Importing..."
              : "Import Books"}
          </button>

        </div>

      </section>

      {/* Add / Edit Book */}

      <section className="admin-section">

        <div className="section-header">

          <div>
            <h2>
              {editingBook
                ? "Edit Book"
                : "Add Book"}
            </h2>

            <p>
              {editingBook
                ? "Update the selected book."
                : "Add a new book manually."}
            </p>
          </div>

          {editingBook && (
            <button
              type="button"
              onClick={cancelEdit}
              className="secondary-btn"
            >
              Cancel Edit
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
            min="0"
            step="0.01"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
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
            min="0"
            placeholder="Stock"
            value={form.stock}
            onChange={handleChange}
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
            type="url"
            placeholder="Image URL"
            value={form.imageUrl}
            onChange={handleChange}
          />

          <textarea
            name="description"
            placeholder="Book Description"
            value={form.description}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingBook
              ? "Update Book"
              : "Add Book"}
          </button>

        </form>

      </section>

      {/* Books */}

      <section className="admin-section">

        <div className="section-header">
          <div>
            <h2>
              Manage Books
            </h2>

            <p>
              {books.length} books
              in your store.
            </p>
          </div>
        </div>

        {books.length === 0 ? (
          <p>
            No books available.
          </p>
        ) : (
          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>
                    Book
                  </th>

                  <th>
                    Author
                  </th>

                  <th>
                    Genre
                  </th>

                  <th>
                    Price
                  </th>

                  <th>
                    Stock
                  </th>

                  <th>
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>

                {books.map(
                  (book) => (
                    <tr
                      key={book._id}
                    >

                      <td>
                        <strong>
                          {book.title}
                        </strong>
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
                        <span
                          className={
                            book.stock <= 5
                              ? "low-stock"
                              : ""
                          }
                        >
                          {book.stock}
                        </span>
                      </td>

                      <td>

                        <div className="table-actions">

                          <button
                            type="button"
                            onClick={() =>
                              editBook(book)
                            }
                            className="edit-btn"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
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
                  )
                )}

              </tbody>

            </table>

          </div>
        )}

      </section>

      {/* Orders */}

      <section className="admin-section">

        <div className="section-header">

          <div>
            <h2>
              Manage Orders
            </h2>

            <p>
              View and update customer
              orders.
            </p>
          </div>

        </div>

        {orders.length === 0 ? (
          <p>
            No orders available.
          </p>
        ) : (
          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>

                  <th>
                    Order
                  </th>

                  <th>
                    Customer
                  </th>

                  <th>
                    Total
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Date
                  </th>

                </tr>
              </thead>

              <tbody>

                {orders.map(
                  (order) => (
                    <tr
                      key={order._id}
                    >

                      <td>
                        #
                        {order._id.slice(
                          -6
                        )}
                      </td>

                      <td>
                        {order.user?.name ||
                          "Unknown"}
                      </td>

                      <td>
                        ₹
                        {order.totalPrice}
                      </td>

                      <td>

                        <select
                          value={
                            order.status
                          }
                          onChange={(
                            e
                          ) =>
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
                  )
                )}

              </tbody>

            </table>

          </div>
        )}

      </section>

    </main>
  );
}

export default Admin;