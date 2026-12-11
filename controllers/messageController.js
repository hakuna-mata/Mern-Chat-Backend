const { Chat } = require("../models/chatModel");
const { Message } = require("../models/messageModel");
const { ApiError } = require("../utils/api-error");
const { ApiResponse } = require("../utils/api-response");
const { asyncHandler } = require("../utils/asyncHandler");

module.exports.sendMessage = asyncHandler(async (req, res) => {
  let { content, chatId } = req.body;

  if (!content || !chatId) {
    throw new ApiError(400, "No content or chatId");
  }
  let message = await Message.create({
    sender: req.user._id,
    content,
    chat: chatId,
  });

  message = await message.populate("sender", "name pic");
  message = await message.populate({
    path: "chat",
    populate: {
      path: "users",
      select: "name email pic",
    },
  });

  await Chat.findByIdAndUpdate(chatId, { latestMessage: message });

  if (message) {
    res
      .status(200)
      .json(new ApiResponse(200, "Message created successfully", message));
  } else {
    throw new ApiError(400, "Failed to create message");
  }
});

module.exports.getMessages = asyncHandler(async (req, res) => {
    
  let { chatId } = req.params;
   const limit = parseInt(req.query.limit) || 20;
   const skip = parseInt(req.query.skip) || 0;

  if (!chatId) {
    throw new ApiError(400, "No chat id in params");
  }
  let messages = await Message.find({ chat: chatId })
    .populate("sender", "name pic")
    .populate("chat")
      .sort({ createdAt: -1 }) //! newest first, so we can grab the most recent page
      .skip(skip)
      .limit(limit)

       const totalCount = await Message.countDocuments({ chat: chatId });

  if (messages.length > 0) {
   res.status(200).json(
     new ApiResponse(
       200,
       {
         messages: messages.reverse(),
         hasMore: skip + messages.length < totalCount,
       },
       "Messages fetched successfully",
     ),
   );
  } else {
    throw new ApiError(400, "Failed to fetch messages");
  }
});
