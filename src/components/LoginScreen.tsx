import React, { useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { signInWithGoogle } from '../firebase';

interface LoginScreenProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ theme, onToggleTheme }) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('popup-closed-by-user') || message.includes('cancelled-popup-request')) {
        setErrorMsg('Login cancelado antes de concluir a autenticação.');
      } else if (message.includes('popup-blocked')) {
        setErrorMsg('O navegador bloqueou a janela de login. Permita pop-ups para continuar.');
      } else if (message.includes('unauthorized-domain')) {
        setErrorMsg(
          `Este domínio (${window.location.hostname}) precisa ser autorizado em Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setErrorMsg('Não foi possível entrar com a conta Google. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0B0D] text-neutral-900 dark:text-neutral-100 flex flex-col justify-between p-4 sm:p-6">
      <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center shrink-0 overflow-hidden border border-neutral-800/40">
            <img
              src="/assets/aistudio/5c0348220aba6fb4d3e93599f61339fa_c244cd04.jpg"
              alt="Menova"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[2.25]"
            />
          </div>
          <div>
            <div className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 leading-tight">
              Menova
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-tight">
              Agência de Marketing
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Mudar para fundo claro' : 'Mudar para fundo escuro'}
          className="w-9 h-9 sm:w-8 sm:h-8 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141417] flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex items-center justify-center py-8 sm:py-10">
        <div className="w-full max-w-md rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] p-5 sm:p-7 space-y-5 sm:space-y-6">
          <div className="space-y-2">
            <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
              Acesse o painel da sua agência
            </h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Entre com sua conta Google para gerenciar clientes, contratos recorrentes, planos de serviço e equipe com sincronização na nuvem.
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="w-full h-10 px-4 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-[13px] font-medium flex items-center justify-center gap-2.5 hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{loading ? 'Conectando...' : 'Entrar com Google'}</span>
          </button>
        </div>
      </div>

      <div className="text-center text-[11px] text-neutral-400 dark:text-neutral-500">
        Menova · Gestão de Lojas e Negócios
      </div>
    </div>
  );
};
