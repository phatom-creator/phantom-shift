# SideShift.ai API & SaaS PWA - Especificação Técnica e Documentação Completa

> **Versão da API:** SideShift.ai V2  
> **Arquitetura da Aplicação:** Next.js 15+ (App Router) + TypeScript + Tailwind CSS + PWA (Progressive Web App)  
> **Hospedagem Alvo:** Vercel (Edge / Serverless Functions)  
> **Mecanismo de Design:** Google Stitch MCP  

---

## 1. Visão Geral da Arquitetura do SaaS PWA

Este projeto consiste em um SaaS Web3 moderno e responsivo em formato de **PWA (Progressive Web App)**, permitindo swaps de criptomoedas diretos para carteira (non-custodial, direct-to-wallet) utilizando a infraestrutura da **SideShift.ai**.

### 1.1 Princípios Arquiteturais e Segurança
1. **Modelo de Integração via Conta Única:**
   - Uma única conta SideShift.ai representa a plataforma/SaaS inteiro (`affiliateId`).
   - Os usuários finais **não** precisam de conta na SideShift: cada swap é isolado e identificado exclusivamente pelo seu `shiftId`.
   - O SaaS lucra via comissão de afiliados configurável (padrão de 0.5%, ajustável de 0% a 2% via `commissionRate`), paga em token nativo **XAI** com saques automáticos configuráveis.

2. **Segurança Crítica de Credenciais (Server-Side Isolation):**
   - **Ed25519 Private Key:** Nunca deve vazar para o cliente ou ser commitada no repositório. Fica armazenada exclusivamente nas variáveis de ambiente seguras da Vercel (`SIDESHIFT_SECRET_KEY`).
   - As requisições à SideShift.ai são assinadas criptograficamente exclusivamente no backend (Next.js Route Handlers / Server Actions).
   - O frontend consome endpoints internos protegidos (`/api/swap/*`).

3. **Conformidade de Jurisdição e IP do Usuário (`x-user-ip`):**
   - A SideShift.ai proíbe terminantemente proxy mascarado de IPs.
   - O backend na Vercel extrai o IP real do usuário através do header `x-forwarded-for` e o repassa obrigatoriamente no header `x-user-ip` em todas as chamadas à API da SideShift.
   - Verificação prévia de permissão de jurisdição via `/v2/permissions`.

4. **Persistência de Dados e UX:**
   - Endereços de depósito (`depositAddress`) expiram em 40 a 60 dias na SideShift. O SaaS deve persistir localmente (IndexedDB / LocalStorage) e/ou no banco de dados todas as ordens geradas.
   - Tratamento de Memos/Tags (XRP, XLM, ATOM, etc.) obrigatório na UI para evitar perda de fundos.
   - Polling inteligente com backoff exponencial no frontend para acompanhar o status do swap.

---

## 2. Autenticação Criptográfica com Requisições Assinadas (Ed25519)

A API V2 da SideShift autentica requisições através de um par de chaves **Ed25519** gerado offline. A SideShift armazena apenas a chave pública (`pubKey`).

### 2.1 Especificação das Chaves
- **Chave Privada (Secret Key):** 32 bytes (64 caracteres hexadecimais).
- **Chave Pública (Public Key):** 32 bytes (64 caracteres hexadecimais).
- **Assinatura (Signature):** 64 bytes (128 caracteres hexadecimais).

### 2.2 Estrutura da Mensagem de Assinatura
A assinatura é calculada sobre a concatenação simples (sem delimitadores ou hash prévio) de:
```text
timestamp + METHOD + path + body
```
- `timestamp`: Unix time atual em milissegundos como string (ex: `Date.now().toString()`). Deve estar dentro de uma janela de 60 segundos do relógio do servidor SideShift.
- `METHOD`: Método HTTP em caixa alta (`GET`, `POST`, `DELETE`).
- `path`: Caminho completo a partir do host, incluindo `/api` e query params (ex: `/api/v2/quotes` ou `/api/v2/pair/btc/eth?affiliateId=XYZ`).
- `body`: A string JSON exata enviada no corpo da requisição (ou string vazia `""` para requisições `GET`).

