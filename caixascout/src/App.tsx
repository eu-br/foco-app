import ScannerScreen from "./screens/ScannerScreen.tsx";
import { isDemoMode } from "./lib/supabase.ts";

export default function App() {
  return (
    <div className="min-h-screen bg-scan-bg text-scan-text">
      <header className="border-b border-scan-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-scan-green font-mono text-lg font-bold">▲ CaixaScout</span>
          <span className="text-scan-muted text-xs hidden sm:inline">
            scanner de oportunidades — imóveis Caixa
          </span>
        </div>
        {isDemoMode && (
          <span className="text-scan-yellow text-xs font-mono border border-scan-yellow/40 rounded px-2 py-0.5">
            MODO DEMO — dados de amostra
          </span>
        )}
      </header>

      <ScannerScreen />

      <footer className="border-t border-scan-border px-4 py-3 text-[11px] text-scan-muted leading-relaxed">
        Indicadores são <strong>estimativas</strong> e não substituem due diligence jurídica.
        Valores de mercado são aproximações. Confirme sempre as regras no edital de cada imóvel.
      </footer>
    </div>
  );
}
