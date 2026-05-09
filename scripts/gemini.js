const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ override: true });

const key = process.env.GEMINI_API_KEY;
if (key) {
  console.log(`[DEBUG] Usando chave Gemini: ${key.substring(0, 6)}...${key.substring(key.length - 4)}`);
} else {
  console.log(`[DEBUG] GEMINI_API_KEY não encontrada!`);
}

const genAI = new GoogleGenerativeAI(key);

async function gerarRoteiro(tema) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Gere um roteiro de curiosidade de 20 segundos sobre ${tema}. Comece com um gancho impactante, 3 fatos rápidos e um loop final. Regra: Insira um emoji relevante entre parênteses ao lado de palavras-chave (ex: Marte (🚀)) para que eu possa usá-los na edição. Não coloque formatações como negrito ou cabeçalhos, apenas o texto falado.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    return text;
  } catch (error) {
    console.error("Erro ao gerar roteiro no Gemini:", error);
    throw error;
  }
}

module.exports = { gerarRoteiro };
