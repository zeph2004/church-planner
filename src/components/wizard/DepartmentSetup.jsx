import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  History,
  Info,
} from 'lucide-react';
import { CHURCH_DEPARTMENTS } from '../../data/strategicPlanData.js';

const OTHER_DEPT_OPTION = 'Idara Nyingine (Taja)';
const YEAR_OPTIONS = ['2025', '2026', '2027', '2028', '2029'];

export default function DepartmentSetup({
  initialInfo,
  isEditing = false,
  onSave,
  onCancel,
  onOpenRecovery,
}) {
  const [form, setForm] = useState({
    name: initialInfo?.name || '',
    customName: initialInfo?.customName || '',
    responsibilities: initialInfo?.responsibilities || '',
    preparedBy: initialInfo?.preparedBy || '',
    year: initialInfo?.year || '2027',
  });
  const [errors, setErrors] = useState({});

  const isCustomDepartment = form.name === OTHER_DEPT_OPTION;

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Tafadhali chagua jina la idara yako.';
    }
    if (isCustomDepartment && !form.customName.trim()) {
      nextErrors.customName = 'Tafadhali andika jina la idara yako.';
    }
    if (!form.responsibilities.trim()) {
      nextErrors.responsibilities =
        'Tafadhali eleza kwa ufupi majukumu makuu ya idara yako.';
    }
    if (!form.preparedBy.trim()) {
      nextErrors.preparedBy =
        'Tafadhali andika jina la Mkuu wa Idara au mwandishi wa mpango.';
    }
    if (!form.year.trim()) {
      nextErrors.year = 'Tafadhali chagua mwaka wa mpango.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      name: form.name.trim(),
      customName: isCustomDepartment ? form.customName.trim() : '',
      responsibilities: form.responsibilities.trim(),
      preparedBy: form.preparedBy.trim(),
      year: form.year.trim(),
    });
  }

  return (
    <section className="rounded-lg border border-alps-border bg-surface p-5 sm:p-8">
      <div className="border-b border-alps-border pb-5">
        <div className="inline-flex items-center gap-2 rounded bg-alps-tint px-2.5 py-1 text-xs font-semibold text-alps-denim">
          <Building2 className="h-3.5 w-3.5 text-alps-ming" aria-hidden="true" />
          Hatua ya Awali &middot; Utambulisho wa Idara
        </div>
        <h2 className="mt-3 font-serif text-xl font-bold text-alps-denim sm:text-2xl">
          {isEditing
            ? 'Hariri Taarifa za Idara'
            : 'Utambulisho wa Idara Yako'}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
          Jaza taarifa za msingi za idara kabla ya kuanza kuandaa shughuli na bajeti ya
          mwaka. Taarifa hizi zitaonekana kwenye ripoti rasmi ya mpango mkakati.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {/* Jina la Idara */}
        <div>
          <label
            htmlFor="dept-name"
            className="block text-sm font-semibold text-ink-primary"
          >
            Jina la Idara <span className="text-alert-amber">*</span>
          </label>
          <div className="relative mt-1.5">
            <select
              id="dept-name"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className={`block w-full appearance-none rounded-md border bg-surface py-2.5 pr-11 pl-3.5 text-sm text-ink-primary focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25 ${
                errors.name ? 'border-alert-amber' : 'border-alps-border'
              }`}
            >
              <option value="">-- Chagua Idara --</option>
              {CHURCH_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-ink-secondary"
              aria-hidden="true"
            />
          </div>
          {errors.name && (
            <p className="mt-1.5 text-xs font-medium text-alert-amber">
              {errors.name}
            </p>
          )}
        </div>

        {/* Custom Department Name */}
        {isCustomDepartment && (
          <div className="rounded-md border border-alps-ming/25 bg-alps-tint/60 p-4">
            <label
              htmlFor="dept-custom-name"
              className="block text-sm font-semibold text-alps-denim"
            >
              Taja Jina la Idara <span className="text-alert-amber">*</span>
            </label>
            <input
              id="dept-custom-name"
              type="text"
              value={form.customName}
              onChange={(e) => handleChange('customName', e.target.value)}
              placeholder="Mfano: Idara ya Afya na Kiasi"
              className={`mt-1.5 block w-full rounded-md border bg-surface px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25 ${
                errors.customName ? 'border-alert-amber' : 'border-alps-border'
              }`}
            />
            {errors.customName && (
              <p className="mt-1.5 text-xs font-medium text-alert-amber">
                {errors.customName}
              </p>
            )}
          </div>
        )}

        {/* Majukumu ya Idara */}
        <div>
          <label
            htmlFor="dept-responsibilities"
            className="block text-sm font-semibold text-ink-primary"
          >
            Majukumu ya Idara <span className="text-alert-amber">*</span>
          </label>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Eleza kwa ufupi wajibu mkuu wa idara yako katika huduma ya kanisa.
          </p>
          <textarea
            id="dept-responsibilities"
            rows={3}
            value={form.responsibilities}
            onChange={(e) => handleChange('responsibilities', e.target.value)}
            placeholder="Mfano: Kuratibu shughuli za uinjilisti, ibada za Sabato na malezi ya kiroho kwa washiriki..."
            className={`mt-1.5 block w-full rounded-md border bg-surface px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25 ${
              errors.responsibilities ? 'border-alert-amber' : 'border-alps-border'
            }`}
          />
          {errors.responsibilities && (
            <p className="mt-1.5 text-xs font-medium text-alert-amber">
              {errors.responsibilities}
            </p>
          )}
        </div>

        {/* Mkuu wa Idara & Mwaka */}
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="dept-prepared-by"
              className="block text-sm font-semibold text-ink-primary"
            >
              Jina la Mkuu wa Idara / Mwandishi{' '}
              <span className="text-alert-amber">*</span>
            </label>
            <input
              id="dept-prepared-by"
              type="text"
              value={form.preparedBy}
              onChange={(e) => handleChange('preparedBy', e.target.value)}
              placeholder="Mfano: Ndugu Juma Hassan"
              className={`mt-1.5 block w-full rounded-md border bg-surface px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25 ${
                errors.preparedBy ? 'border-alert-amber' : 'border-alps-border'
              }`}
            />
            {errors.preparedBy && (
              <p className="mt-1.5 text-xs font-medium text-alert-amber">
                {errors.preparedBy}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="dept-year"
              className="block text-sm font-semibold text-ink-primary"
            >
              Mwaka wa Mpango <span className="text-alert-amber">*</span>
            </label>
            <div className="relative mt-1.5">
              <select
                id="dept-year"
                value={form.year}
                onChange={(e) => handleChange('year', e.target.value)}
                className={`block w-full appearance-none rounded-md border bg-surface py-2.5 pr-11 pl-3.5 text-sm text-ink-primary focus:border-alps-ming focus:outline-none focus:ring-2 focus:ring-alps-ming/25 ${
                  errors.year ? 'border-alert-amber' : 'border-alps-border'
                }`}
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-ink-secondary"
                aria-hidden="true"
              />
            </div>
            {errors.year && (
              <p className="mt-1.5 text-xs font-medium text-alert-amber">
                {errors.year}
              </p>
            )}
          </div>
        </div>

        {/* Multi-Activity Loop Info Callout */}
        <div
          role="note"
          className="flex items-start gap-3 rounded-md border border-alps-border border-l-4 border-l-alps-ming bg-alps-tint px-4 py-3.5"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-alps-ming"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-alps-denim sm:text-sm">
            <strong className="font-semibold">Kumbuka:</strong> Utajaza shughuli
            moja baada ya nyingine. Ukimaliza na kuhifadhi shughuli ya kwanza,
            mfumo utakuruhusu kuongeza shughuli nyingine nyingi kadri ya mipango
            ya idara yako.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-alps-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {onOpenRecovery && (
              <button
                type="button"
                onClick={onOpenRecovery}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-alps-border bg-surface px-4 py-2.5 text-xs font-semibold text-alps-denim transition-colors hover:border-alps-ming hover:bg-alps-tint sm:w-auto"
              >
                <History className="h-4 w-4 text-alps-ming" aria-hidden="true" />
                Rejesha / Pakua Tena Mpango (Ref ID)
              </button>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
            {isEditing && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] w-full rounded-md border border-alps-border bg-surface px-5 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-muted sm:w-auto"
              >
                Ghairi
              </button>
            )}
            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-alps-ming px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-alps-denim focus:outline-none focus:ring-2 focus:ring-alps-ming focus:ring-offset-2 sm:w-auto"
            >
              {isEditing ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Hifadhi Taarifa za Idara
                </>
              ) : (
                <>
                  Anza Kuandaa Mpango
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
