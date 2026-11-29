import { useEffect } from 'react';
import { Download, MoreVertical, PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';

interface InstallPwaModalProps {
  isOpen: boolean;
  onClose: () => void;
  isIos: boolean;
}

export function InstallPwaModal({ isOpen, onClose, isIos }: InstallPwaModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-safe-top fixed inset-0 z-50 flex items-end justify-center bg-black/75 px-3 backdrop-blur-sm sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Como instalar o Guia CCXP26 como aplicativo"
    >
      <div
        className="surface-card w-full max-w-md rounded-3xl border p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/icons/icon-192.png"
              alt="Ícone Guia CCXP26"
              className="h-12 w-12 rounded-2xl ring-1 ring-white/15"
            />
            <div>
              <h2 className="font-display text-lg font-bold">Instalar Guia CCXP26</h2>
              <p className="text-xs text-muted">Abre em tela cheia e funciona 100% offline</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="surface-subtle rounded-full border p-1.5 text-muted"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            Ideal para usar dentro do São Paulo Expo: programação, mapa do Artists’ Valley e seu roteiro funcionam sem internet!
          </span>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          {isIos ? (
            <div className="surface-subtle space-y-3 rounded-2xl border p-4">
              <div className="text-xs font-extrabold tracking-wider text-sky-400 uppercase">
                No iPhone / iPad (Safari)
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-400/20 text-xs font-extrabold text-sky-400">
                  1
                </span>
                <p className="text-xs leading-relaxed">
                  Toque no botão <strong className="inline-flex items-center gap-1 text-sky-400"><Share className="h-3.5 w-3.5" /> Compartilhar</strong> na barra inferior do Safari.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-400/20 text-xs font-extrabold text-sky-400">
                  2
                </span>
                <p className="text-xs leading-relaxed">
                  Role para baixo e toque em <strong className="inline-flex items-center gap-1"><PlusSquare className="h-3.5 w-3.5 text-[#EC3986]" /> Adicionar à Tela de Início</strong>.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-400/20 text-xs font-extrabold text-sky-400">
                  3
                </span>
                <p className="text-xs leading-relaxed">
                  Confirme tocando em <strong>Adicionar</strong>. Pronto! O ícone do CCXP26 aparece junto aos seus apps.
                </p>
              </div>
            </div>
          ) : (
            <div className="surface-subtle space-y-3 rounded-2xl border p-4">
              <div className="text-xs font-extrabold tracking-wider text-[#EC3986] uppercase">
                No Android (Google Chrome) ou Computador
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EC3986]/20 text-xs font-extrabold text-[#EC3986]">
                  1
                </span>
                <p className="text-xs leading-relaxed">
                  Toque no menu <strong className="inline-flex items-center gap-0.5"><MoreVertical className="h-3.5 w-3.5" /> (três pontinhos)</strong> no canto superior direito do Chrome.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EC3986]/20 text-xs font-extrabold text-[#EC3986]">
                  2
                </span>
                <p className="text-xs leading-relaxed">
                  Selecione <strong className="inline-flex items-center gap-1 text-[#EC3986]"><Download className="h-3.5 w-3.5" /> Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EC3986]/20 text-xs font-extrabold text-[#EC3986]">
                  3
                </span>
                <p className="text-xs leading-relaxed">
                  No iPhone (Safari): toque em <strong className="inline-flex items-center gap-1"><Smartphone className="h-3.5 w-3.5" /> Compartilhar → Adicionar à Tela de Início</strong>.
                </p>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-2xl bg-gradient-to-r from-[#EC3986] to-[#FF6B00] py-3 text-sm font-extrabold text-white shadow-lg"
        >
          Entendi!
        </button>
      </div>
    </div>
  );
}
