# Guia Interativo CCXP26 (PWA)

Guia rápido, prático, responsivo e **100% funcional offline** para visitantes da **CCXP 2026 (03, 04 e 05 de dezembro — São Paulo Expo)**.

## Principais Recursos

- **Instalável como App (PWA), Otimizado para iPhone (iOS) & Android e Econômico na Netlify (Plano Gratuito)**: detecção automática de iOS vs Android (proteção completa de *safe-area* para Notch / Dynamic Island / Safari no iPhone), 100% estático (zero serverless/edge functions), mapa oficial otimizado em WebP (~235 KB), referências visuais externas (0 bytes de banda na Netlify) e cache agressivo via Service Worker (Workbox).
- **Hoje / Radar Ao Vivo (3 dias: Qui 03 Marvel Day, Sex 04 e Sáb 05)**: painel rápido com destaques de cada dia (com descrições), contagem regressiva, **Modo Simulação Ao Vivo** ("Acontecendo Agora" e "Começa em Breve"), atalhos rápidos e avisos oficiais da grade.
- **Agenda Completa (409 sessões com descrições)**: 328 registros da grade oficial (98 na Quinta Marvel Day, 113 na Sexta, 117 no Sábado) + 81 sessões complementares de estandes e comunidades, com visualização por horário ou por palco e **detecção automática de conflitos** no roteiro.
- **Mapa Oficial Interativo CCXP26 (88 pontos numerados + 5 Portões)**: planta oficial do pavilhão CCXP26 com **zoom por pinça (2 dedos no celular)**, tela cheia, filtros por categoria (*Acessos, Áreas CCXP, Experiências, Marcas, Estúdios, Lojas*), busca instantânea por nome ou número e vínculo direto com todas as 83 fichas de estandes e lojas.
- **Mapa Interativo do Artists’ Valley (369 artistas)**: planta interativa em SVG fiel ao mapa oficial (fileiras **A até N**) com **zoom por pinça (2 dedos)**, lista com ordenação por **Fileira (A→N)** ou **Alfabética (A→Z)**, descrições, referência visual das obras com legenda, destaque de Convidados e rastreador da **Gincana do Carimbo (6 mesas → Ecobag)**.
- **Explorar**:
  - **114 Ativações & Experiências** (incluindo Nintendo Switch 2, Arena Vingadores, The Lord of the Rings, Harry Potter HBO Max, One Piece, Capcom e todas as **8 missões oficiais da Guilda CCXP**) com descrições, nº oficial no mapa e filtros por acesso.
  - **129 Lojas, Editoras & Marcas** com descrições completas, nº oficial no mapa e destaque para os **38 pontos com venda documentada**.
  - **304 Convidados** com filtro por dia (**Qui 03**, **Sex 04**, **Sáb 05**), descrições, referência visual de trabalhos (com legenda e fonte), painéis, mesa do Valley e preços de Fotos & Autógrafos.
  - **Manual Oficial de Regras CCXP26**: o que levar, o que NÃO levar (squeezes proibidas e aviso de ausência de guarda-volumes para itens barrados), guia Cosplay, informações para PCDs, serviços do Térreo e Mezanino (Portão 4) e checklist offline.
- **Meu Roteiro**: salva agenda dos 3 dias, mesas do Valley (`A → N`), ativações, lojas com nº no mapa, notas rápidas, ponto de encontro, **6 roteiros prontos em 1 toque** (incluindo *Rota Marvel Day — Quinta 03/12*), cópia formatada para WhatsApp e backup/restauração em JSON.

## Desenvolvimento Local

```bash
npm install
npm run dev
```

## Publicação na Netlify

O projeto já inclui `netlify.toml` e `public/_redirects` configurados para SPA + PWA estático:

1. Conecte o repositório na [Netlify](https://app.netlify.com/) (ou arraste a pasta `dist/` após rodar `npm run build`).
2. **Build command**: `npm run build`
3. **Publish directory**: `dist`
