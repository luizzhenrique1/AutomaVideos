# AutomaVideo - Automação de Vídeos Virais

Este projeto automatiza a criação de vídeos curtos (16:9 ou Shorts) usando IA para roteiro, voz, imagens e edição.

## 🚀 Funcionalidades

- **Roteiro Inteligente:** Usa Google Gemini para criar roteiros com ganchos de retenção.
- **Voz Realista:** Integração com ElevenLabs para narração de alta qualidade.
- **Imagens Dinâmicas:** Geração de imagens via Pollinations AI com base no contexto do roteiro.
- **Fundo Automático:** Download de vídeos de fundo aleatórios (ex: Minecraft parkour, GTA) via `yt-dlp`.
- **Edição Programática:** Renderização automática usando Remotion, incluindo legendas estilo CapCut e SFX.

## 🛠️ Pré-requisitos

Antes de começar, você precisará ter instalado:
- [Node.js](https://nodejs.org/) (versão 16 ou superior)
- [FFmpeg](https://ffmpeg.org/) (essencial para processamento de áudio e vídeo)
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) (para baixar os vídeos de fundo)

## ⚙️ Configuração

1. Clone o projeto ou extraia o backup.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Configure o arquivo `.env` na raiz do projeto:
   ```env
   GEMINI_API_KEY=sua_chave_aqui
   ELEVENLABS_API_KEY=sua_chave_aqui
   ELEVENLABS_VOICE_ID=id_da_voz_aqui
   ```

## 📂 Estrutura de Pastas

- `/audio`: Efeitos sonoros (SFX).
- `/musicas`: Trilhas sonoras de fundo (coloque seus .mp3 aqui).
- `/remotion`: Código-fonte da composição do vídeo.
- `/scripts`: Módulos auxiliares (LLM, ElevenLabs, etc).
- `/public`: Arquivos temporários usados durante a renderização.
- `/output`: Onde o vídeo final será salvo.

## 🎮 Como Usar

Para gerar um vídeo novo, execute o comando abaixo passando o tema desejado:

```bash
node automacao.js "Seu Tema Aqui"
```

O script irá:
1. Gerar o roteiro e palavras-chave.
2. Baixar imagens ilustrativas.
3. Gerar a narração com timestamps para as legendas.
4. Baixar um vídeo de fundo aleatório.
5. Renderizar o vídeo final em `output/video_pronto.mp4`.

## ⚡ Otimização de Performance

O projeto foi configurado para rodar de forma leve:
- O desfoque (blur) de fundo foi removido.
- Transições pesadas no vídeo de fundo foram simplificadas para evitar lags na renderização.

---
# AutomaVideos
