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

## Logos das universidades

Ficam em `src/assets/logos/` e são ligados a cada uma no campo `logo` de `universities`. Sem logo, o cartão mostra o número da universidade no mapa.

## Seguidores do Instagram

O contador usa `instagram.followers`, em `portfolioContent.ts`. Para mostrar o número do momento, crie na Vercel a variável `INSTAGRAM_TOKEN` com o token da API do Instagram (só para contas profissionais, vale 60 dias). A função `api/instagram.js` consulta o Instagram uma vez por hora, e o token nunca chega ao navegador.

## Publicar

A Vercel está ligada a este repositório: cada push na branch `main` publica o site em https://nathanpinaffi.vercel.app.
