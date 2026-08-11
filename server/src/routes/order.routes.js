const express = require("express");

const {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus
} = require("../controllers/order.controller");

const {
  protect,
  adminOnly
} = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, createOrder);

router.get(
  "/",
  protect,
  adminOnly,
  getOrders
);

router.get(
  "/:id",
  protect,
  getOrder
);

router.put(
  "/:id/status",
  protect,
  adminOnly,
  updateOrderStatus
);

module.exports = router;