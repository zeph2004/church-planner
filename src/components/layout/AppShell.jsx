import { History } from 'lucide-react';
import SdaSymbol from './SdaSymbol.jsx';

export default function AppShell({
  children,
  year = '2027',
  savedNotice = false,
  onOpenRecovery,
}) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-surface-muted text-ink-primary print:hidden">
      {/* Mobile & Tablet (< lg): Solid ALPS Ming Top Header Bar */}
      <header className="sticky top-0 z-30 bg-alps-ming text-white lg:hidden">
        <div className="flex items-center gap-3.5 px-4 py-3.5 sm:px-6">
          <div className="flex shrink-0 items-center justify-center p-1">
            <SdaSymbol className="h-9 w-auto text-white" />
          </div>
          <div className="min-w-0 border-l border-white/25 pl-3.5">
            <p className="font-serif text-xs font-semibold leading-snug tracking-wide text-white sm:text-sm">
              KANISA LA WAADVENTISTA WA SABATO USHINDI
            </p>
            <p className="mt-0.5 text-[11px] text-white/85">
              Mpango Mkakati na Bajeti &middot; {year}
            </p>
          </div>
        </div>
      </header>

      {/* Desktop (lg+): The Creation Grid (7-Column System) */}
      <div className="lg:grid lg:min-h-screen lg:grid-cols-7">
        {/* Columns 1–6: Scrollable Main Workspace */}
        <div className="flex min-h-[calc(100vh-4.25rem)] flex-col lg:col-span-6 lg:min-h-screen">
          {/* Mobile & Tablet Secondary Action Strip */}
          {onOpenRecovery && (
            <div className="border-b border-alps-border bg-surface px-4 py-2 sm:px-6 lg:hidden">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-ink-secondary">
                  {savedNotice ? 'Imehifadhiwa kiotomatiki' : `Mwaka ${year}`}
                </span>
                <button
                  type="button"
                  onClick={onOpenRecovery}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-alps-border bg-surface-muted px-2.5 py-1 text-xs font-semibold text-alps-denim transition-colors hover:border-alps-ming hover:bg-alps-tint"
                >
                  <History className="h-3.5 w-3.5 text-alps-ming" aria-hidden="true" />
                  Rejesha / Pakua Tena Mpango (Ref ID)
                </button>
              </div>
            </div>
          )}

          {/* Desktop Formal Church Masthead */}
          <header className="hidden border-b border-alps-border bg-surface lg:block">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-8 py-5 xl:px-12">
              <div>
                <p className="text-xs font-semibold tracking-wider text-alps-ming uppercase">
                  Kanisa la Waadventista wa Sabato Ushindi
                </p>
                <h1 className="mt-1 font-serif text-xl font-bold text-alps-denim">
                  Mfumo wa Mpango Mkakati na Bajeti ya Idara
                </h1>
              </div>
              <div className="flex items-center gap-3">
                {savedNotice && (
                  <span className="text-xs font-medium text-ink-secondary">
                    Imehifadhiwa kiotomatiki
                  </span>
                )}
                {onOpenRecovery && (
                  <button
                    type="button"
                    onClick={onOpenRecovery}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-alps-border bg-surface px-3 py-1.5 text-xs font-semibold text-alps-denim transition-colors hover:border-alps-ming hover:bg-alps-tint"
                  >
                    <History className="h-3.5 w-3.5 text-alps-ming" aria-hidden="true" />
                    Rejesha / Pakua Tena Mpango (Ref ID)
                  </button>
                )}
                <span className="inline-flex items-center rounded border border-alps-border bg-alps-tint px-3 py-1 text-xs font-semibold text-alps-denim">
                  Mwaka {year}
                </span>
              </div>
            </div>
          </header>

          {/* Main Workspace Content */}
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-9 xl:px-12">
            {children}
          </main>

          {/* Minimal Formal Footer */}
          <footer className="border-t border-alps-border bg-surface">
            <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-4 text-xs text-ink-secondary sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 xl:px-12">
              <p className="font-serif text-alps-denim">
                Kanisa la Waadventista wa Sabato Ushindi
              </p>
              <p>Mpango Mkakati 2025&ndash;2029 &middot; Taarifa huhifadhiwa kiotomatiki</p>
            </div>
          </footer>
        </div>

        {/* Column 7: Fixed Sabbath Column (1/7th width ~14.28%) */}
        <aside
          aria-label="Nguzo ya Sabato — Alama ya Kanisa"
          className="hidden lg:fixed lg:top-0 lg:right-0 lg:bottom-0 lg:z-20 lg:flex lg:w-[calc(100%/7)] lg:flex-col lg:items-center lg:justify-between lg:bg-alps-ming lg:px-6 lg:py-12"
        >
          {/* Official Pure White SDA Symbol with Generous Clear Space */}
          <div className="flex w-full items-center justify-center p-4">
            <SdaSymbol className="h-auto w-16 max-w-full text-white xl:w-20" />
          </div>

          {/* Subtle Formal Lockup at Base of Sabbath Column */}
          <div className="w-full border-t border-white/20 pt-5 text-center">
            <p className="font-serif text-[11px] leading-relaxed font-semibold tracking-wider text-white/95 uppercase">
              Kanisa la Waadventista wa Sabato
            </p>
            <p className="mt-1 text-[11px] font-medium tracking-widest text-white/80 uppercase">
              Ushindi
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
