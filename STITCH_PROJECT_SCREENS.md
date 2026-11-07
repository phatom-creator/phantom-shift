# Google Stitch - Telas do ShiftPWA (Estilo Phantom Clean Luxury)

> **Projeto Google Stitch:** `projects/9794125392917379853`  
> **Nome do Projeto:** `SideShift PWA - Crypto Swap SaaS`  
> **Design System Oficial:** `Phantom Clean Luxury` (`assets/824966882645151156`)  
> **Estética:** Estilo Phantom Wallet – minimalista, profissional, limpo e de alto padrão (DeFi & Non-Custodial).  
> **Idioma da Interface:** Português do Brasil (PT-BR)  
> **Formato:** Mobile PWA (~390px / Retina 780px)

---

## Paleta de Cores Estrita Aplicada

```css
:root {
  --color-1: #FAF7F2; /* Fundo base suave (creme / marfim clean) */
  --color-2: #E9E1D3; /* Bordas e divisores delicados (areia refinada) */
  --color-3: #C2A878; /* Destaques nobres e acentos primários (dourado champagne) */
  --color-4: #2A2A2A; /* Textos secundários e ícones funcionais (cinza carvão) */
  --color-5: #0F0F0F; /* Títulos em negrito, saldos e botões contrastantes (preto profundo) */
  --color-white: #FFFFFF; /* Superfície dos cartões elevados com sombra suave */
}
```

---

## Telas Oficiais no Google Stitch (Estilo Phantom)

| # | Tela | Screen ID | Título no Stitch | Status |
|---|---|---|---|---|
| **1** | **Troca Instantânea (Home / Swap Principal)** | `45bd748c9bcb477bb6e172d1db0c33db` | `Phantom Clean Swap` | **Concluída** |
| **2** | **Selecionar Ativo & Redes (Bottom-Sheet Modal)** | `631546b38e0749558959c69ee928183f` | `Selecionar Ativo & Redes` | **Concluída** |
| **3** | **Ordem Ativa & QR Code de Depósito (Aguardando Depósito)** | `7d1c04167b4b4476ba65538d71aec5ad` | `Ordem Ativa & QR Code de Depósito` | **Concluída** |
| **4** | **Status do Swap & Rastreador em Tempo Real (Stepper)** | `9ce83c8c97294945b55b063e65a59cba` | `Status do Swap & Rastreador em Tempo Real` | **Concluída** |
| **5** | **Histórico de Transações & Atividade Recente (Minhas Trocas)** | `ddc23d87e2ca4f40bb8f5b55b0cac886` | `Histórico de Transações & Atividade Recente` | **Concluída** |
| **6** | **Preferências & Configurações PWA (Ajustes e Segurança)** | `279ae8bac66d413496cc62ad660008a2` | `Preferências & Configurações PWA` | **Concluída** |

---

## Detalhamento de Cada Tela

### 1. Troca Instantânea (`Phantom Clean Swap`)
- **Visual:** Superfície `#FAF7F2` com cartões brancos `#FFFFFF` conectados com bordas delicadas `#E9E1D3` e raio de 24px.
- **Controle de Modalidade:** Pílulas estilo Phantom alternando entre:
  - `Taxa Garantida (Lock de 15 min)` (Ativa com fundo preto `#0F0F0F` e texto claro).
  - `Melhor Rota (Taxa Variável)`.
- **Seção "Você Paga":**
  - Rótulo suave "Você paga", entrada com número grande `0.5 ETH` em destaque com cotação em reais (`≈ R$ 8.920,00`).
  - Pílula seletora com logo do Ethereum, símbolo `ETH`, tag da rede `Arbitrum` e indicador de saldo (`2.45 ETH`) com botão `MÁX` em dourado champagne `#C2A878`.
- **Botão Central Flutuante:**
  - Botão circular de inversão de direção posicionado na interseção dos cartões com ícone em `#0F0F0F`.
