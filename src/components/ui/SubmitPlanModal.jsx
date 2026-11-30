import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileSpreadsheet,
  FileText,
  Loader2,
  Send,
  X,
} from 'lucide-react';
import { copyTextToClipboard, formatTZS } from '../../utils/formatters.js';
import { formatSubmissionTimestamp } from '../../utils/submitPlan.js';

export default function SubmitPlanModal({
  isOpen,
  status, // 'confirm' | 'loading' | 'success' | 'error'
  departmentName,
  year,
  totalActivities,
  grandTotal,
  receipt, // { refId, submittedAt, submittedDateFormatted }
  errorMessage,
  onConfirm,
  onRetry,
  onClose,
  onDownloadPdf,
  onDownloadExcel,
}) {
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCopiedRef(false);
    }
  }, [isOpen, receipt?.refId]);

  if (!isOpen) return null;

  async function handleCopyRefId() {
    if (!receipt?.refId) return;
    const ok = await copyTextToClipboard(receipt.refId);
    if (ok) {
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
    }
  }

  const isLoading = status === 'loading';
  const formattedTime =
    receipt?.submittedDateFormatted ||
    (receipt?.submittedAt ? formatSubmissionTimestamp(receipt.submittedAt) : '');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-plan-modal-title"
    >
      <div className="w-full max-w-lg rounded-lg border border-alps-border bg-surface p-6">
        {/* CONFIRMATION STATE */}
        {status === 'confirm' && (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-alps-tint text-alps-ming">
                  <Send className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="submit-plan-modal-title"
                    className="font-serif text-lg font-bold text-alps-denim"
                  >
                    Wasilisha Mpango Kanisani?
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                    Tafadhali hakiki muhtasari ufuatao kabla ya kuwasilisha mpango
                    wako rasmi kwenye ofisi ya Kanisa la Waadventista wa Sabato
                    Ushindi.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Funga"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-5 space-y-2.5 rounded-md border border-alps-border bg-surface-muted p-4 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-ink-secondary">Jina la Idara</dt>
                <dd className="text-right font-semibold text-alps-denim">
                  {departmentName}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-alps-border pt-2.5">
                <dt className="text-ink-secondary">Mwaka wa Mpango</dt>
                <dd className="text-right font-semibold text-ink-primary">
                  {year}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-alps-border pt-2.5">
                <dt className="text-ink-secondary">Jumla ya Shughuli</dt>
                <dd className="text-right font-semibold text-ink-primary">
                  {totalActivities}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-alps-border pt-2.5">
                <dt className="font-semibold text-alps-denim">
                  Jumla Kuu ya Bajeti
                </dt>
                <dd className="text-right font-serif text-base font-bold text-alps-denim">
                  {formatTZS(grandTotal)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] w-full rounded-md border border-alps-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-muted sm:w-auto"
              >
                Ghairi
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-alps-ming px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-alps-denim sm:w-auto"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Ndiyo, Wasilisha Sasa
              </button>
            </div>
          </>
        )}

        {/* LOADING STATE */}
        {isLoading && (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-alps-tint text-alps-ming">
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            </div>
            <h3
              id="submit-plan-modal-title"
              className="mt-4 font-serif text-lg font-bold text-alps-denim"
            >
              Inatuma mpango wako...
            </h3>
            <p className="mt-2 text-sm text-ink-secondary">
              Tafadhali subiri kidogo wakati taarifa za idara yako zikihifadhiwa
              kwenye mfumo wa Kanisa. Usifunge ukurasa huu.
            </p>
          </div>
        )}

        {/* SUCCESS STATE */}
        {status === 'success' && (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-alps-tint text-alps-ming">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="submit-plan-modal-title"
                    className="font-serif text-lg font-bold text-alps-denim"
                  >
                    Mpango Umewasilishwa Kwa Mafanikio
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                    Asante! Mpango mkakati na bajeti ya{' '}
                    <span className="font-semibold text-ink-primary">
                      {departmentName}
                    </span>{' '}
                    vimepokelewa rasmi.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Funga"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 rounded-md border border-alps-ming/35 bg-alps-tint p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-ink-secondary uppercase">
                    Namba ya Kumbukumbu (Ref ID)
                  </p>
                  <p className="mt-1 font-serif text-2xl font-bold tracking-wider text-alps-denim">
                    {receipt?.refId}
                  </p>
                  {formattedTime && (
                    <p className="mt-1 text-xs text-ink-secondary">
                      Tarehe na Muda:{' '}
                      <span className="font-medium text-ink-primary">
                        {formattedTime}
                      </span>
                    </p>
                  )}
                </div>

                {receipt?.refId && (
                  <button
                    type="button"
                    onClick={handleCopyRefId}
                    className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      copiedRef
                        ? 'border-alps-ming bg-alps-ming text-white'
                        : 'border-alps-ming bg-surface text-alps-denim hover:bg-surface-muted'
                    }`}
                  >
                    {copiedRef ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Imenakiliwa!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-alps-ming" aria-hidden="true" />
                        Nakili Ref ID
                      </>
                    )}
                  </button>
                )}
              </div>

              <p className="mt-3 border-t border-alps-ming/20 pt-2.5 text-xs leading-relaxed font-medium text-alps-denim">
                Tunza namba hii ili uweze kupakua tena PDF au Excel yako muda
                wowote.
              </p>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-ink-secondary">
              Unaweza kuendelea kubofya{' '}
              <strong className="text-ink-primary">Pakua PDF</strong> au{' '}
              <strong className="text-ink-primary">Pakua Excel (.xlsx)</strong>{' '}
              hapa chini ili kuhifadhi nakala kwa kumbukumbu za idara yako.
            </p>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={onDownloadPdf}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-alps-denim bg-surface px-3.5 py-2 text-xs font-semibold text-alps-denim transition-colors hover:bg-alps-tint"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Pakua PDF
                </button>
                <button
                  type="button"
                  onClick={onDownloadExcel}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-alps-ming bg-surface px-3.5 py-2 text-xs font-semibold text-alps-ming transition-colors hover:bg-alps-tint"
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  Pakua Excel
                </button>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-md bg-alps-ming px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-alps-denim"
              >
                Funga
              </button>
            </div>
          </>
        )}

        {/* ERROR / OFFLINE / MISSING URL STATE */}
        {status === 'error' && (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-alert-amber/10 text-alert-amber">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="submit-plan-modal-title"
                    className="font-serif text-lg font-bold text-alps-denim"
                  >
                    Imeshindikana Kuwasilisha Mpango
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                    {errorMessage ||
                      'Imeshindikana kutuma mpango wako kwa sasa. Tafadhali kagua muunganisho wako wa intaneti na ujaribu tena.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Funga"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-md border border-alps-border bg-surface-muted p-4 text-xs leading-relaxed text-ink-secondary">
              <p className="font-semibold text-alps-denim">
                Njia Mbadala ya Kuwasilisha:
              </p>
              <p className="mt-1">
                Taarifa zako zote ziko salama kwenye kifaa hiki. Unaweza kujaribu
                kutuma tena ukishapata mtandao mzuri, au pakua faili la{' '}
                <strong className="text-ink-primary">Excel (.xlsx)</strong> au{' '}
                <strong className="text-ink-primary">PDF</strong> kisha ulitume
                kwa uongozi wa Kanisa kupitia WhatsApp.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={onDownloadExcel}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-alps-ming bg-surface px-3.5 py-2 text-xs font-semibold text-alps-ming transition-colors hover:bg-alps-tint"
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  Pakua Excel
                </button>
                <button
                  type="button"
                  onClick={onDownloadPdf}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-alps-denim bg-surface px-3.5 py-2 text-xs font-semibold text-alps-denim transition-colors hover:bg-alps-tint"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Pakua PDF
                </button>
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] rounded-md border border-alps-border bg-surface px-4 py-2 text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-muted"
                >
                  Funga
                </button>
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-alps-ming px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-alps-denim"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Jaribu Tena
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
