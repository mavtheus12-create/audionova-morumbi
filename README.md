# AudioNova Morumbi

- **Ver o site:** abra `audionova-morumbi.html` no navegador (arquivo único, funciona sem internet).
- **Editar:** `npm install` e `npm run dev`.
- **Publicar no GitHub Pages:** em Settings > Pages, escolha Source: GitHub Actions. Depois, em Actions >
  Publicar site, clique em Run workflow. Daí em diante, cada envio para a `main` atualiza o site.
- **Publicar em outra hospedagem:** `npm run build` e envie a pasta `dist/`.
- **Gerar o arquivo único de novo:** `npm run arquivo-unico`.

## Onde mudar as coisas

| O quê | Onde |
| --- | --- |
| Textos, WhatsApp, Instagram, endereço, aparelhos, publicações | `src/lib/content.ts` |
| Cores e tamanhos de letra | `src/index.css` (início do arquivo) |
| Movimento e luz dos aparelhos 3D | `src/lib/palco.ts` |
| Imagens | `src/assets/` |

## Os aparelhos 3D

Modelos esculpidos à mão em `scripts/modelar.py`, seguindo as fotos oficiais do site da AudioNova. Cada
peça (corpo, botão, luz, contatos, fio, receptor) é separada, com material próprio. As partes que as fotos
não mostram e as medidas são estimadas: não são o desenho técnico da Phonak.

- Refazer um modelo: `python3 scripts/modelar.py sphere` (ou `ultra`, `virto`, `lyric`). Precisa de numpy,
  scikit-image e fast-simplification.
- Materiais e luz: `src/lib/modelos.ts`.
- Partes que se pode tocar e perguntas do guia: `pontos` e `escolha`, no `content.ts`.
- `src/assets/*-poster.webp` são imagens dos próprios modelos, usadas se o 3D não abrir.

## As publicações do Instagram

São quatro publicações escolhidas em dezembro de 2026, com link para o original. Não se atualizam
sozinhas: troque em `publicacoes`, no `content.ts`. Para atualizar automaticamente é preciso conectar a
conta da loja pela API oficial do Instagram.

## Antes de publicar

- Confirme o uso das imagens e das marcas (AudioNova, Phonak e as pessoas que aparecem nas publicações).
- Confira os dados técnicos, os textos das partes e as regras do guia "Qual combina com você?" com o
  fonoaudiólogo da loja.
- Faltam no site os horários de atendimento: não constam no perfil.
