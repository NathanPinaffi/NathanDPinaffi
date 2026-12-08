# Portfólio de Nathan Pinaffi

Página única em React, Vite, TypeScript e Tailwind CSS, com GSAP ScrollTrigger, Framer Motion, Lenis e KaTeX.

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/, pronta para Vercel, Netlify ou GitHub Pages
```

## Onde mudar cada coisa

| O quê | Arquivo |
| --- | --- |
| Todos os textos (PT e EN), projetos, links e publicações | `src/data/portfolioContent.ts` |
| Repositórios em destaque, SisProva e linha do tempo | `repositories`, `sisprova` e `milestones`, no mesmo arquivo |
| Vídeos e perfil do Instagram | `reels` e `instagram`, no mesmo arquivo (capas 4:5 em `src/assets/`) |
| Cores e fontes | `src/styles.css`, bloco `@theme` |
| Cores e formas do cenário | `src/canvas/scenes.ts` |
| Contas escritas no fundo, por trecho da história | `src/canvas/chalk.ts`, lista `CALCULATIONS` |
| Objetos flutuantes e paralaxe | `FloatingObjects` em `src/components/NarrativeStream.tsx` |
| Efeito de vidro | `src/styles.css`, utilitário `glass` |
| Fotos (800 x 1140, fundo transparente) | `src/assets/` |

## Destaques de giz

Nos textos da história, `[[trecho]]` é sublinhado e `((trecho))` é circulado conforme a rolagem. Use trechos curtos, que caibam em uma linha no celular.

## Publicar no caderno

Acrescente um objeto no início de `posts`. O corpo aceita blocos `text`, `heading`, `math` (LaTeX) e `code`. Dentro de um texto, `$...$` vira fórmula.
As publicações com `sample: true` são exemplos: revise o conteúdo e apague o campo para mostrar a data no lugar de "Texto de exemplo".

## Como o cenário funciona

São sempre as mesmas 48 linhas de 48 pontos. Cada cena em `scenes.ts` diz onde os pontos ficam, e cada elemento com `data-scene="n"` puxa o desenho da forma `n - 1` para a forma `n` durante a rolagem. Quem usa `prefers-reduced-motion` vê as formas paradas, sem rolagem com inércia. O botão no canto da tela pausa as animações para qualquer pessoa.

As letras de giz foram traçadas a partir das fontes Caveat e Mynerve (licença SIL Open Font).

## Brasões das universidades

O cartão já reserva o espaço ao lado do nome. Coloque o arquivo oficial de cada uma em `public/logos/` e informe o caminho no campo `logo` de `universities`. Antes de publicar, confira a política de uso de marca de cada instituição.

## Publicar

**GitHub Pages:** envie o projeto para a branch `main` de um repositório e, em Settings > Pages, escolha "GitHub Actions" como origem. Cada novo envio publica o site sozinho (`.github/workflows/deploy.yml`). Em um repositório chamado `NathanPinaffi.github.io`, o endereço fica `https://nathanpinaffi.github.io`.

**Vercel:** importe o mesmo repositório. A Vercel reconhece o Vite e usa `npm run build` e a pasta `dist`.
