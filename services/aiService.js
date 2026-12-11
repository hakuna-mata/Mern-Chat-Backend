const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const generateAssistantReply = async (messages) => {
  const contents = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    contents,
    config: {
      systemInstruction:
        "You are a helpful AI assistant inside a chat application. Give complete, clear answers. Never stop mid-sentence or mid-list.",
      maxOutputTokens: 1000,
    },
  });

  const reply = response.text?.trim();

  if (!reply) {
    throw new Error("Gemini returned an empty response.");
  }

  return reply;
};



module.exports = { generateAssistantReply };
