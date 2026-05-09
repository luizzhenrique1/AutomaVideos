const axios = require('axios');

async function gerarTexto(prompt) {
  try {
    // Pollinations AI Text API - Gratuito e Open Source
    const response = await axios.post('https://text.pollinations.ai/', {
      messages: [
        { role: 'system', content: 'Você é um roteirista especializado em vídeos curtos e virais.' },
        { role: 'user', content: prompt }
      ],
      model: 'openai', // Pollinations usa esse nome para o modelo principal, mas é gratuito
      seed: Math.floor(Math.random() * 1000000)
    });

    return response.data;
  } catch (error) {
    console.error("Erro ao chamar Pollinations AI:", error.message);
    throw error;
  }
}

module.exports = { gerarTexto };
