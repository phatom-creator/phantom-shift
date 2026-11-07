# ShiftPWA - SaaS de Câmbio Cripto Descentralizado (PWA)

Aplicativo PWA de troca de criptomoedas (*Crypto Swaps*) sem custódia (*non-custodial*), ultra-rápido, desenvolvido em **.NET 8 (Blazor WebAssembly)** com design moderno e minimalista inspirado na **Phantom Wallet**.

O sistema consome a infraestrutura da **SideShift.ai**, suporta mais de 200 criptoativos e está configurado com **comissão de afiliado de 2.0%** em cada cotação e troca realizada.

---

## 🎨 Design System: Phantom Clean Luxury

O visual foi benchmarked a partir das 6 telas desenvolvidas e geradas no **Google Stitch** (`projects/9794125392917379853`):

- `--color-1: #FAF7F2;` — Fundo primário marfim/creme suave
- `--color-2: #E9E1D3;` — Linhas, divisores e bordas sutis em areia
- `--color-3: #C2A878;` — Acentos nobres em ouro champanhe
- `--color-4: #2A2A2A;` — Tipografia carvão e ícones secundários
- `--color-5: #0F0F0F;` — Preto profundo para títulos e botões de alta conversão

---

## 🚀 Telas & Funcionalidades Implementadas

1. **Trocar / Swap (`/`)**
   - Alternância instantânea entre **Taxa Fixa** (garantida por 15 minutos) e **Taxa Variável** (melhor preço de mercado).
   - Seletor com logos oficiais de alta resolução da SideShift (`/api/v2/coins/icon/{coin}-{network}`).
   - Cálculo e cotação em tempo real com validação de limites mínimos e máximos da API.
   - Campo para colar endereço de destino e campo de segurança opcional para **Endereço de Reembolso**.
   - Indicação transparente da taxa de serviço de 2%.

2. **Modal de Seleção de Tokens**
   - Estilo *bottom-sheet* deslizante com desfoque de fundo (*backdrop blur*).
   - Busca em tempo real por ticker (BTC, ETH, SOL...) ou nome completo.
   - Filtros rápidos por rede (Nativas, Solana, Ethereum, Arbitrum, Polygon, BSC, Tron).
   - Alerta visual para moedas que exigem Memo/Tag (XRP, TON, EOS).

3. **Ordem Ativa & Depósito (`/deposit/{id}`)**
   - Geração dinâmica de QR Code nítido do endereço de depósito.
   - Barra e contador regressivo de 15 minutos para ordens de taxa fixa.
   - Cópia do endereço e memo com 1 clique e feedback *toast*.
   - Alerta enfático sobre a rede blockchain correta de envio.

4. **Rastreador ao Vivo (`/tracker/{id}`)**
   - Stepper vertical de 4 estágios (*Aguardando Depósito* ➔ *Detectado na Mempool* ➔ *Processando Troca* ➔ *Enviado para a Carteira*).
   - Polling automático em tempo real a cada 5 segundos.
   - Links diretos para os principais exploradores de blocos (Etherscan, Solscan, Arbiscan, Mempool).
   - Acesso ao suporte 24/7 oficial integrado com o ID da ordem.

5. **Mercado de Moedas (`/coins`)**
   - Catálogo com mais de 200 moedas e todas as suas redes suportadas.
   - Ação direta para iniciar troca com o ativo selecionado.

6. **Atividade & Histórico (`/history`)**
   - Aba **Minhas Trocas**: Histórico persistido localmente via `LocalStorage` no dispositivo do usuário.
   - Aba **Feed Global**: Swaps recentes acontecendo ao vivo na rede SideShift mundial.

7. **Ajustes & PWA (`/settings`)**
   - Botão para instalação do aplicativo PWA nativo no smartphone ou computador.
   - Gestor para salvar carteiras de reembolso padrão (EVM, Solana, Bitcoin).
   - Status da conexão com a API e verificação de jurisdição.

---

## 🛠️ Como Executar Localmente

### Pré-requisitos
- [.NET SDK 8.0+](https://dotnet.microsoft.com/download/dotnet/8.0) instalado.

### Executar em Desenvolvimento
```bash
# Na raiz do repositório:
dotnet run --project src/SideShiftPWA.Client/SideShiftPWA.Client.csproj
```
O Blazor WebAssembly iniciará no seu navegador (geralmente em `http://localhost:5000` ou porta informada no terminal).

---

## 🌐 Publicação na Vercel

O aplicativo compila para **HTML, WebAssembly (.wasm), CSS e JavaScript 100% estáticos**, tornando o deploy na Vercel imediato e gratuito:

### Método 1: Via Vercel CLI
```bash
# 1. Gerar os arquivos de produção
dotnet publish src/SideShiftPWA.Client/SideShiftPWA.Client.csproj -c Release -o publish/client

# 2. Fazer o deploy
npx vercel --prod
```

### Método 2: Via Git na Vercel
1. Conecte o repositório no dashboard da [Vercel](https://vercel.com).
2. O arquivo `vercel.json` na raiz já está configurado com os rewrites de SPA e headers de WebAssembly:
   - **Output Directory**: `publish/client/wwwroot` (ou aponte para a pasta compilada).
3. Pronto! O PWA estará disponível globalmente na CDN com cache otimizado.

---

## 💼 Regra de Comissão (2%)

Todas as chamadas para a API de cotação e de criação de ordens enviam:
```json
{
  "affiliateId": "YQMi62XMb",
  "commissionRate": "0.02"
}
```
A SideShift credita automaticamente 2% do volume de cada troca na conta de afiliado correspondente.

