const { exec } = require('child_process');
const path = require('path');

function baixarFundoRandomico(outputPath) {
  return new Promise((resolve, reject) => {
    const temas = [
      "satisfying 4k shorts no copyright", 
      "minecraft parkour gameplay no copyright shorts",
      "oddly satisfying video 4k shorts",
      "minecraft speedrun parkour shorts no copyright",
      "kinetic sand satisfying shorts",
      "hydraulic press satisfying shorts no copyright",
      "minecraft skyblock parkour shorts"
    ];
    const temaSorteado = temas[Math.floor(Math.random() * temas.length)];

    console.log(`Baixando vídeo de fundo: ${temaSorteado}`);

    // --no-update hides the update warning
    // --download-sections limits to the first 60 seconds
    const comando = `yt-dlp "ytsearch1:${temaSorteado}" -f "bestvideo[height<=1080][ext=mp4]" -o "${outputPath}" --download-sections "*00:00:00-00:01:00" --force-overwrites --no-update`;

    exec(comando, (error, stdout, stderr) => {
      if (error) {
        console.error(`Erro ao baixar fundo: ${error.message}`);
        return reject(error);
      }
      console.log(`Fundo baixado com sucesso em: ${outputPath}`);
      resolve(outputPath);
    });
  });
}

module.exports = { baixarFundoRandomico };
