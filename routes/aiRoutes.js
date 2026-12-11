const express = require("express");

const router = express.Router();

const { protect } = require("../middlewares/authMiddleware");

const{chatWithAssistant} = require("../controllers/aiController");

router.route("/chat").post(protect, chatWithAssistant);

module.exports = router;