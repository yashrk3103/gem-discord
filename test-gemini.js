import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

console.log("Testing Gemini API...");
console.log("API Key:", process.env.GEMINI_API_KEY ? "✅ Found" : "❌ Not Found");
console.log("API Key starts with 'AIza':", process.env.GEMINI_API_KEY?.startsWith('AIza') ? "✅ Yes" : "❌ No");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Changed here

async function test() {
  try {
    console.log("\nSending test message...");
    const result = await model.generateContent("Say hello in one word");
    const response = await result.response;
    const text = response.text();
    console.log("✅ Success! Response:", text);
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

test();