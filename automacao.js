const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const axios = require('axios');
require('dotenv').config({ override: true });

const { gerarTexto } = require('./scripts/llm');
const { gerarAudioComTimestamps } = require('./scripts/elevenlabs');
const { baixarFundoRandomico } = require('./scripts/ytdlp');

const PUBLIC_DIR = path.join(__dirname, 'public');
const OUTPUT_DIR = path.join(__dirname, 'output');
const MUSICAS_DIR = path.join(__dirname, 'musicas');
const ASSETS_AUDIO_DIR = path.join(__dirname, 'audio');

// Garante que as pastas existam
[PUBLIC_DIR, OUTPUT_DIR, MUSICAS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
});

// Copia o redcircle.png para public
const redCircleSrc = path.join(__dirname, 'red circle png.png');
if (fs.existsSync(redCircleSrc)) {
  fs.copyFileSync(redCircleSrc, path.join(PUBLIC_DIR, 'redcircle.png'));
}

// Copia a pasta de áudio (SFX) para public/audio
const publicAudioDir = path.join(PUBLIC_DIR, 'audio');
if (!fs.existsSync(publicAudioDir)) fs.mkdirSync(publicAudioDir);
if (fs.existsSync(ASSETS_AUDIO_DIR)) {
  const audioFiles = fs.readdirSync(ASSETS_AUDIO_DIR);
  audioFiles.forEach(file => {
    fs.copyFileSync(path.join(ASSETS_AUDIO_DIR, file), path.join(publicAudioDir, file));
  });
}

async function baixarImagem(url, dest) {
  try {
    const response = await axios({
      url,
      method: 'GET',
      responseType: 'stream'
    });
    return new Promise((resolve, reject) => {
      const writer = fs.createWriteStream(dest);
      response.data.pipe(writer);
      writer.on('finish', resolve);
      writer.on('error', reject);
    });
  } catch (e) {
    throw new Error(`Falha ao baixar imagem: ${e.message}`);
  }
}

function extrairEmojisETextoLimpo(script) {
  const words = script.split(/\s+/);
  const cleanWords = [];
  const emojiMap = {};

  words.forEach((w) => {
    // Check if word contains emoji in parentheses
    const match = w.match(/\((.*?)\)/);
    if (match) {
      // It has parentheses. If it's just the parentheses like "(🚀)", attach to previous word.
      const wordWithoutParentheses = w.replace(/\(.*?\)/g, '').trim();
      if (wordWithoutParentheses) {
        cleanWords.push(wordWithoutParentheses);
        emojiMap[cleanWords.length - 1] = match[1];
      } else {
        if (cleanWords.length > 0) {
          emojiMap[cleanWords.length - 1] = match[1];
        }
      }
    } else {
      if (w.trim()) {
        cleanWords.push(w);
      }
    }
  });

  return {
    cleanScript: cleanWords.join(' '),
    emojiMap
  };
}

