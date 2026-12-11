let mongoose = require("mongoose");
let { Chat } = require("../models/chatModel");
let { User } = require("../models/userModel.js");

let messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    content: {
      type: String,
      trim: true,
    },
    chat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chat",
    },
  },
  {
    timestamps: true,
  },
);

messageSchema.index({ chat: 1, createdAt: -1 });

module.exports.Message = mongoose.model("Message", messageSchema);
