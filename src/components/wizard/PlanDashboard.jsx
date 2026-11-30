import { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  FileSpreadsheet,
  FileText,
  History,
  Layers,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  User,
  Wallet,
} from 'lucide-react';
import { CHURCH_GOALS } from '../../data/strategicPlanData.js';
import { copyTextToClipboard, formatTZS } from '../../utils/formatters.js';
import {
  loadSubmissionReceipt,
  saveSubmissionReceipt,
} from '../../utils/storage.js';
import {
  formatSubmissionTimestamp,
  submitPlanToChurch,
} from '../../utils/submitPlan.js';
import ConfirmModal from '../ui/ConfirmModal.jsx';
import SubmitPlanModal from '../ui/SubmitPlanModal.jsx';

export default function PlanDashboard({
  plan,
  resolvedDepartmentName,
  submissionReceipt: externalReceipt,
  onSubmissionReceiptChange,
  onEditDepartment,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onResetAll,
  onDownloadPdf,
  onDownloadExcel,
  onOpenRecovery,
}) {
  const [activityToDelete, setActivityToDelete] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [exportNotice, setExportNotice] = useState('');
  const [localReceipt, setLocalReceipt] = useState(() =>
    loadSubmissionReceipt()
  );
  const [copiedBannerRef, setCopiedBannerRef] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('confirm');
  const [latestReceipt, setLatestReceipt] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const submissionReceipt = externalReceipt || localReceipt;

  const activities = plan.activities || [];
  const grandTotal = activities.reduce(
    (sum, act) => sum + (Number(act.activityBudgetTotal) || 0),
    0
  );
  const strategicCount = activities.filter((a) => a.type === 'kimkakati').length;
  const operationalCount = activities.length - strategicCount;

  function getGoalById(goalId) {
    return CHURCH_GOALS.find((g) => g.id === goalId);
  }

  function handlePdfClick() {
    if (activities.length === 0) {
      setExportNotice(
        'Tafadhali ongeza angalau shughuli moja kabla ya kupakua PDF.'
      );
      return;
    }
    setExportNotice('');
    onDownloadPdf?.();
  }

  async function handleExcelClick() {
    if (activities.length === 0) {
      setExportNotice(
        'Tafadhali ongeza angalau shughuli moja kabla ya kupakua Excel (.xlsx).'
      );
      return;
    }
    const filename = await onDownloadExcel?.();
    if (filename) {
      setExportNotice(`Faili "${filename}" limepakuliwa kwa mafanikio.`);
    }
  }

  function handleOpenSubmitModal() {
    if (activities.length === 0) return;
    setSubmitError('');
    setSubmitStatus('confirm');
    setSubmitModalOpen(true);
  }

  async function handleConfirmSubmit() {
    setSubmitStatus('loading');
    setSubmitError('');

    try {
      const result = await submitPlanToChurch(plan, resolvedDepartmentName);
      const nextReceipt = {
        lastRefId: result.refId,
        lastSubmittedAt: result.submittedAt,
      };
      saveSubmissionReceipt(nextReceipt);
      setLocalReceipt(nextReceipt);
      onSubmissionReceiptChange?.(nextReceipt);
      setLatestReceipt(result);
      setSubmitStatus('success');
    } catch (err) {
      setSubmitError(
        err?.message ||
          'Imeshindikana kutuma mpango wako. Tafadhali kagua mtandao wako na ujaribu tena.'
      );
      setSubmitStatus('error');
    }
  }

  async function handleCopyBannerRefId() {
    if (!submissionReceipt.lastRefId) return;
    const ok = await copyTextToClipboard(submissionReceipt.lastRefId);
    if (ok) {
      setCopiedBannerRef(true);
      setTimeout(() => setCopiedBannerRef(false), 2500);
    }
  }

  return (
    <div className="space-y-6">
      {/* Persisted Submission Confirmation Banner */}
      {submissionReceipt.lastRefId && (
        <section
          role="status"
          className="rounded-lg border border-alps-ming/35 border-l-4 border-l-alps-ming bg-alps-tint p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-alps-ming"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-sm font-bold text-alps-denim">
                  Mpango huu tayari umewasilishwa Kanisani
                </p>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-xs font-medium text-ink-secondary">
                    Namba ya Kumbukumbu (Ref ID):
                  </span>
                  <span className="font-serif text-base font-bold tracking-wider text-alps-denim">
                    {submissionReceipt.lastRefId}
                  </span>
                  {submissionReceipt.lastSubmittedAt && (
                    <span className="text-xs text-ink-secondary">
                      &middot; Tarehe:{' '}
                      <strong className="font-semibold text-ink-primary">
                        {formatSubmissionTimestamp(
                          submissionReceipt.lastSubmittedAt
                        )}
                      </strong>
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs font-medium text-alps-denim">
                  Tunza namba hii ili uweze kupakua tena PDF au Excel yako muda
                  wowote.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyBannerRefId}
              className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                copiedBannerRef
                  ? 'border-alps-ming bg-alps-ming text-white'
                  : 'border-alps-ming bg-surface text-alps-denim hover:bg-surface-muted'
              }`}
            >
              {copiedBannerRef ? (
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
          </div>
        </section>
      )}

      {/* Department Header Card */}
      <section className="rounded-lg border border-alps-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wider text-alps-ming uppercase">
              Muhtasari wa Mpango Mkakati &middot; Mwaka {plan.departmentInfo.year}
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-bold text-alps-denim">
              {resolvedDepartmentName}
            </h2>
            {plan.departmentInfo.preparedBy && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
                <User className="h-3.5 w-3.5 text-alps-ming" aria-hidden="true" />
                Imeandaliwa na:{' '}
                <span className="text-ink-primary">
                  {plan.departmentInfo.preparedBy}
                </span>
              </p>
            )}
            {plan.departmentInfo.responsibilities && (
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                {plan.departmentInfo.responsibilities}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onEditDepartment}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md border border-alps-border bg-surface px-4 py-2 text-xs font-semibold text-alps-denim transition-colors hover:bg-alps-tint"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            Hariri Taarifa za Idara
          </button>
        </div>
      </section>

      {/* Two Clean Metric Cards */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-alps-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-ink-secondary uppercase">
              Jumla ya Shughuli
            </span>
            <Layers className="h-4 w-4 text-alps-ming" aria-hidden="true" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-alps-denim">
            {activities.length}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            Kimkakati: {strategicCount} &middot; Kiutendaji: {operationalCount}
          </p>
        </div>

        <div className="rounded-lg border border-alps-ming/30 bg-alps-tint p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-alps-denim uppercase">
              Jumla Kuu ya Bajeti (TZS)
            </span>
            <Wallet className="h-4 w-4 text-alps-ming" aria-hidden="true" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-alps-denim sm:text-3xl">
            {formatTZS(grandTotal)}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            Jumla ya makadirio ya shughuli zote zilizohifadhiwa
          </p>
        </div>
      </section>

      {/* Prominent Loop Primary CTA */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-serif text-lg font-bold text-alps-denim">
          Shughuli Zilizopangwa ({activities.length})
        </h3>
        <button
          type="button"
          onClick={onAddActivity}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-alps-ming px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-alps-denim focus:outline-none focus:ring-2 focus:ring-alps-ming focus:ring-offset-2 sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Ongeza Shughuli Nyingine
        </button>
      </div>

      {/* Saved Activities List */}
      {activities.length === 0 ? (
        <div className="rounded-lg border border-dashed border-alps-border bg-surface p-8 text-center">
          <p className="font-serif text-base font-bold text-alps-denim">
            Bado hakuna shughuli iliyohifadhiwa
          </p>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Bofya kitufe cha &ldquo;Ongeza Shughuli Nyingine&rdquo; kuanza kuongeza
            shughuli za idara yako.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((item, idx) => {
            const goal = getGoalById(item.goalId);
            return (
              <article
                key={item.id}
                className="rounded-lg border border-alps-border bg-surface p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-2">
                    {/* Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded bg-alps-denim px-2 py-0.5 text-xs font-bold text-white">
                        #{idx + 1}
                      </span>
                      {goal && (
                        <span className="inline-flex items-center rounded bg-alps-tint px-2.5 py-0.5 text-xs font-semibold text-alps-denim">
                          Lengo {goal.code}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center rounded px-2.5 py-0.5 text-xs font-semibold ${
                          item.type === 'kimkakati'
                            ? 'bg-alps-ming/15 text-alps-denim'
                            : 'border border-alps-border bg-surface-muted text-ink-secondary'
                        }`}
                      >
                        {item.type === 'kimkakati' ? 'Kimkakati' : 'Kiutendaji'}
                      </span>
                      {item.timeline && (
                        <span className="inline-flex items-center gap-1 rounded border border-alps-border bg-surface-muted px-2 py-0.5 text-xs text-ink-secondary">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {item.timeline}
                        </span>
                      )}
                    </div>

                    {/* Activity Title */}
                    <h4 className="font-serif text-base font-bold leading-snug text-alps-denim">
                      {item.activity}
                    </h4>

                    {/* Details Grid */}
                    <dl className="grid gap-2 pt-1 text-xs sm:grid-cols-2">
                      <div className="rounded bg-surface-muted px-3 py-2">
                        <dt className="font-semibold text-ink-secondary">
                          Kiashiria (KPI)
                        </dt>
                        <dd className="mt-0.5 text-ink-primary">{item.kpi}</dd>
                      </div>
                      <div className="rounded bg-surface-muted px-3 py-2">
                        <dt className="font-semibold text-ink-secondary">
                          Matokeo (Targets)
                        </dt>
                        <dd className="mt-0.5 text-ink-primary">{item.target}</dd>
                      </div>
                      <div className="rounded bg-surface-muted px-3 py-2 sm:col-span-2">
                        <dt className="font-semibold text-ink-secondary">
                          Ushahidi wa Utekelezaji
                        </dt>
                        <dd className="mt-0.5 text-ink-primary">{item.evidence}</dd>
                      </div>
                    </dl>
                  </div>

                  {/* Budget & Actions Column */}
                  <div className="flex flex-row items-center justify-between gap-3 border-t border-alps-border pt-3 sm:w-44 sm:shrink-0 sm:flex-col sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                    <div className="text-left sm:text-right">
                      <p className="text-[11px] font-semibold tracking-wide text-ink-secondary uppercase">
                        Bajeti
                      </p>
                      <p className="mt-0.5 font-serif text-base font-bold text-alps-denim">
                        {formatTZS(item.activityBudgetTotal)}
                      </p>
                      <p className="text-[11px] text-ink-secondary">
                        {item.noBudgetRequired || item.budgetItems.length === 0
                          ? 'Haihitaji fedha'
                          : `${item.budgetItems.length} ${
                              item.budgetItems.length === 1 ? 'hitaji' : 'mahitaji'
                            }`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditActivity(item)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-alps-border bg-surface px-3.5 py-2 text-xs font-semibold text-alps-denim transition-colors hover:bg-alps-tint"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Hariri
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivityToDelete(item)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-alert-amber/30 bg-surface px-3.5 py-2 text-xs font-semibold text-alert-amber transition-colors hover:bg-alert-amber/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Futa
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Submission, Export & Reset Action Bar */}
      <section className="rounded-lg border border-alps-border bg-surface p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={handleOpenSubmitModal}
              disabled={activities.length === 0}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-alps-ming px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-alps-denim focus:outline-none focus:ring-2 focus:ring-alps-ming focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Wasilisha Mpango Kanisani
            </button>
            <button
              type="button"
              onClick={handlePdfClick}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-alps-denim bg-surface px-4 py-2.5 text-sm font-semibold text-alps-denim transition-colors hover:bg-alps-tint"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Pakua PDF
            </button>
            <button
              type="button"
              onClick={handleExcelClick}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-alps-ming bg-surface px-4 py-2.5 text-sm font-semibold text-alps-ming transition-colors hover:bg-alps-tint"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              Pakua Excel (.xlsx)
            </button>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {onOpenRecovery && (
              <button
                type="button"
                onClick={onOpenRecovery}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-alps-border bg-surface px-4 py-2.5 text-xs font-semibold text-alps-denim transition-colors hover:border-alps-ming hover:bg-alps-tint"
              >
                <History className="h-4 w-4 text-alps-ming" aria-hidden="true" />
                Rejesha / Pakua Tena Mpango (Ref ID)
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-alert-amber/40 bg-surface px-4 py-2.5 text-sm font-semibold text-alert-amber transition-colors hover:bg-alert-amber/10"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Anza Upya
            </button>
          </div>
        </div>

        {exportNotice && (
          <div className="mt-4 rounded-md border border-alps-ming/25 bg-alps-tint px-4 py-3 text-xs font-medium text-alps-denim">
            {exportNotice}
          </div>
        )}
      </section>

      {/* Live Church Submission Modal */}
      <SubmitPlanModal
        isOpen={submitModalOpen}
        status={submitStatus}
        departmentName={resolvedDepartmentName}
        year={plan.departmentInfo.year || '2027'}
        totalActivities={activities.length}
        grandTotal={grandTotal}
        receipt={latestReceipt}
        errorMessage={submitError}
        onConfirm={handleConfirmSubmit}
        onRetry={handleConfirmSubmit}
        onClose={() => {
          if (submitStatus !== 'loading') {
            setSubmitModalOpen(false);
          }
        }}
        onDownloadPdf={handlePdfClick}
        onDownloadExcel={handleExcelClick}
      />

      {/* Delete Single Activity Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(activityToDelete)}
        title="Futa Shughuli Hii?"
        message={
          activityToDelete
            ? `Una uhakika unataka kufuta shughuli "${activityToDelete.activity}" pamoja na bajeti yake (${formatTZS(
                activityToDelete.activityBudgetTotal
              )})? Hatua hii haiwezi kurejeshwa.`
            : ''
        }
        confirmLabel="Ndiyo, Futa Shughuli"
        cancelLabel="Ghairi"
        isDestructive
        onCancel={() => setActivityToDelete(null)}
        onConfirm={() => {
          if (activityToDelete) {
            onDeleteActivity(activityToDelete.id);
          }
          setActivityToDelete(null);
        }}
      />

      {/* Reset All Data Confirmation Modal */}
      <ConfirmModal
        isOpen={showResetModal}
        title="Anza Mpango Upya?"
        message="Hatua hii itafuta taarifa zote za idara, shughuli zote zilizohifadhiwa, na bajeti zake kwenye kifaa hiki. Una uhakika unataka kuendelea?"
        confirmLabel="Ndiyo, Futa Zote"
        cancelLabel="Ghairi"
        isDestructive
        onCancel={() => setShowResetModal(false)}
        onConfirm={() => {
          setShowResetModal(false);
          onResetAll();
        }}
      />
    </div>
  );
}
