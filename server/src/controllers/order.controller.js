const Order = require("../models/Order");
const Book = require("../models/Book");

const createOrder = async (req, res) => {
  try {
    const { books } = req.body;

    if (!books || books.length === 0) {
      return res.status(400).json({
        message: "Order must contain books"
      });
    }

    let totalPrice = 0;
    const orderBooks = [];

    for (const item of books) {
      const book = await Book.findById(item.book);

      if (!book) {
        return res.status(404).json({
          message: "Book not found"
        });
      }

      if (book.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${book.title}`
        });
      }

      totalPrice += book.price * item.quantity;

      orderBooks.push({
        book: book._id,
        quantity: item.quantity,
        price: book.price
      });

      book.stock -= item.quantity;
      await book.save();
    }

    const order = await Order.create({
      user: req.user.id,
      books: orderBooks,
      totalPrice
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("books.book", "title price");

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("books.book", "title price");

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.json(order);
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus
};