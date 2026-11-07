# ShiftPWA - SaaS de Câmbio Cripto Descentralizado (Next.js 15 PWA)

Aplicativo PWA de troca de criptomoedas (*Crypto Swaps*) sem custódia (*non-custodial*), ultra-rápido, desenvolvido em **Next.js 15 (App Router)**, **React 19**, **TypeScript** e **Tailwind CSS**, com design minimalista de alto padrão inspirado na **Phantom Wallet**.

O sistema consome a infraestrutura da **SideShift.ai V2**, suporta mais de 200 criptoativos e opera com taxa de afiliado configurável diretamente via **variáveis de ambiente na Vercel**.

---

## 🎨 Design System: Phantom Clean Luxury

- `--phantom-bg: #FAF7F2;` — Fundo primário marfim/creme suave
- `--phantom-border: #E9E1D3;` — Linhas, divisores e bordas sutis em areia
- `--phantom-gold: #C2A878;` — Acentos nobres em ouro champanhe
- `--phantom-charcoal: #2A2A2A;` — Tipografia carvão e ícones secundários
- `--phantom-black: #0F0F0F;` — Preto profundo para títulos e botões de alta conversão
- `--phantom-surface: #FFFFFF;` — Superfície dos cartões elevados com sombra suave

---

## 🛡️ Segurança & Blindagem de Lucro (BFF)

Ao contrário de arquiteturas onde as requisições partem do navegador do cliente (onde qualquer usuário pode adulterar parâmetros via DevTools):

1. **Blindagem de Comissão e Afiliado:** As requisições de cotação e criação de ordens passam por Route Handlers internos protegidos (`/api/swap/quote`, `/api/swap/fixed`, `/api/swap/variable`). O servidor injeta o `SIDESHIFT_AFFILIATE_ID` e a `COMMISSION_RATE` configurados nas variáveis de ambiente seguras da Vercel. Nenhum cliente consegue burlar ou zerar a comissão.
2. **Privacidade Total de Depósito:** Geração de QR Code 100% **local** no navegador via Canvas nativo, sem enviar os endereços de carteira dos seus usuários para APIs de terceiros.
3. **Conformidade de Jurisdição (`x-user-ip`):** O backend extrai o IP real do usuário através do header `x-forwarded-for` e o encaminha para a SideShift.
4. **Assinatura Ed25519 Opcional:** Suporte nativo à assinatura criptográfica offline caso configurada a chave secreta.

---

## 📱 Telas & Funcionalidades

1. **Troca Instantânea (`/`)**
   - Alternância entre **Taxa Fixa** (garantida por 15 minutos) e **Taxa Variável** (melhor preço de mercado).
   - Validador rigoroso de endereços de carteira multichain (EVM, Solana, Bitcoin SegWit/Taproot/Legacy, Tron, Monero, TON, Ripple, Doge, etc.).
   - Campo para colar com 1 clique e campo de segurança para carteira de estorno (*Refund Address*).
2. **Modal de Seleção de Tokens**
   - *Bottom-sheet* moderno com busca instantânea e filtros por blockchain.
3. **Ordem Ativa & Depósito (`/deposit/[id]`)**
   - QR Code gerado localmente, contador regressivo e cópia rápida de endereço/memo.
4. **Rastreador ao Vivo (`/tracker/[id]`)**
   - Stepper vertical de 4 etapas com atualização automática a cada 5 segundos.
   - Links diretos para os exploradores de bloco e chat de suporte oficial 24/7.
5. **Mercado de Moedas (`/coins`)**
   - Catálogo de mais de 200 moedas com busca e ação direta de troca.
6. **Atividade & Histórico (`/history`)**
   - Minhas Trocas persistidas em `localStorage` e Feed Global da rede SideShift.
7. **Ajustes & PWA (`/settings`)**
   - Instalação do app PWA em smartphone ou desktop.
   - Gestor para salvar carteiras de reembolso padrão.

---

## ⚙️ Variáveis de Ambiente (Vercel & Local)

Crie um arquivo `.env.local` na raiz do projeto (ou adicione no dashboard da **Vercel** em *Settings > Environment Variables*):

```bash
# ID da sua conta na SideShift (Obrigatório para receber as comissões)
SIDESHIFT_AFFILIATE_ID=3XpIPwRI7

# Taxa de Comissão (0.02 = 2%, configurável livremente de 0 a 0.02)
COMMISSION_RATE=0.02

# Chave Secreta Ed25519 (Opcional - Usada apenas no servidor para assinaturas)
SIDESHIFT_SECRET_KEY=97583e86e336ce6db02b39e2686e5021af37036b24ce21d6eed62154c0b2982d

# URL Base da SideShift
SIDESHIFT_API_BASE_URL=https://sideshift.ai/api/v2

# Exibição Pública na Interface
NEXT_PUBLIC_COMMISSION_PERCENTAGE=2.0
NEXT_PUBLIC_AFFILIATE_ID=3XpIPwRI7
```

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- [Node.js 18+](https://nodejs.org/) instalado.
- Gerenciador de pacotes `pnpm` ou `npm`.

### Executar em Desenvolvimento
```bash
# 1. Instalar dependências
pnpm install

# 2. Executar o servidor de desenvolvimento
pnpm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no seu navegador.

---

## 🌐 Deploy na Vercel

O projeto foi construído para deploy com **zero configuração** na Vercel:
1. Conecte o repositório no dashboard da [Vercel](https://vercel.com).
2. Adicione as variáveis de ambiente (`SIDESHIFT_AFFILIATE_ID`, `COMMISSION_RATE`, etc.).
3. Clique em **Deploy**.
4. Pronto! O SaaS estará ativo na CDN global Edge da Vercel com carregamento instantâneo.
