const { generateAssistantReply,generateSmartReplies } = require("../services/aiService");

const chatWithAssistant = async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: "AI service is not configured.",
      });
    }

    const { messages } = req.body;

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 20
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide between 1 and 20 messages.",
      });
    }

    const validMessages = [];

    for (const message of messages) {
      if (
        !message ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" ||
        !message.content.trim() ||
        message.content.length > 4000
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid message format.",
        });
      }

      validMessages.push({
        role: message.role,
        content: message.content.trim(),
      });
    }

    if (validMessages[validMessages.length - 1].role !== "user") {
      return res.status(400).json({
        success: false,
        message: "The latest message must be from the user.",
      });
    }

    const reply = await generateAssistantReply(validMessages);

    return res.status(200).json({
      success: true,
      data: {
        reply,
      },
      message: "AI response generated successfully.",
    });
  } catch (error) {
    console.error("AI assistant error:", error);

  return res.status(502).json({
    success: false,
    message: "Unable to generate an AI response. Please try again.",
  });

  }
};



module.exports = { chatWithAssistant};