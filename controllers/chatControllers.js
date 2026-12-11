const { Chat } = require("../models/chatModel");
const { User } = require("../models/userModel");
const { ApiError } = require("../utils/api-error");
const { ApiResponse } = require("../utils/api-response");
const { asyncHandler } = require("../utils/asyncHandler");

module.exports.accessChat = asyncHandler(async (req, res, next) => {
  let { userId } = req.body;

  if (!userId) {
    throw new ApiError(400, "No userid in params");
  }

  let isChat = await Chat.find({
    isGroupChat: false,
    users: { $all: [req.user._id, userId] },
  })
    .populate("users", "name email pic")
    .populate("latestMessage");

  isChat = await User.populate(isChat, {
    path: "latestMessage.sender",
    select: "name email pic",
  });

  if (isChat.length > 0) {
    res.status(200).json(new ApiResponse(200, "Chat already exists", isChat));
  } else {
    try {
      let createdChat = await Chat.create({
        chatName: "sender",
        isGroupChat: false,
        users: [req.user._id, userId],
      });

      const FullChat = await Chat.findById(createdChat._id)
  .populate("users", "name email pic")
  .populate("latestMessage");

const fullChat = await User.populate(FullChat, {
  path: "latestMessage.sender",
  select: "name email pic",
});
       res
         .status(200)
         .json(new ApiResponse(200, "Chat created successfully", fullChat));
    } catch (error) {
      throw new ApiError(400, "Chat creation failed", error.message);
    }
  }
});

module.exports.fetchChats = asyncHandler(async (req, res) => {
  let chats = await Chat.find({ users: { $in: [req.user._id] } })
    .populate("users", "name email pic")
    .populate("groupAdmin", "name email pic")
    .populate("latestMessage");

  chats = await User.populate(chats, {
    path: "latestMessage.sender",
    select: "name email pic",
  });

  if (chats.length > 0) {
    res
      .status(200)
      .json(new ApiResponse(200, "Chats fetched successfully", chats));
  } else {
    throw new ApiError(404, "There are no chats where the user is part of");
  }
});

module.exports.createGroupChat = asyncHandler(async (req, res) => {
  if (!req.body.users || !req.body.name) {
    throw new ApiError(400, "Please fill all the fields");
  }

  let users = req.body.users;

  if (users.length < 2) {
    throw new ApiError(
      400,
      "There should be minimum 2 users to create a group chat",
    );
  }

  let isChat = await Chat.findOne({
    isGroupChat: true,
    chatName: req.body.name,
  });

  if (isChat) {
    throw new ApiError(
      409,
      "Group with this name exists,use different group name",
    );
  }

  users.push(req.user._id);

  try {
    const groupChat = await Chat.create({
      isGroupChat: true,
      users: users,
      chatName: req.body.name,
      groupAdmin: req.user._id,
    });

    let fullGroupChat = await Chat.findById(groupChat._id)
      .populate("users", "name email pic")
      .populate("groupAdmin", "name email pic");

    res
      .status(200)
      .json(
        new ApiResponse(200, "Group chat created successfully", fullGroupChat),
      );
  } catch (error) {
    throw new ApiError(400, "Failed creating group chat", error.message);
  }
});

module.exports.renameGroup = asyncHandler(async (req, res) => {
  let { chatId, chatName } = req.body;

  let updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { $set: { chatName: chatName } },
    { returnDocument: "after" },
  )
    .populate("users", "name email")
    .populate("groupAdmin", "name email");

  if (updatedChat) {
    return res
      .status(200)
      .json(new ApiResponse(200, "Chat updated successfully", updatedChat));
  } else {
    throw new ApiError(400, "Updating chat name failed");
  }
});

module.exports.addToGroup = asyncHandler(async (req, res) => {
  let { chatId, userId } = req.body;

  const chat = await Chat.findById(chatId);
  if (!chat) {
    throw new ApiError(404, "Chat not found");
  }

  if (!chat.isGroupChat) {
    throw new ApiError(400, "Cannot add users to a one-on-one chat");
  }

  if (chat.groupAdmin.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Only the group admin can add users");
  }

  const userExists = chat.users.some((u) => u.toString() === userId);
  if (userExists) {
    throw new ApiError(400, "User already part of this chat");
  }

  let updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { $push: { users: userId } },
    { returnDocument: "after" },
  )
    .populate("users", "name email pic")
    .populate("groupAdmin", "name email");

  if (updatedChat) {
    return res
      .status(200)
      .json(
        new ApiResponse(200, "User added to group successfully", updatedChat),
      );
  } else {
    throw new ApiError(400, "Unable to add the user to group");
  }
});
// Backend
module.exports.removeFromGroup = asyncHandler(async (req, res) => {
  let { chatId, userId } = req.body;

  const chat = await Chat.findById(chatId);
  if (!chat) {
    throw new ApiError(404, "Chat not found");
  }

  if (userId === chat.groupAdmin.toString()) {
    throw new ApiError(400, "Group admin cannot be removed");
  }

  let updatedChat = await Chat.findByIdAndUpdate(
    chatId,
    { $pull: { users: userId } },
    { returnDocument: "after" },
  )
    .populate("users", "name email pic")
    .populate("groupAdmin", "name email");

  if (updatedChat) {
    res
      .status(200)
      .json(new ApiResponse(200, "User removed from Group", updatedChat));
  } else {
    throw new ApiError(400, "Unable to remove user from the group");
  }
});

module.exports.markChatSeen = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;
    console.log(chatId);

    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json(new ApiResponse(404, null, "Chat not found"));
    }

    if (!chat.lastSeen) {
      chat.lastSeen = []; // !handle documents created before this field existed
    }

    const existing = chat.lastSeen.find(
      (s) => s.user.toString() === userId.toString(),
    );

    if (existing) {
      existing.timestamp = new Date();
    } else {
      chat.lastSeen.push({ user: userId, timestamp: new Date() });
    }

    await chat.save();

    res.status(200).json(new ApiResponse(200, chat.lastSeen, "Marked as seen"));
  } catch (error) {
    console.log("markChatSeen error:", error.message);
    res.status(500).json(new ApiResponse(500, null, error.message));
  }
};
