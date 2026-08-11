const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const bookRoutes = require("./routes/book.routes");
const orderRoutes = require("./routes/order.routes");
const importRoutes = require("./routes/import.routes");

const {
    notFound,
    errorHandler

} = require("./middleware/error");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Bookstore API is running"
  });
});

app.use("/api", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/import", importRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;