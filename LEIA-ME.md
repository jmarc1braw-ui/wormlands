# Wormlands — app de PC e celular

O jogo continua sendo o mesmo `wormlands.html`; este projeto só "embala" ele como app de verdade.

## O que tem aqui

| Pasta / arquivo | O que é |
|---|---|
| `game/wormlands.html` | **O jogo original.** Para atualizar o app, troque só este arquivo. |
| `src/touch.html` | Controles de toque (joystick, ATIRAR, PULAR, GANCHO, ARMA, BOLA, CORRIDA, zoom, pausa). Só aparecem em tela de toque. |
| `www/` | Versão final montada (jogo + toque + fontes offline + PWA). Gerada pelo `build-www.js`. |
| `main.js` | App de PC (Electron). |
| `android/` | Projeto Android (Capacitor) — tela cheia, deitado, tela não apaga, botão voltar = pausa. |
| `.github/workflows/gerar-apps.yml` | Gera o APK e o instalador do Windows de graça no GitHub. |

## Controles no celular
- **Joystick (esquerda):** anda; empurrar pra cima pula, pra baixo desce.
- **Tocar/arrastar na tela:** mira e atira (como o mouse). O botão **TOQUE ATIRA / SÓ MIRA** troca o modo, aí você atira pelo botão **ATIRAR**.
- **ARMA** troca de arma · **GANCHO** lança/solta a corda · **BOLA** (segurar) = Shift · **CORRIDA** = tecla C · **− / +** zoom · **II** pausa.

## Gerar o APK (Android) e o instalador do Windows — grátis, sem instalar nada
1. Crie uma conta em github.com e um repositório novo (ex: `wormlands`).
2. Na página do repositório: **Add file → Upload files** e arraste **todo o conteúdo** desta pasta (incluindo a pasta `.github`). Commit.
   - Se o navegador não mostrar a pasta `.github` (ela é "oculta"), crie o arquivo pelo site: **Add file → Create new file**, nome `.github/workflows/gerar-apps.yml`, e cole o conteúdo.
3. Vá na aba **Actions** e espere uns 10 min (bolinha verde).
4. Vá em **Releases** (lado direito da página do repositório): lá estão
   - `Wormlands.apk` → abra no celular e instale (permita "instalar apps desconhecidos").
   - `Wormlands-Instalador.exe` → instalador do Windows com atalho.
   - `Wormlands-Portatil.exe` → roda sem instalar.

Toda vez que você trocar o `game/wormlands.html` no GitHub, ele gera tudo de novo sozinho.

**Versão web instalável (opcional):** no repositório, **Settings → Pages → Source: GitHub Actions**. O jogo fica em `https://SEU-USUARIO.github.io/wormlands/` e dá pra "Adicionar à tela inicial" no celular ou "Instalar" no Chrome do PC. (Pages grátis só em repositório público.)

## Chave do Android
`android/app/wormlands.keystore` assina o APK. **Não perca esse arquivo:** é ele que deixa você instalar versões novas por cima da antiga. Para publicar na Play Store, troque as senhas em `android/app/build.gradle` e deixe o repositório privado.

## Rodar no próprio PC (opcional, precisa do Node.js)
```
npm install
npm run build:www     # remonta www/ a partir do game/wormlands.html
npm start             # abre o app de PC
npm run pc:win        # gera o .exe (no Windows)
```
Para abrir no Android Studio: `npx cap sync android` e depois abra a pasta `android/`.
