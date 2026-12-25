import { GoogleGenAI } from "@google/genai";

export async function generateSummary(params: {
  name: string;
  choice: string;
  message: string;
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return "AI summary unavailable (API key not configured).";
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      "Summarize the following school event registration submission in 1-2 concise sentences.",
      "Be factual and objective.",
      `Name: ${params.name}`,
      `Choice: ${params.choice}`,
      `Message: ${params.message}`,
    ].join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const text = response.text?.trim();
    if (!text) {
      return "AI summary unavailable.";
    }
    return text;
  } catch (err) {
    console.error("Gemini summary error:", err);
    return "AI summary unavailable (generation failed).";
  }
}
