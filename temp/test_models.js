const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  try {
    // There is no listModels in the new SDK sometimes, wait.
    // Let's just test "gemini-1.5-flash-latest" or "gemini-pro"
    console.log("Testing gemini-1.5-flash-latest");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
    const res = await model.generateContent("Oi");
    console.log(res.response.text());
  } catch(e) {
    console.error("Failed 1.5-flash-latest:", e.message);
    try {
      console.log("Testing gemini-1.5-flash");
      const model2 = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const res2 = await model2.generateContent("Oi");
      console.log(res2.response.text());
    } catch(e2) {
      console.error("Failed 1.5-flash:", e2.message);
      try {
        console.log("Testing gemini-pro");
        const model3 = genAI.getGenerativeModel({ model: "gemini-pro" });
        const res3 = await model3.generateContent("Oi");
        console.log(res3.response.text());
      } catch(e3) {
        console.error("Failed gemini-pro:", e3.message);
      }
    }
  }
}
listModels();
