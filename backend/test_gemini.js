import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

console.log("Using API Key:", process.env.GEMINI_API_KEY);

try {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const result = await model.generateContent("Hello, how are you?");
  console.log("SUCCESS:", result.response.text());
} catch (error) {
  console.error("FAILED TO CALL GEMINI:", error);
}
