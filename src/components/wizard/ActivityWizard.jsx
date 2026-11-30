import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  CHURCH_GOALS,
  EVIDENCE_CHIPS,
  TIMELINE_OPTIONS,
} from '../../data/strategicPlanData.js';
import { createEmptyBudgetItem } from '../../utils/storage.js';
import { formatTZS } from '../../utils/formatters.js';
import ExampleCallout from './ExampleCallout.jsx';

const STEP_TITLES = {
  1: 'Chagua Lengo la Kanisa',
  2: 'Shughuli ya Kimkakati / Kiutendaji',
  3: 'Kiashiria Kikuu cha Matokeo (KPI)',
  4: 'Matokeo Yanayotarajiwa (Targets)',
  5: 'Ushahidi wa Utekelezaji',
  6: 'Mahitaji ya Fedha (Bajeti ya Shughuli)',
};

export default function ActivityWizard({
  initialActivity,
  departmentName,
  isEditing = false,
  savedActivitiesCount = 0,
  editingActivityIndex = null,
  canReturnToDashboard = false,
  onSaveActivity,
  onCancel,
}) {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState(() => ({
    ...initialActivity,
    responsible: initialActivity.responsible || departmentName || '',
    budgetItems:
      initialActivity.budgetItems && initialActivity.budgetItems.length > 0
        ? initialActivity.budgetItems
        : [createEmptyBudgetItem()],
  }));
  const [errors, setErrors] = useState({});

  const selectedGoal =
    CHURCH_GOALS.find((g) => g.id === draft.goalId) || null;

  const computedBudgetTotal = draft.noBudgetRequired
    ? 0
    : draft.budgetItems.reduce(
        (sum, row) => sum + (Number(row.total) || 0),
        0
      );

  function updateField(field, value) {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleAppendEvidence(chipText) {
    const current = draft.evidence.trim();
    if (!current) {
      updateField('evidence', chipText);
      return;
    }
    const existingParts = current
      .split(',')
      .map((s) => s.trim().toLowerCase());
    if (existingParts.includes(chipText.toLowerCase())) {
      return;
    }
    const separator = current.endsWith(',') ? ' ' : ', ';
    updateField('evidence', `${current}${separator}${chipText}`);
  }

  function handleToggleNoBudget(checked) {
    setDraft((prev) => ({
      ...prev,
      noBudgetRequired: checked,
      budgetItems:
        !checked && prev.budgetItems.length === 0
          ? [createEmptyBudgetItem()]
          : prev.budgetItems,
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.budgetItems;
      return next;
    });
  }

  function handleUpdateBudgetItem(id, field, rawValue) {
    setDraft((prev) => ({
      ...prev,
      budgetItems: prev.budgetItems.map((row) => {
        if (row.id !== id) return row;
        const updated = { ...row };
        if (field === 'item') {
          updated.item = rawValue;
        } else {
          // Strip non-numeric characters for clean mobile numeric entry
          const digitsOnly = String(rawValue).replace(/[^\d]/g, '');
          const numericVal = digitsOnly === '' ? '' : Number(digitsOnly);
          updated[field] = numericVal;
        }
        const qty = Number(updated.quantity) || 0;
        const cost = Number(updated.unitCost) || 0;
        updated.total = qty * cost;
        return updated;
      }),
    }));
    setErrors((prev) => {
      if (!prev.budgetItems) return prev;
      const next = { ...prev };
      delete next.budgetItems;
      return next;
    });
  }

  function handleAddBudgetRow() {
    setDraft((prev) => ({
      ...prev,
      budgetItems: [...prev.budgetItems, createEmptyBudgetItem()],
    }));
  }

  function handleRemoveBudgetRow(id) {
    setDraft((prev) => {
      const remaining = prev.budgetItems.filter((row) => row.id !== id);
      return {
        ...prev,
        budgetItems:
          remaining.length > 0 ? remaining : [createEmptyBudgetItem()],
      };
    });
  }

  function validateStep(currentStep) {
    const nextErrors = {};

    if (currentStep === 1) {
      if (!draft.goalId) {
        nextErrors.goalId =
          'Tafadhali chagua lengo kuu la kanisa ambalo shughuli hii inalenga.';
      }
      if (!draft.type) {
        nextErrors.type = 'Tafadhali chagua aina ya shughuli.';
      }
    }

    if (currentStep === 2) {
      if (!draft.activity.trim()) {
        nextErrors.activity =
          'Tafadhali andika maelezo ya shughuli unayopanga kutekeleza.';
      }
    }

    if (currentStep === 3) {
      if (!draft.kpi.trim()) {
        nextErrors.kpi =
          'Tafadhali andika kiashiria kikuu cha matokeo (KPI) cha shughuli hii.';
      }
    }

    if (currentStep === 4) {
      if (!draft.target.trim()) {
        nextErrors.target =
          'Tafadhali andika matokeo yanayotarajiwa (Targets) yenye kipimo wazi.';
      }
    }

    if (currentStep === 5) {
      if (!draft.evidence.trim()) {
        nextErrors.evidence =
          'Tafadhali bainisha ushahidi wa utekelezaji wa shughuli hii.';
      }
    }

    if (currentStep === 6 && !draft.noBudgetRequired) {
      const hasIncomplete = draft.budgetItems.some((row) => {
        const nameEmpty = !row.item.trim();
        const qty = Number(row.quantity) || 0;
        const cost = Number(row.unitCost) || 0;
        return nameEmpty || qty <= 0 || cost <= 0;
      });

      if (draft.budgetItems.length === 0 || hasIncomplete) {
        nextErrors.budgetItems =
          'Tafadhali jaza jina la hitaji, idadi (zaidi ya 0), na bei ya kimoja (zaidi ya 0) kwa kila mstari — au weka tiki kama shughuli haihitaji fedha.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleNext() {
    if (!validateStep(step)) return;

    if (step < 6) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Final save on Step 6
    const normalizedItems = draft.noBudgetRequired
      ? []
      : draft.budgetItems.map((row) => {
          const quantity = Number(row.quantity) || 0;
          const unitCost = Number(row.unitCost) || 0;
          return {
            id: row.id,
            item: row.item.trim(),
            quantity,
            unitCost,
            total: quantity * unitCost,
          };
        });

    const total = normalizedItems.reduce((sum, r) => sum + r.total, 0);

    onSaveActivity({
      ...draft,
      activity: draft.activity.trim(),
      kpi: draft.kpi.trim(),
      target: draft.target.trim(),
      evidence: draft.evidence.trim(),
      responsible: draft.responsible.trim() || departmentName || '',
      timeline: draft.timeline.trim(),
      noBudgetRequired: draft.noBudgetRequired,
      budgetItems: normalizedItems,
      activityBudgetTotal: total,
    });
  }

  function handleBack() {
    setErrors({});
    if (step > 1) {
      setStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (onCancel) {
      onCancel();
    }
  }

  const progressPercent = Math.round((step / 6) * 100);
  const currentActivityBadge = isEditing
    ? `Unahariri Shughuli #${editingActivityIndex || 1}`
    : savedActivitiesCount > 0
      ? `Shughuli ya #${savedActivitiesCount + 1} • Zimehifadhiwa: ${savedActivitiesCount}`
      : 'Shughuli ya #1';

  return (
    <div className="space-y-5">
      {/* Top Progress Bar Card */}
      <div className="rounded-lg border border-alps-border bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-bold tracking-wider text-alps-ming uppercase">
                Hatua {step} kati ya 6
              </p>
              <span className="inline-flex items-center rounded border border-alps-ming/30 bg-alps-tint px-2.5 py-0.5 text-xs font-semibold text-alps-denim">
                {currentActivityBadge}
              </span>
            </div>
            <h2 className="mt-1.5 font-serif text-lg font-bold text-alps-denim sm:text-xl">
              {STEP_TITLES[step]}
            </h2>
          </div>

          {canReturnToDashboard && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex min-h-[44px] items-center text-xs font-semibold text-ink-secondary underline decoration-alps-border underline-offset-4 transition-colors hover:text-alps-denim"
            >
              Rudi kwenye Muhtasari
            </button>
          )}
        </div>

        {/* 6-step Progress Bar */}
        <div
          className="mt-4 h-2 w-full overflow-hidden rounded-full bg-alps-border"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={6}
          aria-label={`Hatua ${step} kati ya 6`}
        >
          <div
            className="h-full rounded-full bg-alps-ming transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Step Card */}
      <section className="rounded-lg border border-alps-border bg-surface p-5 sm:p-7">
        {/* Anchoring Context Badges (Steps 2–6) */}
        {step >= 2 && selectedGoal && (
          <div className="mb-5 space-y-2">
            <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-md border border-alps-border bg-surface-muted px-3 py-1.5 text-xs">
              <span className="font-bold text-alps-ming">
                Lengo {selectedGoal.code}:
              </span>
              <span className="text-ink-primary">{selectedGoal.title}</span>
            </div>

            {step >= 3 && draft.activity.trim() && (
              <div className="flex items-start gap-2 rounded-md border border-alps-ming/25 bg-alps-tint/60 px-3 py-2 text-xs">
                <ClipboardList
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-alps-ming"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="font-semibold text-alps-denim">
                    Shughuli yako:{' '}
                  </span>
                  <span className="text-ink-primary">{draft.activity}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 1 — Chagua Lengo & Aina ya Shughuli */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold text-ink-primary">
                1. Chagua Lengo Kuu la Kanisa (2025–2029){' '}
                <span className="text-alert-amber">*</span>
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                Kila shughuli ya idara inapaswa kuchangia moja ya malengo sita makuu ya
                Mpango Mkakati wa Kanisa la Ushindi.
              </p>

              <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                {CHURCH_GOALS.map((goal) => {
                  const isSelected = draft.goalId === goal.id;
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => updateField('goalId', goal.id)}
                      className={`group flex flex-col rounded-lg border p-4 text-left transition-colors ${
                        isSelected
                          ? 'border-alps-ming bg-alps-tint ring-1 ring-alps-ming'
                          : 'border-alps-border bg-surface hover:border-alps-ming/60 hover:bg-surface-muted'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-bold ${
                            isSelected
                              ? 'bg-alps-ming text-white'
                              : 'bg-surface-muted text-alps-denim border border-alps-border'
                          }`}
                        >
                          Lengo {goal.code}
                        </span>
                        {isSelected && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-alps-ming"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="mt-2.5 font-serif text-sm font-bold leading-snug text-alps-denim">
                        {goal.title}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                        {goal.summary}
                      </p>
                    </button>
                  );
                })}
              </div>

              {errors.goalId && (
                <p className="mt-2 text-xs font-medium text-alert-amber">
                  {errors.goalId}
                </p>
              )}
            </div>

            {/* Radio Toggle for Activity Category */}
            <fieldset className="border-t border-alps-border pt-5">
              <legend className="text-sm font-semibold text-ink-primary">
                2. Aina ya Shughuli <span className="text-alert-amber">*</span>
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                    draft.type === 'kimkakati'
                      ? 'border-alps-ming bg-alps-tint'
                      : 'border-alps-border bg-surface hover:bg-surface-muted'
                  }`}
                >
                  <input
                    type="radio"
                    name="activity-type"
                    value="kimkakati"
                    checked={draft.type === 'kimkakati'}
                    onChange={() => updateField('type', 'kimkakati')}
                    className="mt-1 h-4 w-4 accent-alps-ming"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-alps-denim">
                      Shughuli ya Kimkakati
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-secondary">
                      Kipaumbele cha Baraza la Kanisa
                    </span>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                    draft.type === 'kiutendaji'
                      ? 'border-alps-ming bg-alps-tint'
                      : 'border-alps-border bg-surface hover:bg-surface-muted'
                  }`}
                >
                  <input
                    type="radio"
                    name="activity-type"
                    value="kiutendaji"
                    checked={draft.type === 'kiutendaji'}
                    onChange={() => updateField('type', 'kiutendaji')}
                    className="mt-1 h-4 w-4 accent-alps-ming"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-alps-denim">
                      Shughuli ya Kiutendaji
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-secondary">
                      Kalenda ya Kawaida ya Mwaka
                    </span>
                  </div>
                </label>
              </div>
              {errors.type && (
                <p className="mt-2 text-xs font-medium text-alert-amber">
                  {errors.type}
                </p>
              )}
            </fieldset>
          </div>
        )}

        {/* STEP 2 — Shughuli */}
        {step === 2 && (
          <div className="space-y-5">
            <ExampleCallout
              key={`${selectedGoal?.id}-step-2`}
              goal={selectedGoal}
              field="activity"
              title={`Mifano ya Shughuli — Lengo ${selectedGoal?.code}`}
              hint="Tazama mifano hii rasmi kisha andika shughuli mahususi ya idara yako."
            />

            <div>
              <label
                htmlFor="activity-input"
                className="block text-sm font-semibold text-ink-primary"
              >
                Andika Shughuli ({draft.type === 'kimkakati' ? 'Kimkakati' : 'Kiutendaji'}){' '}
                <span className="text-alert-amber">*</span>
              </label>
              <textarea
                id="activity-input"
                rows={4}
                value={draft.activity}
                onChange={(e) => updateField('activity', e.target.value)}
                placeholder="Mfano: Kuanzisha na kuendesha kipindi cha Ushindi Morning Glory..."
                className={`mt-1.5 block w-full rounded-md border bg-surface px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25 ${
                  errors.activity ? 'border-alert-amber' : 'border-alps-border'
                }`}
              />
              {errors.activity && (
                <p className="mt-1.5 text-xs font-medium text-alert-amber">
                  {errors.activity}
                </p>
              )}
            </div>

            <div className="grid gap-4 border-t border-alps-border pt-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="activity-timeline"
                  className="block text-xs font-semibold text-ink-primary"
                >
                  Muda wa Kukamilisha (Hiari)
                </label>
                <div className="relative mt-1.5">
                  <select
                    id="activity-timeline"
                    value={draft.timeline}
                    onChange={(e) => updateField('timeline', e.target.value)}
                    className="block w-full appearance-none rounded-md border border-alps-border bg-surface py-2 pr-10 pl-3 text-sm text-ink-primary focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25"
                  >
                    <option value="">-- Chagua Muda --</option>
                    {TIMELINE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-secondary"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="activity-responsible"
                  className="block text-xs font-semibold text-ink-primary"
                >
                  Mhusika (Hiari)
                </label>
                <input
                  id="activity-responsible"
                  type="text"
                  value={draft.responsible}
                  onChange={(e) => updateField('responsible', e.target.value)}
                  placeholder="Mfano: Idara ya Huduma, Wazee wa Kanisa"
                  className="mt-1.5 block w-full rounded-md border border-alps-border bg-surface px-3 py-2 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 — Kiashiria Kikuu cha Matokeo (KPI) */}
        {step === 3 && (
          <div className="space-y-5">
            <ExampleCallout
              key={`${selectedGoal?.id}-step-3`}
              goal={selectedGoal}
              field="kpi"
              title={`Mifano ya Viashiria (KPI) — Lengo ${selectedGoal?.code}`}
              hint="Kiashiria kinaeleza tutapima vipi mafanikio ya shughuli hii."
            />

            <div>
              <label
                htmlFor="kpi-input"
                className="block text-sm font-semibold text-ink-primary"
              >
                Kiashiria Kikuu cha Matokeo (KPI){' '}
                <span className="text-alert-amber">*</span>
              </label>
              <textarea
                id="kpi-input"
                rows={4}
                value={draft.kpi}
                onChange={(e) => updateField('kpi', e.target.value)}
                placeholder="Mfano: Idadi ya vipindi vilivyofanyika na wastani wa washiriki kwa kila kipindi"
                className={`mt-1.5 block w-full rounded-md border bg-surface px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25 ${
                  errors.kpi ? 'border-alert-amber' : 'border-alps-border'
                }`}
              />
              {errors.kpi && (
                <p className="mt-1.5 text-xs font-medium text-alert-amber">
                  {errors.kpi}
                </p>
              )}
            </div>
          </div>
        )}

        {/* STEP 4 — Matokeo Yanayotarajiwa (Targets) */}
        {step === 4 && (
          <div className="space-y-5">
            <ExampleCallout
              key={`${selectedGoal?.id}-step-4`}
              goal={selectedGoal}
              field="target"
              title={`Mifano ya Matokeo (Targets) — Lengo ${selectedGoal?.code}`}
              hint="Eleza kiwango halisi unacholenga kufikia kwa namba, tarehe, au marudio."
              highlightMeasurable
            />

            <div>
              <label
                htmlFor="target-input"
                className="block text-sm font-semibold text-ink-primary"
              >
                Matokeo Yanayotarajiwa (Targets){' '}
                <span className="text-alert-amber">*</span>
              </label>
              <textarea
                id="target-input"
                rows={4}
                value={draft.target}
                onChange={(e) => updateField('target', e.target.value)}
                placeholder="Mfano: Kipindi kuanza kufikia Machi 2027 na kufanyika mara 3 kwa wiki, kwa wastani wa washiriki 40"
                className={`mt-1.5 block w-full rounded-md border bg-surface px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25 ${
                  errors.target ? 'border-alert-amber' : 'border-alps-border'
                }`}
              />
              {errors.target && (
                <p className="mt-1.5 text-xs font-medium text-alert-amber">
                  {errors.target}
                </p>
              )}
            </div>
          </div>
        )}

        {/* STEP 5 — Ushahidi wa Utekelezaji */}
        {step === 5 && (
          <div className="space-y-5">
            <ExampleCallout
              key={`${selectedGoal?.id}-step-5`}
              goal={selectedGoal}
              field="evidence"
              title={`Mifano ya Ushahidi wa Utekelezaji — Lengo ${selectedGoal?.code}`}
              hint="Bainisha nyaraka au kumbukumbu zitakazothibitisha kuwa shughuli imefanyika."
            />

            {/* Quick-Tap Evidence Chips */}
            <div>
              <p className="text-xs font-semibold text-ink-secondary">
                Bofya kuongeza ushahidi wa kawaida haraka:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {EVIDENCE_CHIPS.map((chip) => {
                  const isIncluded = draft.evidence
                    .toLowerCase()
                    .includes(chip.toLowerCase());
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleAppendEvidence(chip)}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
                        isIncluded
                          ? 'border-alps-ming bg-alps-tint text-alps-denim'
                          : 'border-alps-border bg-surface text-ink-primary hover:border-alps-ming hover:bg-alps-tint/50'
                      }`}
                    >
                      {isIncluded ? (
                        <Check className="h-3 w-3 text-alps-ming" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3 w-3 text-alps-ming" aria-hidden="true" />
                      )}
                      {chip}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="evidence-input"
                className="block text-sm font-semibold text-ink-primary"
              >
                Ushahidi wa Utekelezaji <span className="text-alert-amber">*</span>
              </label>
              <textarea
                id="evidence-input"
                rows={4}
                value={draft.evidence}
                onChange={(e) => updateField('evidence', e.target.value)}
                placeholder="Mfano: Ratiba ya vipindi, orodha ya mahudhurio ya washiriki, picha na ripoti ya utekelezaji"
                className={`mt-1.5 block w-full rounded-md border bg-surface px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25 ${
                  errors.evidence ? 'border-alert-amber' : 'border-alps-border'
                }`}
              />
              {errors.evidence && (
                <p className="mt-1.5 text-xs font-medium text-alert-amber">
                  {errors.evidence}
                </p>
              )}
            </div>
          </div>
        )}

        {/* STEP 6 — Mahitaji ya Fedha (Bajeti ya Shughuli) */}
        {step === 6 && (
          <div className="space-y-5">
            {/* Zero-Budget Checkbox */}
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-alps-border bg-surface-muted p-4 transition-colors hover:border-alps-ming/60">
              <input
                type="checkbox"
                checked={draft.noBudgetRequired}
                onChange={(e) => handleToggleNoBudget(e.target.checked)}
                className="h-4 w-4 rounded accent-alps-ming"
              />
              <span className="text-sm font-semibold text-alps-denim">
                Shughuli hii haihitaji fedha (TZS 0)
              </span>
            </label>

            {/* Receipt-Style Itemized Builder */}
            {!draft.noBudgetRequired && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-ink-primary">
                    Orodha ya Mahitaji ya Fedha
                  </p>
                  <span className="text-xs text-ink-secondary">
                    {draft.budgetItems.length}{' '}
                    {draft.budgetItems.length === 1 ? 'hitaji' : 'mahitaji'}
                  </span>
                </div>

                <div className="space-y-3">
                  {draft.budgetItems.map((row, index) => (
                    <div
                      key={row.id}
                      className="rounded-lg border border-alps-border bg-surface-muted/70 p-4"
                    >
                      <div className="flex items-center justify-between gap-2 pb-3">
                        <span className="text-xs font-bold tracking-wide text-alps-denim uppercase">
                          Hitaji #{index + 1}
                        </span>
                        {draft.budgetItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveBudgetRow(row.id)}
                            aria-label={`Futa hitaji la ${index + 1}`}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded px-2.5 py-2 text-xs font-medium text-alert-amber transition-colors hover:bg-alert-amber/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Futa
                          </button>
                        )}
                      </div>

                      <div className="grid gap-3 sm:grid-cols-12">
                        <div className="sm:col-span-5">
                          <label
                            htmlFor={`item-name-${row.id}`}
                            className="block text-xs font-semibold text-ink-secondary"
                          >
                            Jina la Hitaji
                          </label>
                          <input
                            id={`item-name-${row.id}`}
                            type="text"
                            value={row.item}
                            onChange={(e) =>
                              handleUpdateBudgetItem(row.id, 'item', e.target.value)
                            }
                            placeholder="Mfano: Karatasi za kuchapisha"
                            className="mt-1 block w-full rounded-md border border-alps-border bg-surface px-3 py-2 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:col-span-5">
                          <div>
                            <label
                              htmlFor={`item-qty-${row.id}`}
                              className="block text-xs font-semibold text-ink-secondary"
                            >
                              Idadi
                            </label>
                            <input
                              id={`item-qty-${row.id}`}
                              type="text"
                              inputMode="numeric"
                              value={row.quantity}
                              onChange={(e) =>
                                handleUpdateBudgetItem(
                                  row.id,
                                  'quantity',
                                  e.target.value
                                )
                              }
                              className="mt-1 block w-full rounded-md border border-alps-border bg-surface px-3 py-2 text-sm text-ink-primary focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`item-cost-${row.id}`}
                              className="block text-xs font-semibold text-ink-secondary"
                            >
                              Bei ya Kimoja (TZS)
                            </label>
                            <input
                              id={`item-cost-${row.id}`}
                              type="text"
                              inputMode="numeric"
                              value={row.unitCost === 0 ? '' : row.unitCost}
                              onChange={(e) =>
                                handleUpdateBudgetItem(
                                  row.id,
                                  'unitCost',
                                  e.target.value
                                )
                              }
                              placeholder="0"
                              className="mt-1 block w-full rounded-md border border-alps-border bg-surface px-3 py-2 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-alps-border/70 pt-2.5 sm:col-span-2 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:pt-0">
                          <span className="text-xs font-semibold text-ink-secondary">
                            Jumla
                          </span>
                          <span className="text-sm font-bold text-alps-denim">
                            {formatTZS(row.total)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleAddBudgetRow}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-dashed border-alps-ming bg-surface px-4 py-2.5 text-sm font-semibold text-alps-ming transition-colors hover:bg-alps-tint sm:w-auto"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Ongeza Hitaji
                </button>

                {errors.budgetItems && (
                  <p className="text-xs font-medium text-alert-amber">
                    {errors.budgetItems}
                  </p>
                )}
              </div>
            )}

            {/* Prominent Live Summary Bar */}
            <div className="flex flex-col gap-1 rounded-lg border border-alps-ming/30 bg-alps-tint px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold text-alps-denim">
                Jumla ya Bajeti ya Shughuli:
              </span>
              <span className="font-serif text-xl font-bold text-alps-denim">
                {formatTZS(computedBudgetTotal)}
              </span>
            </div>
          </div>
        )}

        {/* Step Navigation Footer */}
        <div className="mt-8 border-t border-alps-border pt-5">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-alps-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-muted sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Rudi
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-alps-ming px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-alps-denim focus:outline-none focus:ring-2 focus:ring-alps-ming focus:ring-offset-2 sm:w-auto"
            >
              {step === 6 ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Hifadhi Shughuli
                </>
              ) : (
                <>
                  Hifadhi na Endelea
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          {step === 6 && (
            <p className="mt-2.5 text-center text-xs text-ink-secondary sm:text-right">
              Ukibonyeza Hifadhi, utaweza kuongeza shughuli nyingine au
              kukamilisha na kuwasilisha mpango.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