async function main() {
  try {
    const tema = process.argv[2] || "Misterios do Oceano";
    console.log(`[1] Gerando roteiro e palavras-chave com Gemini sobre: ${tema}...`);
    
    const promptRoteiro = `Gere um roteiro de curiosidade de 20 segundos sobre ${tema}. Comece com um gancho impactante, 3 fatos rápidos e um loop final. Regra: Insira um emoji relevante entre parênteses ao lado de palavras-chave (ex: Marte (🚀)) para que eu possa usá-los na edição. Não coloque formatações como negrito ou cabeçalhos, apenas o texto falado.`;
    
    let roteiroText = await gerarTexto(promptRoteiro);
    
    console.log("[1.1] Gerando palavras-chave para imagens...");
    const keywordPrompt = `Com base neste roteiro: "${roteiroText}", gere APENAS 4 palavras-chave simples em INGLÊS (uma por linha) para busca de imagens ilustrativas. Ex: "galaxy", "black hole", "star".`;
    const keywordsRaw = await gerarTexto(keywordPrompt);
    const keywords = keywordsRaw.split('\n').map(k => k.replace(/^\d+\.\s*/, '').trim()).filter(k => k !== '');

    console.log("Palavras-chave para imagens:", keywords);

    console.log(`[1.2] Baixando imagens ilustrativas...`);
    for (let i = 0; i < keywords.length; i++) {
      const keyword = keywords[i];
      const imgPath = path.join(PUBLIC_DIR, `image${i}.png`);
      const imgUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(keyword)}?width=520&height=520&nologo=true&seed=${Math.floor(Math.random() * 1000)}`;
      
      console.log(`    - Baixando (${i+1}/${keywords.length}): ${keyword}...`);
      try {
        await baixarImagem(imgUrl, imgPath);
      } catch (e) {
        console.warn(`    ⚠️ Erro ao baixar ${keyword}, usando fallback...`);
        // Fallback para uma imagem genérica ou apenas ignorar
      }
    }

    console.log(`[2] Limpando roteiro e extraindo emojis...`);
    const { cleanScript, emojiMap } = extrairEmojisETextoLimpo(roteiroText);
    
    const audioPath = path.join(PUBLIC_DIR, 'narra.mp3');
    const timestampsPath = path.join(PUBLIC_DIR, 'timestamps.json');

    console.log(`[3] Gerando voz na ElevenLabs...`);
    const { words: timestampsWords } = await gerarAudioComTimestamps(cleanScript, audioPath, timestampsPath);
    
    // [4] Acelerar áudio e ajustar timestamps
    const audioSpeed = 1.15;
    console.log(`[4] Acelerando áudio em ${audioSpeed}x...`);
    
    const audioOriginalPath = path.join(PUBLIC_DIR, 'narra_original.mp3');
    fs.renameSync(audioPath, audioOriginalPath);
    
    try {
      execSync(`ffmpeg -i "${audioOriginalPath}" -filter:a "atempo=${audioSpeed}" -y "${audioPath}"`, { stdio: 'ignore' });
    } catch (e) {
      console.warn("Aviso: FFmpeg não encontrado ou falhou. Mantendo áudio original.");
      fs.renameSync(audioOriginalPath, audioPath);
    }

    // Ajusta timestamps proporcionalmente
    timestampsWords.forEach(w => {
      w.start /= audioSpeed;
      w.end /= audioSpeed;
    });

    for (let i = 0; i < timestampsWords.length; i++) {
      if (emojiMap[i]) {
        timestampsWords[i].emoji = emojiMap[i];
      }
    }
    fs.writeFileSync(timestampsPath, JSON.stringify(timestampsWords, null, 2));

    const bgPath = path.join(PUBLIC_DIR, 'background.mp4');
    console.log(`[5] Baixando fundo com yt-dlp...`);
    await baixarFundoRandomico(bgPath);

    console.log(`[6] Selecionando música aleatória...`);
    let musicPublicPath = '';
    const musicas = fs.readdirSync(MUSICAS_DIR).filter(file => file.endsWith('.mp3'));
    if (musicas.length > 0) {
      const musicFile = musicas[Math.floor(Math.random() * musicas.length)];
      const originalMusicPath = path.join(MUSICAS_DIR, musicFile);
      musicPublicPath = path.join(PUBLIC_DIR, 'music.mp3');
      fs.copyFileSync(originalMusicPath, musicPublicPath);
    }

    const lastWord = timestampsWords[timestampsWords.length - 1];
    const durationSeconds = lastWord ? lastWord.end + 2 : 20;
    const fps = 30;
    const durationInFrames = Math.max(Math.ceil(durationSeconds * fps), 30);

    const inputProps = {
      bgPath: 'background.mp4',
      audioPath: 'narra.mp3',
      musicPath: musicPublicPath ? 'music.mp3' : null,
      timestampsData: timestampsWords,
      imageKeywords: keywords,
      durationInFrames,
      useLocalImages: true
    };

    const propsPath = path.join(PUBLIC_DIR, 'inputProps.json');
    fs.writeFileSync(propsPath, JSON.stringify(inputProps, null, 2));

    const outputPath = path.join(OUTPUT_DIR, 'video_pronto.mp4');

    console.log(`[7] Renderizando vídeo com Remotion... (Isso pode demorar)`);
    // npx remotion render <entry> <composition-id> <output> --props=<props>
    const remotionCmd = `npx remotion render remotion/index.js MainVideo "${outputPath}" --props="${propsPath}"`;
    execSync(remotionCmd, { stdio: 'inherit' });

    console.log(`\n✅ Vídeo gerado com sucesso em: ${outputPath}`);

  } catch (error) {
    console.error("Erro na execução da automação:", error);
  }
}

main();