### 2.3 Headers Obrigatórios em Requisições Autenticadas
| Header | Tipo | Descrição |
|---|---|---|
| `x-sideshift-key` | String Hex (64 chars) | Chave pública Ed25519 registrada. |
| `x-sideshift-timestamp` | String Numérica | Timestamp Unix em milissegundos. |
| `x-sideshift-signature` | String Hex (128 chars) | Assinatura Ed25519 gerada com a chave secreta. |
| `x-user-ip` | String IP | Endereço IP do usuário final que originou a transação. |
| `Content-Type` | `application/json` | Obrigatório para requisições com corpo. |

### 2.4 Implementação de Referência (TypeScript / Node.js)
```typescript
import { ed25519 } from '@noble/curves/ed25519';
import { bytesToHex, hexToBytes } from '@noble/curves/utils';

export interface SignParams {
  method: 'GET' | 'POST' | 'DELETE';
  path: string;
  body?: string;
  secretKeyHex: string;
  publicKeyHex: string;
}

export function signSideShiftRequest({
  method,
  path,
  body = '',
  secretKeyHex,
  publicKeyHex
}: SignParams) {
  const timestamp = Date.now().toString();
  const message = new TextEncoder().encode(timestamp + method.toUpperCase() + path + body);
  const signatureBytes = ed25519.sign(message, hexToBytes(secretKeyHex));
  const signature = bytesToHex(signatureBytes);

  return {
    'x-sideshift-key': publicKeyHex,
    'x-sideshift-timestamp': timestamp,
    'x-sideshift-signature': signature
  };
}
```

---

## 3. Mecânica de Swaps: Taxa Fixa vs. Taxa Variável

| Característica | Fixed Rate (Taxa Fixa) | Variable Rate (Taxa Variável) |
|---|---|---|
| **Duração da Validade** | 15 minutos (lock de cotação) | 7 dias |
| **Passos de Criação** | 2 etapas: (1) `/v2/quotes` -> (2) `/v2/shifts/fixed` | 1 etapa direta: `/v2/shifts/variable` |
| **Garantia de Preço** | Taxa e valor recebido garantidos pelo período do quote. | Taxa calculada no momento da confirmação do depósito. |
| **Requisito de Depósito** | Exatamente o `depositAmount` informado. Depósitos divergentes geram estorno (`refund`). | Qualquer valor dentro de `depositMin` e `depositMax`. |
| **Múltiplos Depósitos** | Apenas o 1º depósito válido é liquidado; os demais são estornados. | Cada depósito é processado e liquidado individualmente à taxa do momento. |
| **Redes Suportadas** | Redes padrão (verificar `depositVariableOnly` e `settleVariableOnly`). | Todas as redes suportadas. |
| **Recomendação de Uso** | Swaps onde o usuário precisa de valor exato a receber ou integrações checkout. | Swaps flexíveis onde o usuário envia da sua própria carteira sem controle exato de taxa de rede. |

---

## 4. Ciclo de Vida do Depósito e Estados do Shift

### 4.1 Máquina de Estados
```text
[waiting] --> [pending] --> [processing] --> [settling] --> [settled] (Concluído com Sucesso)
    |              |
    |              +------> [review] -------> [refund] / [settled]
    |
    +----------> [expired]
    |
    +----------> [refund] --> [refunding] --> [refunded] (Estorno Concluído)
    |
    +----------> [multiple] (Múltiplos depósitos detectados)
```

