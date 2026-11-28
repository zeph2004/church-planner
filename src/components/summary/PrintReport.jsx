import SdaSymbol from '../layout/SdaSymbol.jsx';
import { CHURCH_GOALS } from '../../data/strategicPlanData.js';
import { formatTZS } from '../../utils/formatters.js';

function getGoalLabel(goalId) {
  const goal = CHURCH_GOALS.find((g) => g.id === goalId);
  return goal ? `${goal.code}: ${goal.title}` : goalId || '-';
}

function getTodayFormatted() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function PrintReport({ plan, resolvedDepartmentName }) {
  const activities = plan?.activities || [];
  const info = plan?.departmentInfo || {};
  const year = info.year || '2027';
  const today = getTodayFormatted();

  const grandTotal = activities.reduce(
    (sum, act) => sum + (Number(act.activityBudgetTotal) || 0),
    0
  );

  const budgetedActivities = activities
    .map((act, index) => ({ ...act, activityNumber: index + 1 }))
    .filter(
      (act) =>
        !act.noBudgetRequired &&
        Array.isArray(act.budgetItems) &&
        act.budgetItems.length > 0
    );

  return (
    <div className="hidden bg-white text-ink-primary print:block">
      {/* ==================== PAGE 1: HEADER & TABLE 1 ==================== */}
      <section>
        {/* Official Church Header */}
        <header className="flex items-center gap-5 border-b-2 border-alps-denim pb-4">
          <div className="flex shrink-0 items-center justify-center p-1.5">
            <SdaSymbol className="h-14 w-auto text-alps-denim" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-lg font-bold tracking-wide text-alps-denim uppercase">
              KANISA LA WAADVENTISTA WA SABATO USHINDI
            </h1>
            <p className="mt-0.5 font-serif text-sm font-semibold text-alps-ming uppercase">
              MPANGO MKAKATI NA BAJETI YA IDARA &mdash; MWAKA {year}
            </p>
            <p className="mt-0.5 text-[10px] text-ink-secondary">
              Fomu Rasmi ya Mpango Mkakati wa Idara (Kiambatisho A &amp; B &middot; Mpango Mkakati 2025&ndash;2029)
            </p>
          </div>
        </header>

        {/* Department Metadata Grid */}
        <div className="mt-3.5 grid grid-cols-12 gap-2.5 rounded border border-alps-border bg-surface-muted p-3 text-[11px]">
          <div className="col-span-4">
            <span className="block text-[9px] font-bold tracking-wider text-ink-secondary uppercase">
              Jina la Idara
            </span>
            <span className="mt-0.5 block font-serif text-xs font-bold text-alps-denim">
              {resolvedDepartmentName || '-'}
            </span>
          </div>
          <div className="col-span-4">
            <span className="block text-[9px] font-bold tracking-wider text-ink-secondary uppercase">
              Mwandishi / Mkuu wa Idara
            </span>
            <span className="mt-0.5 block font-semibold text-ink-primary">
              {info.preparedBy || '-'}
            </span>
          </div>
          <div className="col-span-4">
            <span className="block text-[9px] font-bold tracking-wider text-ink-secondary uppercase">
              Tarehe
            </span>
            <span className="mt-0.5 block font-semibold text-ink-primary">
              {today}
            </span>
          </div>
          <div className="col-span-12 border-t border-alps-border/80 pt-2">
            <span className="block text-[9px] font-bold tracking-wider text-ink-secondary uppercase">
              Majukumu ya Idara
            </span>
            <span className="mt-0.5 block leading-snug text-ink-primary">
              {info.responsibilities || '-'}
            </span>
          </div>
        </div>

        {/* Table 1 — Jedwali la Mpango Mkakati kwa Kina */}
        <div className="mt-4">
          <h2 className="mb-2 font-serif text-xs font-bold tracking-wide text-alps-denim uppercase">
            1. Jedwali la Mpango Mkakati kwa Kina
          </h2>

          <table className="w-full border-collapse border border-alps-border text-[9.5px] leading-snug">
            <thead>
              <tr className="bg-alps-denim text-left text-white">
                <th className="w-[3%] border border-alps-denim px-1.5 py-2 text-center font-semibold">
                  Na.
                </th>
                <th className="w-[12%] border border-alps-denim px-1.5 py-2 font-semibold">
                  Lengo
                </th>
                <th className="w-[7%] border border-alps-denim px-1.5 py-2 font-semibold">
                  Aina
                </th>
                <th className="w-[16%] border border-alps-denim px-1.5 py-2 font-semibold">
                  Shughuli ya Kimkakati / Kiutendaji
                </th>
                <th className="w-[13%] border border-alps-denim px-1.5 py-2 font-semibold">
                  Kiashiria (KPI)
                </th>
                <th className="w-[13%] border border-alps-denim px-1.5 py-2 font-semibold">
                  Matokeo (Targets)
                </th>
                <th className="w-[12%] border border-alps-denim px-1.5 py-2 font-semibold">
                  Ushahidi wa Utekelezaji
                </th>
                <th className="w-[8%] border border-alps-denim px-1.5 py-2 font-semibold">
                  Muda
                </th>
                <th className="w-[8%] border border-alps-denim px-1.5 py-2 font-semibold">
                  Mhusika
                </th>
                <th className="w-[8%] border border-alps-denim px-1.5 py-2 text-right font-semibold">
                  Gharama (TZS)
                </th>
              </tr>
            </thead>
            <tbody>
              {activities.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="border border-alps-border px-3 py-4 text-center text-ink-secondary"
                  >
                    Hakuna shughuli iliyosajiliwa.
                  </td>
                </tr>
              ) : (
                activities.map((act, idx) => (
                  <tr
                    key={act.id}
                    className={`break-inside-avoid ${
                      idx % 2 === 1 ? 'bg-surface-muted/60' : 'bg-white'
                    }`}
                  >
                    <td className="border border-alps-border px-1.5 py-1.5 text-center align-top font-semibold text-alps-denim">
                      {idx + 1}
                    </td>
                    <td className="border border-alps-border px-1.5 py-1.5 align-top">
                      {getGoalLabel(act.goalId)}
                    </td>
                    <td className="border border-alps-border px-1.5 py-1.5 align-top font-medium">
                      {act.type === 'kimkakati' ? 'Kimkakati' : 'Kiutendaji'}
                    </td>
                    <td className="border border-alps-border px-1.5 py-1.5 align-top font-semibold text-ink-primary">
                      {act.activity}
                    </td>
                    <td className="border border-alps-border px-1.5 py-1.5 align-top">
                      {act.kpi}
                    </td>
                    <td className="border border-alps-border px-1.5 py-1.5 align-top">
                      {act.target}
                    </td>
                    <td className="border border-alps-border px-1.5 py-1.5 align-top">
                      {act.evidence}
                    </td>
                    <td className="border border-alps-border px-1.5 py-1.5 align-top">
                      {act.timeline || '-'}
                    </td>
                    <td className="border border-alps-border px-1.5 py-1.5 align-top">
                      {act.responsible || resolvedDepartmentName || '-'}
                    </td>
                    <td className="border border-alps-border px-1.5 py-1.5 text-right align-top font-semibold whitespace-nowrap">
                      {formatTZS(act.activityBudgetTotal)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="break-inside-avoid bg-alps-tint font-bold text-alps-denim">
                <td
                  colSpan={9}
                  className="border border-alps-border px-2.5 py-2 text-right text-[10px] tracking-wide uppercase"
                >
                  JUMLA KUU YA BAJETI
                </td>
                <td className="border border-alps-border px-2 py-2 text-right text-[10px] whitespace-nowrap">
                  {formatTZS(grandTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* ==================== PAGE 2: TABLE 2 (ITEMIZED BUDGET) ==================== */}
      <section className="print-page-break">
        {/* Compact Repeat Header on New Page */}
        <div className="flex items-center justify-between border-b border-alps-denim pb-2.5">
          <div>
            <p className="font-serif text-sm font-bold text-alps-denim uppercase">
              2. Mchanganuo wa Mahitaji ya Fedha (Bajeti)
            </p>
            <p className="text-[10px] text-ink-secondary">
              {resolvedDepartmentName} &middot; Kanisa la Waadventista wa Sabato Ushindi &middot; Mwaka {year}
            </p>
          </div>
          <p className="font-serif text-xs font-bold text-alps-ming">
            Jumla Kuu: {formatTZS(grandTotal)}
          </p>
        </div>

        {budgetedActivities.length === 0 ? (
          <div className="mt-4 rounded border border-alps-border bg-surface-muted p-4 text-center text-xs text-ink-secondary">
            Hakuna shughuli yenye mahitaji ya fedha kwa mpango huu (Jumla Kuu: TZS 0).
          </div>
        ) : (
          <div className="mt-3.5 space-y-4">
            {budgetedActivities.map((act) => {
              const goal = CHURCH_GOALS.find((g) => g.id === act.goalId);
              return (
                <div key={act.id} className="break-inside-avoid">
                  <div className="flex items-baseline justify-between rounded-t border border-b-0 border-alps-border bg-alps-tint px-3 py-1.5">
                    <p className="text-[10.5px] font-bold text-alps-denim">
                      Shughuli #{act.activityNumber}: {act.activity}
                      {goal ? (
                        <span className="ml-2 font-normal text-ink-secondary">
                          (Lengo {goal.code})
                        </span>
                      ) : null}
                    </p>
                    <p className="text-[10px] font-bold text-alps-denim whitespace-nowrap">
                      Jumla: {formatTZS(act.activityBudgetTotal)}
                    </p>
                  </div>

                  <table className="w-full border-collapse border border-alps-border text-[10px]">
                    <thead>
                      <tr className="bg-alps-denim text-left text-white">
                        <th className="w-[6%] border border-alps-denim px-2 py-1.5 text-center font-semibold">
                          Na.
                        </th>
                        <th className="w-[50%] border border-alps-denim px-2 py-1.5 font-semibold">
                          Hitaji
                        </th>
                        <th className="w-[10%] border border-alps-denim px-2 py-1.5 text-right font-semibold">
                          Idadi
                        </th>
                        <th className="w-[17%] border border-alps-denim px-2 py-1.5 text-right font-semibold">
                          Bei ya Kimoja
                        </th>
                        <th className="w-[17%] border border-alps-denim px-2 py-1.5 text-right font-semibold">
                          Jumla
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {act.budgetItems.map((row, rIdx) => (
                        <tr
                          key={row.id}
                          className={rIdx % 2 === 1 ? 'bg-surface-muted/60' : 'bg-white'}
                        >
                          <td className="border border-alps-border px-2 py-1.5 text-center text-ink-secondary">
                            {rIdx + 1}
                          </td>
                          <td className="border border-alps-border px-2 py-1.5 text-ink-primary">
                            {row.item}
                          </td>
                          <td className="border border-alps-border px-2 py-1.5 text-right">
                            {Number(row.quantity || 0).toLocaleString('en-US')}
                          </td>
                          <td className="border border-alps-border px-2 py-1.5 text-right whitespace-nowrap">
                            {formatTZS(row.unitCost)}
                          </td>
                          <td className="border border-alps-border px-2 py-1.5 text-right font-semibold whitespace-nowrap">
                            {formatTZS(row.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-surface-muted font-bold text-alps-denim">
                        <td
                          colSpan={4}
                          className="border border-alps-border px-2 py-1.5 text-right text-[10px]"
                        >
                          Jumla Ndogo ya Shughuli #{act.activityNumber}
                        </td>
                        <td className="border border-alps-border px-2 py-1.5 text-right whitespace-nowrap">
                          {formatTZS(act.activityBudgetTotal)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              );
            })}

            {/* Department Grand Total Bar */}
            <div className="break-inside-avoid flex items-center justify-between rounded border-2 border-alps-denim bg-alps-tint px-4 py-2.5">
              <span className="font-serif text-xs font-bold tracking-wide text-alps-denim uppercase">
                JUMLA KUU YA BAJETI YA IDARA ({resolvedDepartmentName})
              </span>
              <span className="font-serif text-sm font-bold text-alps-denim">
                {formatTZS(grandTotal)}
              </span>
            </div>
          </div>
        )}

        {/* Official Sign-Off Block */}
        <footer className="break-inside-avoid mt-10 border-t border-alps-border pt-6">
          <p className="mb-6 text-[10px] font-bold tracking-wider text-alps-denim uppercase">
            Uthibitisho na Saini za Uongozi wa Idara
          </p>
          <div className="grid grid-cols-3 gap-8 text-[10.5px]">
            <div>
              <div className="h-8 border-b border-ink-primary" />
              <p className="mt-1.5 font-semibold text-alps-denim">Mkuu wa Idara</p>
              <p className="text-[9.5px] text-ink-secondary">Jina na Saini</p>
            </div>
            <div>
              <div className="h-8 border-b border-ink-primary" />
              <p className="mt-1.5 font-semibold text-alps-denim">Katibu wa Idara</p>
              <p className="text-[9.5px] text-ink-secondary">Jina na Saini</p>
            </div>
            <div>
              <div className="h-8 border-b border-ink-primary" />
              <p className="mt-1.5 font-semibold text-alps-denim">Tarehe</p>
              <p className="text-[9.5px] text-ink-secondary">Siku / Mwezi / Mwaka</p>
            </div>
          </div>
        </footer>
      </section>
    </div>
  );
}
