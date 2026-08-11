const express = require("express");

const {
  getBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook
} = require("../controllers/book.controller");

const {
  protect,
  adminOnly
} = require("../middleware/auth");

const router = express.Router();

router.get("/", getBooks);
router.get("/:id", getBook);

router.post(
  "/",
  protect,
  adminOnly,
  createBook
);

router.put(
  "/:id",
  protect,
  adminOnly,
  updateBook
);

router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteBook
);

module.exports = router;