### 4.2 Tabela de Status
- `waiting`: Aguardando o envio do depósito pelo usuário.
- `pending`: Depósito detectado no mempool/blockchain; aguardando confirmações de bloco (1 bloco para a maioria; 2 para LTC, DASH, DOGE).
- `processing`: Depósito confirmado em bloco; SideShift realizando a conversão interna.
- `review`: Retido para análise operacional humana (valores fora dos limites, oscilação extrema de taxa, etc.).
- `settling`: Transação de liquidação criada e enviada para a carteira de destino (`settleAddress`). Aguardando 1 confirmação.
- `settled`: Swap finalizado com sucesso! `settleHash` disponível.
- `refund`: Ordem marcada para estorno. Requer `refundAddress`. Se já fornecido na criação, avança automaticamente.
- `refunding`: Transação de estorno enviada para a blockchain.
- `refunded`: Estorno concluído.
- `expired`: Shift expirou sem detecção de depósito dentro do prazo.
- `multiple`: Múltiplos depósitos detectados para o mesmo endereço.

### 4.3 Motivos de Estorno (`issue`)
- `amount over max`: Valor acima do limite permitido.
- `amount under min`: Valor abaixo do depósito mínimo.
- `incorrect amount`: Valor enviado diferente da cotação fixa.
- `order expired`: Depósito detectado após expiração da ordem.
- `refund required`: Aguardando definição do endereço de estorno.
- `rate drift`: Variação excessiva de cotação de mercado entre a criação e a confirmação.

---

## 5. Especificação Completa dos Endpoints da API V2

**Base URL:** `https://sideshift.ai/api/v2`

### 5.1 Moedas Suportadas (`GET /v2/coins`)
Retorna todas as 200+ moedas e 42+ blockchains disponíveis.
- **Campos Chave:**
  - `coin`: Símbolo (ex: `BTC`, `ETH`, `USDT`).
  - `name`: Nome legível.
  - `networks`: Lista de redes suportadas (ex: `["ethereum", "arbitrum", "optimism", "bsc", "polygon"]`).
  - `depositVariableOnly` / `settleVariableOnly`: Redes restritas apenas a swaps variáveis.
  - `networksWithMemo`: Redes que exigem Memo/Tag/Destination Tag.
  - `depositOffline` / `settleOffline`: Indicadores de redes em manutenção.
  - `tokenDetails`: Mapa por rede com `contractAddress` e `decimals`.

### 5.2 Ícone da Moeda (`GET /v2/coins/icon/{coin-network}`)
Retorna imagem SVG ou PNG da moeda na rede solicitada (ex: `btc-bitcoin`, `eth-arbitrum`, `usdt-bsc`).

### 5.3 Permissões do Usuário (`GET /v2/permissions`)
- **Headers:** `x-user-ip: <IP_DO_USUARIO>`
- **Resposta:** `{ "createShift": boolean }`
- **Uso:** Chamar antes de exibir o formulário de swap para bloquear acessos de jurisdições proibidas.

### 5.4 Detalhes do Par (`GET /v2/pair/{from}/{to}`)
- **Parâmetros:**
  - `from`, `to`: Identificadores no formato `coin-network` (ex: `usdt-ethereum`, `btc-bitcoin`).
  - Query params: `affiliateId` (obrigatório), `amount` (opcional), `commissionRate` (opcional).
- **Resposta:**
  ```json
  {
    "min": "0.001",
    "max": "2.5",
    "rate": "18.4521",
    "depositCoin": "ETH",
    "settleCoin": "SOL",
    "depositNetwork": "ethereum",
    "settleNetwork": "solana"
  }
  ```

### 5.5 Cotação de Taxa Fixa (`POST /v2/quotes`)
- **Headers:** Assinatura Ed25519 + `x-user-ip`.
- **Payload:**
  ```json
  {
    "depositCoin": "ETH",
    "depositNetwork": "arbitrum",
    "settleCoin": "BTC",
    "settleNetwork": "bitcoin",
    "depositAmount": "0.5",
    "settleAmount": null,
    "affiliateId": "SEU_AFFILIATE_ID"
  }
  ```
- **Validade:** 15 minutos (`expiresAt`). Retorna `id` (Quote ID) e taxa calculada com comissão embutida.

