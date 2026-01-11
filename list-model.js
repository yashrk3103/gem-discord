import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

async function test() {
  try {
    console.log("Testing gemini-2.5-flash...\n");
    const result = await model.generateContent("Say hello and tell me you're working!");
    const response = await result.response;
    const text = response.text();
    console.log("✅ SUCCESS!");
    console.log("Response:", text);
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

test();