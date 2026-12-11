let express = require("express");
const {
  accessChat,
  fetchChats,
  createGroupChat,
  renameGroup,
  addToGroup,
  removeFromGroup,
  markChatSeen
} = require("../controllers/chatControllers");
const { protect } = require("../middlewares/authMiddleware");
let router = express.Router();

router.route("/").post(protect, accessChat).get(protect, fetchChats);

router.route("/group").post(protect, createGroupChat);

router.route("/rename").put(protect, renameGroup);

router.route("/add").put(protect, addToGroup);

router.route("/remove").put(protect, removeFromGroup);

router.route("/seen/:chatId").put(protect,markChatSeen)

module.exports = router;