### 5.6 Criação de Shift Fixo (`POST /v2/shifts/fixed`)
- **Payload:**
  ```json
  {
    "quoteId": "QUOTE_ID",
    "settleAddress": "0xCarteiraDestino...",
    "refundAddress": "0xCarteiraEstorno...",
    "affiliateId": "SEU_AFFILIATE_ID",
    "settleMemo": null,
    "externalId": "id-interno-app-123"
  }
  ```
- **Retorno:** Objeto Shift com `depositAddress`, `depositMemo`, `expiresAt`, `depositAmount`, `rate`.

### 5.7 Criação de Shift Variável (`POST /v2/shifts/variable`)
- **Payload:**
  ```json
  {
    "depositCoin": "BTC",
    "depositNetwork": "bitcoin",
    "settleCoin": "ETH",
    "settleNetwork": "ethereum",
    "settleAddress": "0xCarteiraDestino...",
    "refundAddress": "bc1qEstorno...",
    "affiliateId": "SEU_AFFILIATE_ID",
    "settleMemo": null,
    "externalId": "id-interno-app-123"
  }
  ```
- **Retorno:** Objeto Shift com `depositAddress`, `depositMin`, `depositMax`, `expiresAt` (7 dias), `networkFeeUsd`.

### 5.8 Consulta de Status do Shift (`GET /v2/shifts/{shiftId}`)
- Retorna o status em tempo real, hashes (`depositHash`, `settleHash`), valores finais e eventuais `issue`.

### 5.9 Cancelamento de Ordem (`POST /v2/cancel-order`)
- Cancela ordens com mais de 5 minutos que não receberam depósito.
- Payload: `{ "orderId": "shiftId" }`

### 5.10 Adicionar Endereço de Estorno (`POST /v2/shifts/{shiftId}/set-refund-address`)
- Permite que o usuário insira o endereço de estorno caso o shift tenha entrado em status `refund` sem um endereço prévio.

---

## 6. Blueprint de Telas (Design System: Phantom Clean Luxury)

O aplicativo adota a estética minimalista, elegante e de alto padrão inspirada na **Phantom Wallet**, utilizando uma paleta clean estrita:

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

```mermaid
flowchart TD
    A[Tela 1: Troca Instantânea - Swap Principal] -->|Selecionar Ativo| B[Tela 2: Modal Seleção de Ativos & Redes]
    A -->|Iniciar Troca| C[Tela 3: Ordem Ativa & QR Code de Depósito]
    C -->|Acompanhamento| D[Tela 4: Status do Swap & Rastreador em Tempo Real]
    A -->|Navegação| E[Tela 5: Histórico de Transações & Atividade]
    A -->|Ajustes| F[Tela 6: Preferências, Segurança & Instalação PWA]
```

### Detalhamento das Telas Oficiais no Google Stitch:

#### Tela 1: Troca Instantânea (Home / Swap Principal)
- **ID da Tela no Stitch:** `45bd748c9bcb477bb6e172d1db0c33db`
- **Componentes:**
  - Barra superior clean com logo ShiftPWA, pílula de instalação PWA e seletor de rede.
  - Switcher segmentado estilo Phantom: `Taxa Garantida (15 min)` vs. `Melhor Rota (Variável)`.
  - Cartões duplos conectados brancos `#FFFFFF` com bordas sutis `#E9E1D3`:
    - "Você Paga": input grande de valor, seletor de token (ETH/Arbitrum) com saldo e botão `MÁX`.
    - Botão central flutuante de inversão circular.
    - "Você Recebe": valor estimado calculado (BTC/Mainnet).
  - Telemetria: Cotação garantida, taxa de rede estimada subsidiada e tempo médio (~45s).
  - Campo de carteira de destino BTC com botões de colar e scanner QR.
  - Botão Primário pill full-width em dourado champanhe `#C2A878` ou preto `#0F0F0F`: "Revisar Troca".

