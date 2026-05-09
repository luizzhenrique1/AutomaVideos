const axios = require('axios');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
// Using a default voice ID (e.g., Adam or another standard voice)
const VOICE_ID = 'CwhRBWXzGAHq8TQ4Fs17'; 

async function gerarAudioComTimestamps(texto, outputAudioPath, outputJsonPath) {
  try {
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}/with-timestamps`;
    
    const response = await axios.post(url, {
      text: texto,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75
      }
    }, {
      headers: {
        'xi-api-key': ELEVENLABS_API_KEY,
        'Content-Type': 'application/json'
      }
    });

    const { audio_base64, alignment } = response.data;

    // Save audio
    const audioBuffer = Buffer.from(audio_base64, 'base64');
    fs.writeFileSync(outputAudioPath, audioBuffer);

    // Parse character timestamps into word timestamps
    const words = [];
    let currentWord = '';
    let currentWordStart = null;
    let currentWordEnd = null;

    for (let i = 0; i < alignment.characters.length; i++) {
      const char = alignment.characters[i];
      const start = alignment.character_start_times_seconds[i];
      const end = alignment.character_end_times_seconds[i];

      if (char !== ' ' && char !== '\n' && char !== '\r') {
        if (currentWord === '') {
          currentWordStart = start;
        }
        currentWord += char;
        currentWordEnd = end;
      } else {
        if (currentWord !== '') {
          words.push({
            word: currentWord,
            start: currentWordStart,
            end: currentWordEnd
          });
          currentWord = '';
        }
      }
    }
    // Add the last word if any
    if (currentWord !== '') {
      words.push({
        word: currentWord,
        start: currentWordStart,
        end: currentWordEnd
      });
    }

    // Save timestamps
    fs.writeFileSync(outputJsonPath, JSON.stringify(words, null, 2));
    
    return { audioPath: outputAudioPath, jsonPath: outputJsonPath, words };
  } catch (error) {
    console.error("Erro na ElevenLabs:", error.response ? error.response.data : error.message);
    throw error;
  }
}

module.exports = { gerarAudioComTimestamps };
