require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    console.log("Usando chave:", apiKey.substring(0, 6) + "..." + apiKey.substring(apiKey.length - 4));
    const genAI = new GoogleGenerativeAI(apiKey);
    
    try {
        // O SDK não tem um método direto listModels acessível facilmente no genAI, 
        // mas podemos tentar instanciar modelos comuns e ver o erro.
        const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-1.0-pro", "gemini-2.0-flash-exp"];
        
        for (const m of models) {
            try {
                const model = genAI.getGenerativeModel({ model: m });
                await model.generateContent("test");
                console.log(`✅ Modelo ${m} está disponível!`);
            } catch (e) {
                console.log(`❌ Modelo ${m} falhou: ${e.message}`);
            }
        }
    } catch (error) {
        console.error("Erro geral:", error);
    }
}

listModels();
