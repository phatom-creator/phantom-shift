'use client';

import { useEffect } from 'react';
import { X, ShieldCheck, FileText } from 'lucide-react';

export type LegalModalType = 'terms' | 'privacy' | null;

interface LegalModalProps {
  type: LegalModalType;
  onClose: () => void;
}

export function LegalModal({ type, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!type) return;

    // Trava a rolagem da página inferior tanto no body quanto no html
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

  if (!type) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-md animate-fade-in overscroll-none touch-none"
      onClick={onClose}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
        }
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white/95 backdrop-blur-2xl rounded-t-3xl sm:rounded-3xl border border-white/60 shadow-elevated overflow-hidden flex flex-col max-h-[88vh] sm:max-h-[85vh] animate-slide-up overscroll-contain"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-phantom-border/60 flex items-center justify-between bg-phantom-bg/60 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-phantom-black text-phantom-gold flex items-center justify-center shadow-sm">
              {type === 'terms' ? (
                <FileText className="w-4 h-4" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-base text-phantom-black">
                {type === 'terms' ? 'Termos de Uso' : 'Política de Privacidade'}
              </h3>
              <p className="text-[11px] text-phantom-muted">Phantom Shift • Protocolo Descentralizado</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-phantom-charcoal hover:bg-phantom-inset transition-colors active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="px-6 py-5 overflow-y-auto overscroll-contain space-y-4 text-xs leading-relaxed text-phantom-charcoal">
          {type === 'terms' ? (
            <>
              <section className="space-y-1">
                <h4 className="font-extrabold text-sm text-phantom-black">
                  1. Natureza Não-Custodial do Serviço
                </h4>
                <p>
                  A <strong>Phantom Shift</strong> opera exclusivamente como uma interface
                  descentralizada e automatizada de roteamento de câmbio de criptoativos. Não
                  custodiamos, retemos ou temos acesso às suas chaves privadas, carteiras ou
                  criptomoedas em nenhum momento da transação. Todas as operações são liquidadas
                  diretamente de carteira para carteira (*direct-to-wallet*).
                </p>
              </section>

              <section className="space-y-1">
                <h4 className="font-extrabold text-sm text-phantom-black">
                  2. Irreversibilidade das Transações Blockchain
                </h4>
                <p>
                  As transações executadas em redes blockchain são definitivas e irreversíveis. Uma
                  vez que uma transação é confirmada em bloco, não é possível cancelar, reverter ou
                  alterar os parâmetros da troca.
                </p>
              </section>

              <section className="space-y-1">
                <h4 className="font-extrabold text-sm text-phantom-black">
                  3. Responsabilidade pelos Endereços e Redes
                </h4>
                <p>
                  É de exclusiva responsabilidade do usuário certificar-se de que o endereço de
                  destino fornecido pertence à rede blockchain exata selecionada para a conversão. O
                  envio para endereços incorretos, redes incompatíveis ou a omissão de campos
                  obrigatórios (como Memo ou Destination Tag em XRP/TON/EOS) pode resultar na perda
                  permanente e irrecuperável dos ativos.
                </p>
              </section>

              <section className="space-y-1">
                <h4 className="font-extrabold text-sm text-phantom-black">
                  4. Modalidades de Execução: Taxa Fixa vs. Variável
                </h4>
                <p>
                  <strong>Taxa Fixa:</strong> Garante o valor exato a receber por 15 minutos, exigindo
                  o depósito do montante estipulado dentro do prazo da cotação.
                </p>
                <p>
                  <strong>Taxa Variável:</strong> O swap é liquidado pelo melhor preço de mercado no
                  instante exato da confirmação do bloco na rede, permitindo flexibilidade de valores.
                </p>
              </section>

              <section className="space-y-1">
                <h4 className="font-extrabold text-sm text-phantom-black">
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
              <section className="space-y-1">
                <h4 className="font-extrabold text-sm text-phantom-black">
                  1. Compromisso com a Privacidade e Anonimato
                </h4>
                <p>
                  A <strong>Phantom Shift</strong> foi desenhada sob os princípios fundamentais da
                  Web3: liberdade financeira e privacidade irrestrita. Não exigimos criação de
                  contas, senhas, e-mails, números de telefone ou verificações KYC (Know Your
                  Customer) para a realização de trocas de criptomoedas.
                </p>
              </section>

              <section className="space-y-1">
                <h4 className="font-extrabold text-sm text-phantom-black">
                  2. Armazenamento Local no Dispositivo (Sem Banco de Dados Central)
                </h4>
                <p>
                  Para preservar integralmente o seu sigilo, nosso sistema não mantém banco de dados
                  central com suas informações ou histórico de trocas. O registro visível na aba
                  "Minhas Trocas" e as carteiras salvas ficam armazenados exclusivamente na memória
                  local (*LocalStorage*) do seu próprio navegador. Você pode apagá-los a qualquer
                  instante com um clique.
                </p>
              </section>

              <section className="space-y-1">
                <h4 className="font-extrabold text-sm text-phantom-black">
                  3. Transparência na Blockchain
                </h4>
                <p>
                  Todas as transferências realizadas ocorrem em blockchains públicas. Os registros de
                  hashes, blocos e valores são públicos e descentralizados por definição dos
                  protocolos de consenso (Bitcoin, Ethereum, Solana, etc.).
                </p>
              </section>

              <section className="space-y-1">
                <h4 className="font-extrabold text-sm text-phantom-black">
                  4. Ausência de Rastreamento Invasivo
                </h4>
                <p>
                  Não utilizamos ferramentas de rastreamento invasivo ou venda de dados a
                  terceiros. Nosso modelo de sustentabilidade é baseado unicamente nas taxas de
                  roteamento de liquidez descentralizada.
                </p>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-phantom-border bg-phantom-bg/50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-phantom-black text-white font-extrabold text-xs px-5 py-2 rounded-full hover:bg-phantom-charcoal transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
