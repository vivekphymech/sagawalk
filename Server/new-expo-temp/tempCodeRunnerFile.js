const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI("AIzaSyAbWJy4HVApIaa31QLdy4d2VgG4B_svDUY");

const results = [];

(async () => {
  for (let i = 0; i < 6; i++) {
    try {
      const prompt = 'explain quantum entanglement';
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });

      // Await this
      const result = await model.generateContent(prompt);

      // Also await .text() call
      const response = await result.response;
      const text = await response.text();

      results.push({ iteration: i, response: text });
      console.log(`Iteration ${i}`);
    } catch (error) {
      console.error(`Error sending request to Gemini API in iteration ${i}:`, error);
    }
  }
})();
