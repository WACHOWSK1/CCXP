# Guia Interativo CCXP26 (PWA)

Guia rápido, prático, responsivo e **100% funcional offline** para visitantes da **CCXP 2026 (04 e 05 de dezembro — São Paulo Expo)**.

## Principais Recursos

- **Instalável como App (PWA)**: suporte a instalação no celular (Android/Chrome e iOS/Safari) com ícones oficiais, modo tela cheia e cache completo offline via Service Worker (Workbox) — funciona mesmo com sinal fraco dentro do pavilhão.
- **Hoje / Radar Ao Vivo**: painel rápido com destaques do dia, contagem regressiva, **Modo Simulação Ao Vivo** (para testar a visualização "Acontecendo Agora" e "Começa em Breve" antes do evento), atalhos rápidos e avisos oficiais de horários divergentes.
- **Agenda Completa (283 sessões)**: 230 registros da grade oficial (palcos, Dimensão RPG, Fotos & Autógrafos, Autógrafos Valley) + 53 sessões complementares de estandes e comunidades (Hasbro, Red Bull, Guilda CCXP, Grok Games, Forge Geek), com visualização por horário ou por palco e **detecção automática de conflitos** no roteiro.
- **Mapa Interativo do Artists’ Valley (369 artistas)**: planta interativa em SVG fiel ao mapa oficial (fileiras **A até N**, ilhas **C** e **L**, **Chiaroscuro Studios** e **Entrada Público**), com zoom, salto rápido por fileira, destaque de Convidados, rastreador da **Gincana do Carimbo (6 mesas → Ecobag)** e busca instantânea por artista ou número da mesa.
- **Explorar**:
  - **104 Ativações & Experiências** filtráveis por forma de acesso (Reserva/QR/App, Senhas, Ordem de Chegada, Guildas).
  - **115 Lojas, Editoras & Marcas** com destaque para os 24 pontos com venda documentada.
  - **179 Convidados** com ficha unificada cruzando painéis, mesa do Valley e preços de Fotos & Autógrafos.
  - **Guia & Mapas**: endereços confirmados da CCXP26, planta de referência do pavilhão com zoom, tabela de valores da Mundo Ticket, horários Regular vs Epic Pass e checklist de sobrevivência salvo offline.
- **Meu Roteiro**: salva agenda, mesas do Valley (ordenadas automaticamente de `A → N` para evitar voltas), ativações, notas rápidas, ponto de encontro, **5 roteiros prontos em 1 toque**, cópia formatada para WhatsApp e backup/restauração em JSON.
- **Modo Escuro & Modo Claro (Alto Contraste)**: alternância rápida no topo para economizar bateria no pavilhão ou melhorar leitura sob luz forte nas filas externas.

## Desenvolvimento Local

```bash
npm install
npm run dev
```

## Publicação na Netlify

O projeto já inclui `netlify.toml` e `public/_redirects` configurados para SPA + PWA:

1. Conecte o repositório na [Netlify](https://app.netlify.com/) (ou arraste a pasta `dist/` após rodar `npm run build`).
2. **Build command**: `npm run build`
3. **Publish directory**: `dist`