- **Seção "Você Recebe":**
  - Rótulo "Você recebe", valor estimado `0.0165 BTC` (`≈ R$ 8.895,00`), logo do Bitcoin e tag `Rede Principal`.
- **Card de Telemetria e Rota:**
  - Cotação em tempo real: `1 ETH ≈ 0.033 BTC`.
  - Taxa de rede estimada: `R$ 8,50` (Subsidiada).
  - Tempo médio: `~45 segundos`.
  - Tolerância de Slippage configurável (`0.5%`).
- **Botão Principal de Ação:** Botão pill ergonômico de largura total em dourado champagne `#C2A878` (ou preto `#0F0F0F`) com texto "Revisar Troca / Trocar Agora".
- **Barra Inferior Fixa:** Dock estilo Phantom com abas: *Trocar* (ativa), *Tokens*, *Atividade*, *Ajustes*.

---

### 2. Selecionar Ativo & Redes (`Selecionar Ativo & Redes`)
- **Estrutura:** Modal Bottom-Sheet sobreposto com fundo `#FFFFFF`, borda `#E9E1D3` e alça central de arraste.
- **Cabeçalho:** "Selecionar Ativo" com badge discreto "400+ Suportados" e botão fechar circular.
- **Barra de Pesquisa:** Campo clean com ícone de lupa: *"Buscar nome do token, símbolo ou rede..."*.
- **Pílulas de Filtros Rápidos:** `Todos` (ativo), `Populares`, `Solana`, `Ethereum`, `Bitcoin`, `Moedas Estáveis`.
- **Lista de Ativos com Saldos:**
  - **SOL (Solana):** Saldo `4.85 SOL` (`~$722.50 USD`), tag *Nativo*.
  - **ETH (Ethereum):** Saldo `1.20 ETH` (`~$3,840.00 USD`), suporte Arbitrum e Ethereum.
  - **BTC (Bitcoin):** Saldo `0.085 BTC` (`~$5,525.00 USD`), tag *Rede Principal*.
  - **USDC (USD Coin):** Saldo `1,250.00 USDC`, tag *Stablecoin*.
  - **USDT (Tether):** Multi-redes (Arbitrum, BSC, Tron).
  - **XAI (SideShift Token):** Tag *Recompensas de Afiliado*.
- **Indicador de Seleção:** Checkmark dourado `#C2A878` no token atualmente selecionado.
- **Rodapé:** Botão discreto para "Importar token personalizado".

---

### 3. Ordem Ativa & QR Code de Depósito (`Ordem Ativa & QR Code de Depósito`)
- **Cabeçalho:** Identificador da ordem `Ordem #8c9ba87d` com botão copiar e status animado com ponto pulsante `Aguardando Depósito`.
- **Timer de Bloqueio de Taxa:** Barra elegante com contagem regressiva `14:28 restantes`, tag `Slippage 0%` e linha de progresso em dourado champagne.
- **Card Central de Depósito:**
  - Título em destaque: **"Envie exatamente 0.5 ETH"** na rede **Arbitrum One** (`≈ R$ 8.920,00`).
  - QR Code nítido, estilizado com cantos arredondados e logo central do ativo para escaneamento imediato por carteiras móveis.
  - Endereço de Depósito monospaçado (`0xa20916...3b0A2`) com botão pill de 1 clique "Copiar Endereço" e atalho "Abrir na Carteira".
  - Alerta de Segurança em tom âmbar suave: *"Atenção: Envie apenas ETH pela rede Arbitrum One. Envios por outra rede podem resultar em perda dos fundos."*
- **Resumo da Transação:** Valores de envio (0.5 ETH), recebimento (0.0165 BTC), carteira de destino (`bc1qar0s...F472`), carteira de estorno de segurança e taxa de rede subsidiada.
- **Ações:** Botão primário full-width **"Já Enviei o Depósito"** e link para suporte 24h SideShift.ai.

---

