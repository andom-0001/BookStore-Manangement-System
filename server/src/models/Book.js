const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    author: {
      type: String,
      required: true,
      trim: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    genre: {
      type: String,
      required: true
    },

    stock: {
      type: Number,
      required: true,
      min: 0
    },

    isbn: {
      type: String,
      required: true,
      unique: true
    },

    description: {
      type: String,
      required: true
    },

    imageUrl: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Book", bookSchema);