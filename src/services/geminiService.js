import Groq from "groq-sdk";

const API_KEY = import.meta.env.VITE_GROQ_API_KEY;

const MODEL =
  import.meta.env.VITE_GROQ_MODEL ||
  "llama-3.3-70b-versatile";

console.log("========== GROQ INIT ==========");
console.log("API Key:", API_KEY ? "Loaded ✅" : "Missing ❌");
console.log("Model:", MODEL);
console.log("===============================");

const client = new Groq({
  apiKey: API_KEY,
  dangerouslyAllowBrowser: true,
});

export async function generateContent(prompt, options = {}) {
  console.log("========== generateContent ==========");
  console.log("Prompt:", prompt);
  console.log("Options:", options);
  console.log("API Key Exists:", !!API_KEY);

  if (!API_KEY) {
    throw new Error("Missing Groq API Key.");
  }

  const {
    systemInstruction = "",
    temperature = 0.7,
    maxOutputTokens = 2048,
    history = [],
  } = options;

  const messages = [];

  if (systemInstruction) {
    messages.push({
      role: "system",
      content: systemInstruction,
    });
  }

  history.forEach((msg) => {
    messages.push({
      role: msg.role === "model" ? "assistant" : "user",
      content: msg.text,
    });
  });

  messages.push({
    role: "user",
    content: prompt,
  });

  console.log("Messages:", messages);

  try {
    console.log("Sending request to Groq...");

    const response = await client.chat.completions.create({
      model: MODEL,
      messages,
      temperature,
      max_tokens: maxOutputTokens,
    });

    console.log("SUCCESS");
    console.log(response);

    console.log("AI Reply:", response.choices[0].message.content);

return response.choices[0].message.content;

  } catch (error) {
    console.error("========== GROQ ERROR ==========");
    console.error(error);
    console.error("Status:", error.status);
    console.error("Message:", error.message);
    console.error("Response:", error.response);
    console.error("===============================");

    throw error;
  }
}

export function parseJsonResponse(text) {
  const cleaned = text
    .trim()
    .replace(/^```json/i, "")
    .replace(/^```/, "")
    .replace(/```$/, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);

    if (match) {
      return JSON.parse(match[0]);
    }

    throw new Error("Failed to parse AI response as JSON.");
  }
}

export default {
  generateContent,
  parseJsonResponse,
};