### 4. Status do Swap & Rastreador em Tempo Real (`Status do Swap & Rastreador em Tempo Real`)
- **Cabeçalho:** Identificador `Status da Troca #8c9ba87d` com badge animado `Em Andamento (Etapa 3 de 4)`.
- **Rastreador de Etapas Vertical (Stepper):**
  1. **Depósito Detectado:** Concluído com checkmark dourado `#C2A878`, 1/1 confirmações de bloco na Arbitrum One, horário e link para TxID (`0x9b56e9...88a`).
  2. **Conversão Realizada:** Concluído via pool SideShift à taxa garantida de `1 ETH = 0.033 BTC`.
  3. **Enviando para a Carteira:** Ativo com anel/spinner dourado elegante, transmitindo `0.0165 BTC` para a rede Bitcoin com contador de confirmações (0/1).
  4. **Troca Concluída:** Etapa final aguardando liquidação em bloco.
- **Card de Hashes e Recibo:** Links diretos para exploradores de blocos (Arbiscan, Blockchain.com/Mempool).
- **Suporte Integrado:** Botão direto para o chat oficial da SideShift com o ID da ordem pré-injetado (`openSupport=true`).
- **Ações Inferiores:** Botão "Nova Troca" e "Compartilhar Comprovante".

---

### 5. Histórico de Transações & Atividade Recente (`Histórico de Transações & Atividade Recente`)
- **Cabeçalho:** Título "Atividade & Transações" com botão para "Exportar CSV".
- **Abas Segmentadas (Pills Phantom):**
  - `Minhas Trocas (4)` (Ativa com fundo champagne suave e borda dourada `#C2A878`).
  - `Feed Global da Rede` (Transações públicas em tempo real da SideShift.ai).
- **Métricas Consolidadas:** Volume Total (`R$ 26.500`), Trocas Concluídas (`4`), Economia em Taxas (`R$ 95,00`).
- **Lista de Ordens com Cantos Arredondados (20px):**
  - **Ordem 1 (Liquidada):** `0.5 ETH (Arbitrum) → 0.0165 BTC`, badge verde menta suave com check e tempo de execução (`44s`).
  - **Ordem 2 (Transmitindo 3/4):** `150 USDT (Polygon) → 0.85 SOL (Solana)`, borda champagne com barra de progresso (75%) e botão "Ver Rastreador →".
  - **Ordem 3 (Liquidada):** `1.2 BCH → 0.0098 BTC`, timestamp "Ontem" e ID com cópia rápida.
  - **Ordem 4 (Estornada):** `0.01 BNB → 5.86 USDT`, badge âmbar de divergência e box informativo detalhando a devolução automática.

---

### 6. Preferências & Configurações PWA (`Preferências & Configurações PWA`)
- **Card Hero de Instalação PWA:**
  - Título: "Instalar ShiftPWA no Celular".
  - Subtítulo: "Acesso instantâneo da tela de início, swaps diretos e comprovantes offline".
  - Botão pill de destaque: "Adicionar à Tela de Início (PWA)".
- **Status de Conformidade & Rede:**
  - "Jurisdição Aprovada • IP Permitido" (Verificado via `/v2/permissions`).
  - "Latência da API: 22ms • Protocolo SideShift V2 Conectado".
- **Carteiras de Reembolso Automático:**
  - Endereços padrão de estorno pré-configurados para **EVM** (`0x3fC9...7FAD`), **Bitcoin** (`bc1qar...F472`) e **Solana** (`7XwK9...9mQ2`) com botões de edição rápida.
- **Preferências de Execução:**
  - Switcher entre *Taxa Fixa Garantida* (Recomendada) e *Taxa Variável*.
  - Seletor de tolerância a slippage (`Auto 0.5%`).
- **Atribuição & Suporte:**
  - "Motor de Liquidez SideShift.ai V2 sem custódia (Direct-to-Wallet, Zero KYC)".
  - Botão "Falar com Suporte 24h" e links para termos e política de privacidade.
