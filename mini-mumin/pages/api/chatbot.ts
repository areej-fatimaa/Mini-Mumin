import { NextApiRequest, NextApiResponse } from "next";
import Together from "together-ai";

const together = new Together({
  apiKey: process.env.TOGETHER_AI_API_KEY!,
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const { messages, language } = req.body;

    // System message to enforce short, direct responses
    const systemMessage = {
      role: "system",
      content: `You are an islamic chatbot who answer in ${language}. Do NOT include internal thoughts. Always respond concisely in one or two sentences. Do NOT explain your thought process.`,
    };

    const response = await together.chat.completions.create({
      model: "deepseek-ai/DeepSeek-V3",
      messages: [systemMessage, ...messages], 
      max_tokens: 256, // Limit response length
      temperature: 0.7, // Reduce randomness
      top_p: 0.5,
      top_k: 30,
      repetition_penalty: 1.1,
      stream: false,
    });
    const responseWithLanguage = {
      ...response,
      language,
    };

    return res.status(200).json(responseWithLanguage);
  } catch (error) {
    console.error("Together.ai API Error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}