#### Tela 2: Seleção de Ativo & Redes (Bottom-Sheet Modal)
- **ID da Tela no Stitch:** `631546b38e0749558959c69ee928183f`
- **Componentes:**
  - Modal com alça de arraste, cabeçalho "Selecionar Ativo" e botão fechar.
  - Barra de pesquisa com suporte a nome, ticker e contrato inteligente (0x...).
  - Pílulas de filtro rápido: `Todos`, `Populares`, `Solana`, `Ethereum`, `Bitcoin`, `Moedas Estáveis`.
  - Lista de ativos com saldo disponível, logo oficial, badge da rede e checkmark dourado de ativo selecionado.

#### Tela 3: Ordem Ativa & QR Code de Depósito (Aguardando Depósito)
- **ID da Tela no Stitch:** `7d1c04167b4b4476ba65538d71aec5ad`
- **Componentes:**
  - Cabeçalho com identificador `Ordem #8c9ba87d` e status animado com ponto pulsante `Aguardando Depósito`.
  - Cronômetro em barra de progresso dourada: `14:28 restantes` (taxa fixa garantida).
  - Card central branco com valor exato a depositar, QR Code de alta legibilidade e endereço com cópia em 1 clique.
  - Alerta discreto em âmbar sobre a rede correta (Arbitrum One).
  - Resumo de valores, carteira de destino e carteira de reembolso de segurança.
  - Botão primário: "Já Enviei o Depósito" e link direto para o suporte 24h SideShift.

#### Tela 4: Status do Swap & Rastreador em Tempo Real (Stepper)
- **ID da Tela no Stitch:** `9ce83c8c97294945b55b063e65a59cba`
- **Componentes:**
  - Rastreador vertical com 4 etapas:
    1. *Depósito Detectado* (Concluído com checkmark dourado e link para hash na Arbitrum).
    2. *Conversão Realizada* (Concluído com taxa travada no pool SideShift).
    3. *Enviando para a Carteira* (Ativo com spinner dourado elegante transmitindo para a rede Bitcoin).
    4. *Troca Concluída* (Entrega final confirmada).
  - Card de detalhes com TxID de saída, links de exploradores e botão "Nova Troca".
  - Suporte 24h integrado via chat com ID pré-preenchido (`openSupport=true`).

#### Tela 5: Histórico de Transações & Atividade Recente (Minhas Trocas)
- **ID da Tela no Stitch:** `ddc23d87e2ca4f40bb8f5b55b0cac886`
- **Componentes:**
  - Abas segmentadas: `Minhas Trocas (4)` vs. `Feed Global da Rede`.
  - Métricas de desempenho: Volume Total, Trocas Concluídas e Economia em Taxas.
  - Lista de cartões com status: *Liquidado* (verde/dourado), *Transmitindo 3/4* (com link para rastreador) e *Estornado* (com explicação do reembolso automático).

#### Tela 6: Preferências & Configurações PWA (Ajustes e Segurança)
- **ID da Tela no Stitch:** `279ae8bac66d413496cc62ad660008a2`
- **Componentes:**
  - Card hero para "Instalar ShiftPWA no Celular" (PWA nativo com cache offline).
  - Status de jurisdição aprovada via `/v2/permissions` e latência da API.
  - Gestão de carteiras de reembolso padrão (EVM, Bitcoin, Solana).
  - Preferências de execução (Taxa Fixa vs. Variável, Slippage 0.5%).
  - Atribuição ao protocolo SideShift.ai V2 sem custódia e botão de suporte 24h.

---

## 7. Variáveis de Ambiente Necessárias (Vercel)

```bash
# Credenciais SideShift.ai
SIDESHIFT_SECRET_KEY=sua_chave_privada_ed25519_hex_64_chars # NUNCA EXPONHA NO CLIENT
SIDESHIFT_PUB_KEY=sua_chave_publica_ed25519_hex_64_chars
AFFILIATE_ID=seu_account_id_sideshift

# Configuração da Aplicação
NEXT_PUBLIC_APP_URL=https://seu-saas.vercel.app
NEXT_PUBLIC_DEFAULT_COMMISSION_RATE=0.005 # 0.5% padrão
```

---

*Documento gerado como especificação técnica oficial para o desenvolvimento do SaaS PWA e design no Google Stitch.*

