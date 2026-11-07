'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, FileText, Check } from 'lucide-react';

export type LegalModalType = 'terms' | 'privacy' | null;

interface LegalModalProps {
  type: LegalModalType;
  onClose: () => void;
}

export function LegalModal({ type, onClose }: LegalModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!type) return;

    // Trava rigorosa da rolagem da página de fundo em navegadores desktop e mobile
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [type, onClose]);

  if (!mounted || !type) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-md animate-fade-in overscroll-none touch-none"
      onClick={onClose}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
        }
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white rounded-3xl border border-phantom-border/60 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] sm:max-h-[82vh] animate-slide-up overscroll-contain"
      >
        {/* Header fixo no topo */}
        <div className="px-6 py-4.5 border-b border-phantom-border/80 flex items-center justify-between bg-white/95 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-phantom-black text-phantom-gold flex items-center justify-center shadow-sm shrink-0">
              {type === 'terms' ? (
                <FileText className="w-4 h-4" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-phantom-black leading-tight">
                {type === 'terms' ? 'Termos de Uso' : 'Política de Privacidade'}
              </h3>
              <p className="text-[11px] sm:text-xs text-phantom-muted">
                Phantom Shift • Protocolo Descentralizado
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-phantom-inset hover:bg-phantom-hover flex items-center justify-center text-phantom-charcoal transition-colors active:scale-90"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body com rolagem suave e tipografia confortável para Desktop & Mobile */}
        <div className="px-6 sm:px-8 py-6 overflow-y-auto overscroll-contain space-y-5 text-xs sm:text-sm leading-relaxed text-phantom-charcoal">
          {type === 'terms' ? (
            <>
              <section className="space-y-1.5 pb-4 border-b border-phantom-border/40">
                <h4 className="font-extrabold text-sm sm:text-base text-phantom-black">
                  1. Natureza Não-Custodial do Serviço
                </h4>
                <p>
                  A <strong>Phantom Shift</strong> opera exclusivamente como uma interface
                  descentralizada e automatizada de roteamento de câmbio de criptoativos. Não
                  custodiamos, retemos ou temos acesso às suas chaves privadas, carteiras ou
                  criptomoedas em nenhum momento da transação. Todas as operações são liquidadas
                  diretamente de carteira para carteira (<em>direct-to-wallet</em>).
                </p>
              </section>

              <section className="space-y-1.5 pb-4 border-b border-phantom-border/40">
                <h4 className="font-extrabold text-sm sm:text-base text-phantom-black">
                  2. Irreversibilidade das Transações Blockchain
                </h4>
                <p>
                  As transações executadas em redes blockchain são definitivas e irreversíveis por
                  natureza de consenso. Uma vez que uma transação de depósito é confirmada em bloco,
                  não é possível cancelar, reverter ou alterar os parâmetros da troca.
                </p>
              </section>

              <section className="space-y-1.5 pb-4 border-b border-phantom-border/40">
                <h4 className="font-extrabold text-sm sm:text-base text-phantom-black">
                  3. Responsabilidade pelos Endereços e Redes
                </h4>
                <p>
                  É de exclusiva responsabilidade do usuário certificar-se de que o endereço de
                  destino fornecido pertence à rede blockchain exata selecionada para a conversão. O
                  envio para endereços incorretos, redes incompatíveis ou a omissão de campos
                  obrigatórios (como Memo ou Destination Tag em redes como XRP, TON, Stellar ou EOS)
                  pode resultar na perda permanente e irrecuperável dos ativos.
                </p>
              </section>

              <section className="space-y-1.5 pb-4 border-b border-phantom-border/40">
                <h4 className="font-extrabold text-sm sm:text-base text-phantom-black">
                  4. Modalidades de Execução: Taxa Fixa vs. Variável
                </h4>
                <p>
                  <strong>Taxa Fixa:</strong> Garante o valor exato a receber por 15 minutos,
                  exigindo o depósito da quantidade exata estipulada dentro do prazo da cotação.
                </p>
                <p>
                  <strong>Taxa Variável:</strong> O swap é liquidado pelo melhor preço de mercado no
                  instante exato da confirmação do bloco na rede, permitindo flexibilidade de valores
                  entre o mínimo e o máximo estipulados.
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-extrabold text-sm sm:text-base text-phantom-black">
                  5. Riscos de Mercado e Redes
                </h4>
                <p>
                  O mercado de criptoativos é sujeito a alta volatilidade e flutuações repentinas. A
                  Phantom Shift não se responsabiliza por atrasos causados por congestionamentos em
                  redes públicas de blockchain ou forks de protocolos.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-1.5 pb-4 border-b border-phantom-border/40">
                <h4 className="font-extrabold text-sm sm:text-base text-phantom-black">
                  1. Compromisso com a Privacidade e Anonimato
                </h4>
                <p>
                  A <strong>Phantom Shift</strong> foi desenhada sob os princípios fundamentais da
                  Web3: liberdade financeira e privacidade irrestrita. Não exigimos criação de
                  contas, senhas, e-mails, números de telefone ou verificações KYC (Know Your
                  Customer) para a realização de trocas de criptomoedas.
                </p>
              </section>

              <section className="space-y-1.5 pb-4 border-b border-phantom-border/40">
                <h4 className="font-extrabold text-sm sm:text-base text-phantom-black">
                  2. Armazenamento Local no Dispositivo (Sem Banco de Dados Central)
                </h4>
                <p>
                  Para preservar integralmente o seu sigilo, nosso sistema não mantém banco de dados
                  central com suas informações ou histórico de trocas. O registro visível na aba
                  "Minhas Trocas" e as configurações ficam armazenados exclusivamente na memória
                  local (<em>LocalStorage</em>) do seu próprio navegador. Você pode apagá-los a
                  qualquer instante com um clique na aba de Ajustes.
                </p>
              </section>

              <section className="space-y-1.5 pb-4 border-b border-phantom-border/40">
                <h4 className="font-extrabold text-sm sm:text-base text-phantom-black">
                  3. Transparência na Blockchain
                </h4>
                <p>
                  Todas as transferências realizadas ocorrem em redes públicas de blockchain. Os
                  registros de hashes, blocos e valores são públicos e descentralizados por
                  definição dos protocolos de consenso (Bitcoin, Ethereum, Solana, etc.).
                </p>
              </section>

              <section className="space-y-1.5">
                <h4 className="font-extrabold text-sm sm:text-base text-phantom-black">
                  4. Ausência de Rastreamento Invasivo
                </h4>
                <p>
                  Não utilizamos ferramentas de rastreamento invasivo, cookies de terceiros ou venda
                  de dados. Nosso modelo de sustentabilidade é baseado unicamente nas taxas de
                  roteamento de liquidez descentralizada.
                </p>
              </section>
            </>
          )}
        </div>

        {/* Footer fixo com botão de fechar */}
        <div className="px-6 py-4 border-t border-phantom-border/80 bg-phantom-bg/60 backdrop-blur-md flex items-center justify-between shrink-0">
          <span className="text-[11px] text-phantom-muted hidden sm:inline-block">
            Phantom Shift • Câmbio Descentralizado
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto ios-glass-button-primary text-white font-extrabold text-xs sm:text-sm px-6 py-2.5 rounded-full flex items-center justify-center gap-1.5 active:scale-95"
          >
            <Check className="w-4 h-4 text-phantom-gold" />
            <span>Entendido & Concordo</span>
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
