# Guia Interativo CCXP26 (PWA)

Guia rápido, prático, responsivo e **100% funcional offline** para visitantes da **CCXP 2026 (04 e 05 de dezembro — São Paulo Expo)**.

## Principais Recursos

- **Instalável como App (PWA) & Econômico na Netlify (Plano Gratuito)**: 100% estático (zero serverless/edge functions), mapa oficial otimizado em WebP (~235 KB), referências visuais dos artistas carregadas sob demanda direto dos servidores da CCXP (0 bytes de banda na Netlify) e cache agressivo via Service Worker (Workbox) + `Cache-Control: immutable`.
- **Hoje / Radar Ao Vivo**: painel rápido com destaques do dia (com descrições), contagem regressiva, **Modo Simulação Ao Vivo** ("Acontecendo Agora" e "Começa em Breve"), atalhos rápidos e avisos oficiais de horários divergentes.
- **Agenda Completa (283 sessões com descrições)**: 230 registros da grade oficial atualizada (incluindo *MEGA PAINEL DOS COLECIONÁVEIS*, *Hadestown*, *RENT 30 Anos* e *Miraculous*) + 53 sessões complementares de estandes e comunidades, com visualização por horário ou por palco e **detecção automática de conflitos** no roteiro.
- **Mapa Oficial Interativo CCXP26 (88 pontos numerados + 5 Portões)**: planta oficial do pavilhão CCXP26 com zoom, tela cheia, filtros por categoria (*Acessos, Áreas CCXP, Experiências, Marcas, Estúdios, Lojas*), busca instantânea por nome ou número e vínculo direto com as fichas das marcas e ativações.
- **Mapa Interativo do Artists’ Valley (369 artistas)**: planta interativa em SVG fiel ao mapa oficial (fileiras **A até N**, ilhas **C** e **L**, **Chiaroscuro Studios** e **Entrada Público**), com descrições, referência visual das obras com legenda, salto rápido por fileira, destaque de Convidados e rastreador da **Gincana do Carimbo (6 mesas → Ecobag)**.
- **Explorar**:
  - **104 Ativações & Experiências** com descrições, nº oficial no mapa, link de agendamento (ex: HBO Max) e filtros por forma de acesso.
  - **115 Lojas, Editoras & Marcas** com descrições completas, nº oficial no mapa e destaque para os 24 pontos com venda documentada.
  - **211 Convidados** com descrições, referência visual de trabalhos (com legenda e fonte), painéis, mesa do Valley e preços de Fotos & Autógrafos.
  - **Manual Oficial de Regras CCXP26**: o que levar, o que NÃO levar (alerta de squeezes proibidas e ausência de guarda-volumes para itens barrados), guia Cosplay, informações para PCDs, serviços do Térreo e Mezanino (acesso Portão 4) e checklist salvo offline.
- **Meu Roteiro**: salva agenda, mesas do Valley (ordenadas automaticamente de `A → N`), ativações, lojas com nº no mapa, notas rápidas, ponto de encontro, **5 roteiros prontos em 1 toque**, cópia formatada para WhatsApp e backup/restauração em JSON.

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
