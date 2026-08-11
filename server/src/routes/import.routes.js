const express = require("express");

const {
  importBooks
} = require("../controllers/import.controller");

const {
  protect,
  adminOnly
} = require("../middleware/auth");

const router = express.Router();

router.post(
  "/books",
  protect,
  adminOnly,
  importBooks
);

module.exports = router;