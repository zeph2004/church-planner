import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  History,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import { formatTZS } from '../../utils/formatters.js';
import {
  fetchPlanByRefId,
  formatSubmissionTimestamp,
} from '../../utils/submitPlan.js';

export default function RecoverPlanModal({
  isOpen,
  hasLocalDraft = false,
  onClose,
  onDownloadPdf,
  onDownloadExcel,
  onLoadIntoDevice,
}) {
  const [refIdInput, setRefIdInput] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'found' | 'not_found' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [recovered, setRecovered] = useState(null);
  const [downloadNotice, setDownloadNotice] = useState('');
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setStatus('idle');
      setErrorMessage('');
      setRecovered(null);
      setDownloadNotice('');
      setConfirmOverwrite(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleSearch(e) {
    e.preventDefault();
    const cleaned = refIdInput.trim();
    if (!cleaned) {
      setStatus('error');
      setErrorMessage(
        'Tafadhali andika Namba ya Kumbukumbu (Ref ID), mfano: USH-2027-XXXX.'
      );
      return;
    }

    setStatus('loading');
    setErrorMessage('');
    setRecovered(null);
    setDownloadNotice('');
    setConfirmOverwrite(false);

    try {
      const result = await fetchPlanByRefId(cleaned);
      setRecovered(result);
      setStatus('found');
    } catch (err) {
      if (err?.code === 'NOT_FOUND') {
        setStatus('not_found');
        setErrorMessage(
          err.message || 'Namba ya kumbukumbu (Ref ID) haikupatikana.'
        );
      } else {
        setStatus('error');
        setErrorMessage(
          err?.message ||
            'Imeshindikana kutafuta mpango. Tafadhali kagua mtandao wako na ujaribu tena.'
        );
      }
    }
  }

  async function handleExcelDownload() {
    if (!recovered) return;
    setDownloadNotice('');
    const filename = await onDownloadExcel?.(recovered);
    if (filename) {
      setDownloadNotice(`Faili "${filename}" limepakuliwa kwa mafanikio.`);
    }
  }

  function handlePdfDownload() {
    if (!recovered) return;
    setDownloadNotice('');
    onDownloadPdf?.(recovered);
  }

  function handleRequestLoadIntoDevice() {
    if (!recovered) return;
    if (hasLocalDraft) {
      setConfirmOverwrite(true);
      return;
    }
    onLoadIntoDevice?.(recovered);
    onClose?.();
  }

  function handleConfirmLoadIntoDevice() {
    if (!recovered) return;
    setConfirmOverwrite(false);
    onLoadIntoDevice?.(recovered);
    onClose?.();
  }

  const submittedTime =
    recovered?.submittedDateFormatted ||
    (recovered?.submittedAt
      ? formatSubmissionTimestamp(recovered.submittedAt)
      : '');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/50 p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recover-plan-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-alps-border bg-surface p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-alps-tint text-alps-ming">
              <History className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="recover-plan-modal-title"
                className="font-serif text-lg font-bold text-alps-denim"
              >
                Rejesha / Pakua Tena Mpango
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                Weka Namba ya Kumbukumbu (Ref ID) uliyopewa baada ya kuwasilisha
                mpango ili upakue tena PDF, Excel, au kuupakia kwenye kifaa hiki.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={status === 'loading'}
            aria-label="Funga"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink-primary disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="mt-5">
          <label
            htmlFor="recover-ref-id"
            className="block text-xs font-semibold tracking-wide text-ink-primary uppercase"
          >
            Namba ya Kumbukumbu (Ref ID)
          </label>
          <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row">
            <input
              id="recover-ref-id"
              type="text"
              value={refIdInput}
              onChange={(e) => setRefIdInput(e.target.value)}
              placeholder="Mfano: USH-2027-XXXX"
              autoComplete="off"
              spellCheck={false}
              disabled={status === 'loading'}
              className="block min-h-[44px] w-full flex-1 rounded-md border border-alps-border bg-surface px-3.5 py-2.5 text-sm font-medium tracking-wide text-ink-primary uppercase placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25 disabled:bg-surface-muted"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md bg-alps-ming px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-alps-denim focus:outline-none focus:ring-2 focus:ring-alps-ming focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === 'loading' ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Inatafuta...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Tafuta Mpango
                </>
              )}
            </button>
          </div>
        </form>

        {/* Loading State */}
        {status === 'loading' && (
          <div className="mt-5 rounded-md border border-alps-border bg-surface-muted p-4 text-center">
            <p className="text-sm font-medium text-alps-denim">
              Inatafuta kumbukumbu ya mpango wako...
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Tafadhali subiri kidogo wakati mfumo ukiwasiliana na seva ya
              Kanisa.
            </p>
          </div>
        )}

        {/* Not Found / Error State */}
        {(status === 'not_found' || status === 'error') && errorMessage && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 rounded-md border border-alert-amber/35 bg-alert-amber/10 p-4"
          >
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-alert-amber"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-alps-denim">
                {status === 'not_found'
                  ? 'Mpango Haukupatikana'
                  : 'Hitilafu Imetokea'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-primary">
                {errorMessage}
              </p>
            </div>
          </div>
        )}

        {/* Found Preview Card */}
        {status === 'found' && recovered && (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-alps-ming/35 bg-alps-tint p-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-alps-ming"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold tracking-wide text-alps-ming uppercase">
                    Mpango Umepatikana
                    {recovered.refId ? ` · ${recovered.refId}` : ''}
                  </p>
                  <h4 className="mt-1 font-serif text-base font-bold text-alps-denim">
                    {recovered.resolvedDepartmentName}
                  </h4>
                  {submittedTime && (
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Uliwasilishwa: {submittedTime}
                    </p>
                  )}
                </div>
              </div>

              <dl className="mt-3.5 grid grid-cols-3 gap-2.5 border-t border-alps-ming/20 pt-3.5 text-xs">
                <div className="rounded bg-surface px-2.5 py-2">
                  <dt className="text-ink-secondary">Mwaka</dt>
                  <dd className="mt-0.5 font-serif text-sm font-bold text-alps-denim">
                    {recovered.plan.departmentInfo.year || '2027'}
                  </dd>
                </div>
                <div className="rounded bg-surface px-2.5 py-2">
                  <dt className="text-ink-secondary">Shughuli</dt>
                  <dd className="mt-0.5 font-serif text-sm font-bold text-alps-denim">
                    {recovered.totalActivities}
                  </dd>
                </div>
                <div className="rounded bg-surface px-2.5 py-2">
                  <dt className="text-ink-secondary">Jumla ya Bajeti</dt>
                  <dd className="mt-0.5 font-serif text-sm font-bold text-alps-denim">
                    {formatTZS(recovered.grandTotal)}
                  </dd>
                </div>
              </dl>
            </div>

            {downloadNotice && (
              <div className="rounded-md border border-alps-ming/25 bg-alps-tint px-3.5 py-2.5 text-xs font-medium text-alps-denim">
                {downloadNotice}
              </div>
            )}

            {/* Overwrite Local Draft Confirmation */}
            {confirmOverwrite ? (
              <div className="rounded-md border border-alert-amber/40 bg-surface-muted p-4">
                <p className="text-sm font-semibold text-alps-denim">
                  Kuna Rasimu Iliyopo Kwenye Kifaa Hiki
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  Ukibonyeza &ldquo;Ndiyo, Pakia Mpango Huu&rdquo;, rasimu
                  iliyohifadhiwa sasa kwenye kifaa hiki itabadilishwa na mpango
                  huu uliorejeshwa. Una uhakika unataka kuendelea?
                </p>
                <div className="mt-3.5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setConfirmOverwrite(false)}
                    className="min-h-[44px] rounded-md border border-alps-border bg-surface px-4 py-2 text-xs font-semibold text-ink-primary transition-colors hover:bg-surface-muted"
                  >
                    Ghairi
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmLoadIntoDevice}
                    className="min-h-[44px] rounded-md bg-alert-amber px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-alert-amber/90"
                  >
                    Ndiyo, Pakia Mpango Huu
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handlePdfDownload}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-alps-denim bg-surface px-4 py-2.5 text-xs font-semibold text-alps-denim transition-colors hover:bg-alps-tint"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Pakua PDF
                </button>
                <button
                  type="button"
                  onClick={handleExcelDownload}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-alps-ming bg-surface px-4 py-2.5 text-xs font-semibold text-alps-ming transition-colors hover:bg-alps-tint"
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  Pakua Excel (.xlsx)
                </button>
                <button
                  type="button"
                  onClick={handleRequestLoadIntoDevice}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-alps-ming px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-alps-denim sm:col-span-2"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Pakia Kwenye Kifaa Hiki
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
